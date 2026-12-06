
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { database } from "../config/database";
import { AppError } from "../utils/app-error";
import type { CreateDemandeInput, Demande, StatutDemande, UpdateStatutInput } from "../types/demande.types";

interface DemandeRow extends RowDataPacket, Demande {}

export interface AgentStatistiques {
  total: number;
  deposees: number;
  en_cours: number;
  validees: number;
  rejetees: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function createDemande(data: CreateDemandeInput): Promise<Demande> {
  const [result] = await database.execute<ResultSetHeader>(
    "INSERT INTO demandes (npi, type_acte, nombre_copies, statut) VALUES (?, ?, ?, 'deposee')",
    [data.npi, data.type_acte, data.nombre_copies]
  );
  const [rows] = await database.execute<DemandeRow[]>(
    "SELECT * FROM demandes WHERE id = ?", [result.insertId]
  );
  if (!rows[0]) throw new AppError("La demande n'a pas pu être créée.", 500);
  return rows[0];
}

export async function listDemandes(npi: string, statut?: StatutDemande): Promise<Demande[]> {
  let sql = "SELECT * FROM demandes WHERE npi = ?";
  const values: Array<string> = [npi];
  if (statut) {
    sql += " AND statut = ?";
    values.push(statut);
  }
  sql += " ORDER BY created_at DESC, id DESC";
  const [rows] = await database.execute<DemandeRow[]>(sql, values);
  return rows;
}

export async function listAllDemandes(statut?: StatutDemande, page = 1) {
  const limit = 20;
  const offset = (page - 1) * limit;
  const where = statut ? " WHERE statut = ?" : "";
  const values = statut ? [statut] : [];

  const [demandes] = await database.execute<DemandeRow[]>(
    `SELECT * FROM demandes${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );

  const [countRows] = await database.execute<(RowDataPacket & { total: number })[]>(
    `SELECT COUNT(*) AS total FROM demandes${where}`, values
  );

  const [statsRows] = await database.execute<(RowDataPacket & AgentStatistiques)[]>(`
    SELECT COUNT(*) AS total,
      SUM(statut = 'deposee') AS deposees,
      SUM(statut = 'en_cours') AS en_cours,
      SUM(statut = 'validee') AS validees,
      SUM(statut = 'rejetee') AS rejetees
    FROM demandes
  `);

  const total = Number(countRows[0]?.total ?? 0);
  const stats = statsRows[0];

  return {
    demandes,
    statistiques: {
      total: Number(stats?.total ?? 0),
      deposees: Number(stats?.deposees ?? 0),
      en_cours: Number(stats?.en_cours ?? 0),
      validees: Number(stats?.validees ?? 0),
      rejetees: Number(stats?.rejetees ?? 0)
    },
    pagination: {
      page, limit, total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function updateDemandeStatut(id: number, data: UpdateStatutInput): Promise<Demande> {
  const connection = await database.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute<DemandeRow[]>(
      "SELECT * FROM demandes WHERE id = ? FOR UPDATE", [id]
    );
    const demande = rows[0];

    if (!demande) throw new AppError("Demande introuvable.", 404);

    const transitions: Record<StatutDemande, StatutDemande[]> = {
      deposee: ["en_cours"],
      en_cours: ["validee", "rejetee"],
      validee: [],
      rejetee: []
    };

    if (!transitions[demande.statut].includes(data.statut)) {
      throw new AppError("Cette transition de statut n'est pas autorisée.");
    }

    if (data.statut === "rejetee" && !data.motif_rejet?.trim()) {
      throw new AppError("Un motif est obligatoire pour rejeter une demande.");
    }

    const motif = data.statut === "rejetee" ? data.motif_rejet!.trim() : null;

    await connection.execute(
      "UPDATE demandes SET statut = ?, motif_rejet = ? WHERE id = ?",
      [data.statut, motif, id]
    );

    const [updated] = await connection.execute<DemandeRow[]>(
      "SELECT * FROM demandes WHERE id = ?", [id]
    );

    if (!updated[0]) throw new AppError("Impossible de récupérer la demande.", 500);

    await connection.commit();
    return updated[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

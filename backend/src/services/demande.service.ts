import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { database } from "../config/database";
import { AppError } from "../utils/app-error";
import type {
  CreateDemandeInput,
  Demande,
  StatutDemande,
  UpdateStatutInput
} from "../types/demande.types";

interface DemandeRow extends RowDataPacket, Demande {}

export async function createDemande(data: CreateDemandeInput): Promise<Demande> {
  const [result] = await database.execute<ResultSetHeader>(
    `INSERT INTO demandes (npi, type_acte, nombre_copies, statut)
     VALUES (?, ?, ?, 'deposee')`,
    [data.npi, data.type_acte, data.nombre_copies]
  );

  const [rows] = await database.execute<DemandeRow[]>(
    "SELECT * FROM demandes WHERE id = ?",
    [result.insertId]
  );

  if (!rows[0]) {
    throw new AppError("La demande n'a pas pu être créée.", 500);
  }

  return rows[0];
}

export async function listDemandes(
  npi: string,
  statut?: StatutDemande
): Promise<Demande[]> {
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

export async function listAllDemandes(statut?: StatutDemande): Promise<Demande[]> {
  let sql = "SELECT * FROM demandes";
  const values: string[] = [];

  if (statut) {
    sql += " WHERE statut = ?";
    values.push(statut);
  }

  sql += " ORDER BY created_at DESC, id DESC";
  const [rows] = await database.execute<DemandeRow[]>(sql, values);
  return rows;
}

export async function updateDemandeStatut(
  id: number,
  data: UpdateStatutInput
): Promise<Demande> {
  const connection = await database.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute<DemandeRow[]>(
      "SELECT * FROM demandes WHERE id = ? FOR UPDATE",
      [id]
    );

    const demande = rows[0];

    if (!demande) {
      throw new AppError("Demande introuvable.", 404);
    }

    if (demande.statut === "validee" || demande.statut === "rejetee") {
      throw new AppError("Cette demande est terminée et ne peut plus être modifiée.");
    }

    const transitionsAutorisees: Record<StatutDemande, StatutDemande[]> = {
      deposee: ["en_cours"],
      en_cours: ["validee", "rejetee"],
      validee: [],
      rejetee: []
    };

    if (!transitionsAutorisees[demande.statut].includes(data.statut)) {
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

    const [updatedRows] = await connection.execute<DemandeRow[]>(
      "SELECT * FROM demandes WHERE id = ?",
      [id]
    );

    await connection.commit();

    if (!updatedRows[0]) {
      throw new AppError("Impossible de récupérer la demande.", 500);
    }

    return updatedRows[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
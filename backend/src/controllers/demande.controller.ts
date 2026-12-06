import type { Request, Response } from "express";
import {
  createDemandeSchema,
  listDemandesSchema,
  updateStatutSchema
} from "../validators/demande.validator";
import {
  createDemande,
  listDemandes,
  updateDemandeStatut
} from "../services/demande.service";
import { AppError } from "../utils/app-error";

export async function deposerDemande(req: Request, res: Response): Promise<void> {
  const validation = createDemandeSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(validation.error.issues[0]?.message || "Données invalides.");
  }

  const demande = await createDemande(validation.data);
  res.status(201).json({ message: "Demande déposée avec succès.", data: demande });
}

export async function consulterDemandes(req: Request, res: Response): Promise<void> {
  const validation = listDemandesSchema.safeParse({
    npi: req.query.npi,
    statut: req.query.statut
  });

  if (!validation.success) {
    throw new AppError(validation.error.issues[0]?.message || "Paramètres invalides.");
  }

  const demandes = await listDemandes(validation.data.npi, validation.data.statut);
  res.status(200).json({
    message: "Demandes récupérées avec succès.",
    total: demandes.length,
    data: demandes
  });
}

export async function modifierStatut(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new AppError("Identifiant de demande invalide.");
  }

  const validation = updateStatutSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(validation.error.issues[0]?.message || "Données invalides.");
  }

  const demande = await updateDemandeStatut(id, validation.data);
  res.status(200).json({ message: "Statut de la demande mis à jour.", data: demande });
}
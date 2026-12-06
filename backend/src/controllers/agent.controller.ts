
import type { Request, Response } from "express";
import { z } from "zod";
import { createAgentToken, verifyAgentCredentials } from "../agent/agent.auth";
import { AppError } from "../utils/app-error";
import { listAllDemandes } from "../services/demande.service";
import { statutSchema } from "../validators/demande.validator";

const loginSchema = z.object({
  username: z.string().trim().min(1, "L'identifiant est obligatoire."),
  password: z.string().min(1, "Le mot de passe est obligatoire.")
}).strict();

const agentListSchema = z.object({
  statut: statutSchema.optional(),
  page: z.coerce.number().int().min(1).default(1)
}).strict();

export async function loginAgent(req: Request, res: Response): Promise<void> {
  const validation = loginSchema.safeParse(req.body);
  if (!validation.success) {
    throw new AppError(validation.error.issues[0]?.message || "Identifiants invalides.");
  }

  if (!verifyAgentCredentials(validation.data.username, validation.data.password)) {
    throw new AppError("Identifiant ou mot de passe incorrect.", 401);
  }

  res.status(200).json({
    message: "Connexion réussie.",
    data: {
      token: createAgentToken(validation.data.username),
      username: validation.data.username
    }
  });
}

export async function consulterToutesDemandes(req: Request, res: Response): Promise<void> {
  const validation = agentListSchema.safeParse({
    statut: req.query.statut,
    page: req.query.page
  });

  if (!validation.success) {
    throw new AppError(validation.error.issues[0]?.message || "Filtre invalide.");
  }

  const result = await listAllDemandes(validation.data.statut, validation.data.page);

  res.status(200).json({
    message: "Demandes récupérées avec succès.",
    data: result
  });
}

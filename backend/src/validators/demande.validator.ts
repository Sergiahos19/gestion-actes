import { z } from "zod";

export const typeActeSchema = z.enum([
  "acte_naissance",
  "casier_judiciaire",
  "certificat_residence"
]);

export const statutSchema = z.enum([
  "deposee",
  "en_cours",
  "validee",
  "rejetee"
]);

export const createDemandeSchema = z.object({
  npi: z.string().regex(/^\d{10}$/, "Le NPI doit contenir exactement 10 chiffres."),
  type_acte: typeActeSchema,
  nombre_copies: z.number()
    .int("Le nombre de copies doit être un entier.")
    .min(1, "Le nombre minimum de copies est 1.")
    .max(5, "Le nombre maximum de copies est 5.")
}).strict();

export const updateStatutSchema = z.object({
  statut: statutSchema,
  motif_rejet: z.string().trim().optional()
}).strict().superRefine((data, context) => {
  if (data.statut === "rejetee" && !data.motif_rejet) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["motif_rejet"],
      message: "Un motif est obligatoire pour rejeter une demande."
    });
  }
});

export const listDemandesSchema = z.object({
  npi: z.string().regex(/^\d{10}$/, "Le NPI doit contenir exactement 10 chiffres."),
  statut: statutSchema.optional()
});
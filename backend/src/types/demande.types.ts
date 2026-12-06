export type TypeActe =
  | "acte_naissance"
  | "casier_judiciaire"
  | "certificat_residence";

export type StatutDemande =
  | "deposee"
  | "en_cours"
  | "validee"
  | "rejetee";

export interface Demande {
  id: number;
  npi: string;
  type_acte: TypeActe;
  nombre_copies: number;
  statut: StatutDemande;
  motif_rejet: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateDemandeInput {
  npi: string;
  type_acte: TypeActe;
  nombre_copies: number;
}

export interface UpdateStatutInput {
  statut: StatutDemande;
  motif_rejet?: string;
}
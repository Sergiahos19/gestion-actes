
import type { StatutDemande } from "../types/demande.types";

const transitionsAutorisees: Record<StatutDemande, StatutDemande[]> = {
  deposee: ["en_cours"],
  en_cours: ["validee", "rejetee"],
  validee: [],
  rejetee: []
};

export function verifierTransition(
  actuel: StatutDemande,
  suivant: StatutDemande
): boolean {
  return transitionsAutorisees[actuel].includes(suivant);
}

export function verifierMotifRejet(motif?: string): boolean {
  return Boolean(motif?.trim());
}

export function verifierNpi(npi: string): boolean {
  return /^\d{10}$/.test(npi);
}

export function verifierNombreCopies(nombre: number): boolean {
  return Number.isInteger(nombre) && nombre >= 1 && nombre <= 5;
}

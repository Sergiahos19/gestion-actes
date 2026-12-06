
import type { Demande, StatutDemande } from "../types/demande.types";

const API_URL = "http://localhost:5000/api/agent";

interface ApiResponse<T> {
  message: string;
  data: T;
}

async function readResponse<T>(response: Response): Promise<T> {
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Une erreur est survenue.");
  return result as T;
}

export interface AgentSession {
  token: string;
  username: string;
}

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

export interface AgentDemandesResult {
  demandes: Demande[];
  statistiques: AgentStatistiques;
  pagination: PaginationInfo;
}

export async function connecterAgent(username: string, password: string): Promise<AgentSession> {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  return (await readResponse<ApiResponse<AgentSession>>(response)).data;
}

export async function consulterDemandesAgent(
  token: string,
  statut?: StatutDemande | "",
  page = 1
): Promise<AgentDemandesResult> {
  const params = new URLSearchParams({ page: String(page) });
  if (statut) params.set("statut", statut);

  const response = await fetch(`${API_URL}/demandes?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  return (await readResponse<ApiResponse<AgentDemandesResult>>(response)).data;
}

export async function modifierStatutDemande(
  token: string,
  id: number,
  statut: StatutDemande,
  motif_rejet?: string
): Promise<Demande> {
  const response = await fetch(`${API_URL}/demandes/${id}/statut`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ statut, ...(motif_rejet ? { motif_rejet } : {}) })
  });

  return (await readResponse<ApiResponse<Demande>>(response)).data;
}

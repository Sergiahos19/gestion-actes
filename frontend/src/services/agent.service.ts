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

export async function connecterAgent(username: string, password: string): Promise<AgentSession> {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  const result = await readResponse<ApiResponse<AgentSession>>(response);
  return result.data;
}

export async function consulterDemandesAgent(token: string, statut?: StatutDemande | ""): Promise<Demande[]> {
  const params = new URLSearchParams();
  if (statut) params.set("statut", statut);
  const query = params.toString();
  const response = await fetch(`${API_URL}/demandes${query ? `?${query}` : ""}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const result = await readResponse<ApiResponse<Demande[]>>(response);
  return result.data;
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
  const result = await readResponse<ApiResponse<Demande>>(response);
  return result.data;
}

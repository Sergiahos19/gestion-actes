import type {
  CreateDemandeInput,
  Demande,
  StatutDemande
} from "../types/demande.types";

const API_URL = "http://localhost:5000/api/demandes";

interface ApiResponse<T> {
  message: string;
  data: T;
  total?: number;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Une erreur est survenue.");
  }

  return result as T;
}

export async function deposerDemande(data: CreateDemandeInput): Promise<Demande> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  const result = await handleResponse<ApiResponse<Demande>>(response);
  return result.data;
}

export async function consulterDemandes(
  npi: string,
  statut?: StatutDemande
): Promise<Demande[]> {
  const params = new URLSearchParams({ npi });

  if (statut) {
    params.set("statut", statut);
  }

  const response = await fetch(`${API_URL}?${params.toString()}`);
  const result = await handleResponse<ApiResponse<Demande[]>>(response);
  return result.data;
}
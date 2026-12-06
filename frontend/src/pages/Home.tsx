import { useState, type FormEvent } from "react";
import DemandForm from "../components/DemandForm";
import DemandList from "../components/DemandList";
import { consulterDemandes, deposerDemande } from "../services/demande.service";
import type {
  CreateDemandeInput,
  Demande,
  StatutDemande
} from "../types/demande.types";

const filtres: { label: string; value: StatutDemande | "" }[] = [
  { label: "Tous les statuts", value: "" },
  { label: "Déposée", value: "deposee" },
  { label: "En cours de traitement", value: "en_cours" },
  { label: "Validée", value: "validee" },
  { label: "Rejetée", value: "rejetee" }
];

interface Props { onOpenAgent: () => void; }

export default function Home({ onOpenAgent }: Props) {
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [npiRecherche, setNpiRecherche] = useState("");
  const [statut, setStatut] = useState<StatutDemande | "">("");
  const [loading, setLoading] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [message, setMessage] = useState("");
  const [searchError, setSearchError] = useState("");

  async function handleDeposit(data: CreateDemandeInput): Promise<void> {
    setLoading(true);
    setMessage("");

    try {
      const demande = await deposerDemande(data);
      setMessage(`Votre demande a été déposée avec succès. Identifiant : ${demande.id}.`);
      setNpiRecherche(data.npi);
      setStatut("");
      const result = await consulterDemandes(data.npi);
      setDemandes(result);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSearchError("");
    setMessage("");

    if (!/^\d{10}$/.test(npiRecherche)) {
      setSearchError("Le NPI doit contenir exactement 10 chiffres.");
      return;
    }

    setLoadingSearch(true);
    try {
      const result = await consulterDemandes(npiRecherche, statut || undefined);
      setDemandes(result);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "La recherche a échoué.");
    } finally {
      setLoadingSearch(false);
    }
  }

  async function handleFilterChange(value: string): Promise<void> {
    const nextStatut = value as StatutDemande | "";
    setStatut(nextStatut);

    if (!/^\d{10}$/.test(npiRecherche)) return;

    setLoadingSearch(true);
    setSearchError("");
    try {
      const result = await consulterDemandes(npiRecherche, nextStatut || undefined);
      setDemandes(result);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "La recherche a échoué.");
    } finally {
      setLoadingSearch(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-primary-700">GESTION DES ACTES</p>
            <p className="mt-0.5 text-xs text-slate-500">Demandes d'actes administratifs</p>
          </div>
          <button onClick={onOpenAgent} className="rounded-xl border border-primary-200 bg-primary-50 px-4 py-2.5 text-sm font-semibold text-primary-700 transition hover:bg-primary-100">
            Espace agent
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <section className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Plateforme de demandes</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Vos démarches administratives, simplement.
          </h1>
          <p className="mt-4 leading-7 text-slate-600">
            Déposez une demande d'acte administratif et consultez son évolution à partir de votre numéro personnel d'identification.
          </p>
        </section>

        {message && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            {message}
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">Déposer une demande</h2>
              <p className="mt-2 text-sm text-slate-500">Renseignez les informations demandées.</p>
            </div>
            <DemandForm onSubmit={handleDeposit} loading={loading} />
          </section>

          <section className="min-w-0">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900">Consulter mes demandes</h2>
                <p className="mt-2 text-sm text-slate-500">Retrouvez les demandes associées à votre NPI.</p>
              </div>

              <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={npiRecherche}
                  onChange={(event) => setNpiRecherche(event.target.value.replace(/\D/g, ""))}
                  placeholder="Votre NPI (10 chiffres)"
                  className="form-input min-w-0 flex-1"
                />
                <button
                  type="submit"
                  disabled={loadingSearch}
                  className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
                >
                  {loadingSearch ? "Recherche..." : "Rechercher"}
                </button>
              </form>

              <div className="mt-4">
                <label htmlFor="filtreStatut" className="form-label">Filtrer par statut</label>
                <select
                  id="filtreStatut"
                  value={statut}
                  onChange={(event) => void handleFilterChange(event.target.value)}
                  className="form-input"
                >
                  {filtres.map((filtre) => (
                    <option key={filtre.value} value={filtre.value}>{filtre.label}</option>
                  ))}
                </select>
              </div>

              {searchError && (
                <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{searchError}</p>
              )}
            </div>

            <div className="mt-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-bold text-slate-900">Résultats</h2>
                <span className="text-sm text-slate-500">{demandes.length} demande(s)</span>
              </div>
              {loadingSearch ? (
                <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
                  Chargement des demandes...
                </div>
              ) : (
                <DemandList demandes={demandes} />
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-6 text-center text-sm text-slate-500 lg:px-8">
          Gestion des demandes d'actes administratifs
        </div>
      </footer>
    </div>
  );
}
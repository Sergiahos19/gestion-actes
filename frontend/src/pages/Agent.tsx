import { useEffect, useState, type FormEvent } from "react";
import type { Demande, StatutDemande, TypeActe } from "../types/demande.types";
import {
  connecterAgent,
  consulterDemandesAgent,
  modifierStatutDemande,
  type AgentSession
} from "../services/agent.service";

interface Props { onBack: () => void; }

const filtres: { label: string; value: StatutDemande | "" }[] = [
  { label: "Tous les statuts", value: "" },
  { label: "Déposées", value: "deposee" },
  { label: "En cours de traitement", value: "en_cours" },
  { label: "Validées", value: "validee" },
  { label: "Rejetées", value: "rejetee" }
];

const typeLabels: Record<TypeActe, string> = {
  acte_naissance: "Acte de naissance",
  casier_judiciaire: "Casier judiciaire",
  certificat_residence: "Certificat de résidence"
};

const statusLabels: Record<StatutDemande, string> = {
  deposee: "Déposée",
  en_cours: "En cours de traitement",
  validee: "Validée",
  rejetee: "Rejetée"
};

export default function Agent({ onBack }: Props) {
  const [session, setSession] = useState<AgentSession | null>(() => {
    const saved = sessionStorage.getItem("gestion_actes_agent_session");
    if (!saved) return null;
    try { return JSON.parse(saved) as AgentSession; } catch { return null; }
  });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [statut, setStatut] = useState<StatutDemande | "">("");
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [motifs, setMotifs] = useState<Record<number, string>>({});
  const [rejetOuvert, setRejetOuvert] = useState<number | null>(null);

  async function chargerDemandes(currentSession: AgentSession, filtre = statut) {
    setLoading(true);
    setError("");
    try {
      const result = await consulterDemandesAgent(currentSession.token, filtre);
      setDemandes(result);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Impossible de charger les demandes.";
      if (message.toLowerCase().includes("session") || message.toLowerCase().includes("authentification")) {
        sessionStorage.removeItem("gestion_actes_agent_session");
        setSession(null);
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (session) void chargerDemandes(session);
    // Chargement initial à l'ouverture de la session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginLoading(true);
    setError("");
    try {
      const nextSession = await connecterAgent(username.trim(), password);
      sessionStorage.setItem("gestion_actes_agent_session", JSON.stringify(nextSession));
      setSession(nextSession);
      setPassword("");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Connexion impossible.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function changerStatut(id: number, nextStatut: StatutDemande, motif?: string) {
    if (!session) return;
    setError("");
    setSuccess("");
    try {
      await modifierStatutDemande(session.token, id, nextStatut, motif);
      setSuccess(`La demande n° ${id} est maintenant : ${statusLabels[nextStatut].toLowerCase()}.`);
      setRejetOuvert(null);
      setMotifs((current) => ({ ...current, [id]: "" }));
      await chargerDemandes(session);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "La mise à jour a échoué.");
    }
  }

  function deconnecter() {
    sessionStorage.removeItem("gestion_actes_agent_session");
    setSession(null);
    setDemandes([]);
    setStatut("");
    setSuccess("");
    setError("");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-8">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-primary-700">GESTION DES ACTES</p>
            <p className="mt-0.5 text-xs text-slate-500">Espace agent</p>
          </div>
          <div className="flex items-center gap-2">
            {session && <button onClick={deconnecter} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Déconnexion</button>}
            <button onClick={onBack} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">Retour</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {!session ? (
          <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Accès réservé</p>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Connexion agent</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">Cet espace est réservé à l'agent chargé du traitement des demandes.</p>
            <form onSubmit={handleLogin} className="mt-7 space-y-5">
              <div>
                <label className="form-label" htmlFor="agent-username">Nom d'utilisateur</label>
                <input id="agent-username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} className="form-input" required />
              </div>
              <div>
                <label className="form-label" htmlFor="agent-password">Mot de passe</label>
                <div className="relative">
                  <input id="agent-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="form-input pr-12" required />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800"
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.1M6.2 6.2C3.9 7.6 2.8 9.8 2.5 12c.9 2.5 4.5 7 9.5 7 1.3 0 2.5-.3 3.5-.8" /></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/></svg>
                    )}
                  </button>
                </div>
              </div>
              {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button type="submit" disabled={loginLoading} className="w-full rounded-xl bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                {loginLoading ? "Connexion..." : "Se connecter"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Traitement des demandes</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Demandes à traiter</h1>
              <p className="mt-2 text-sm text-slate-600">Consultez les demandes et appliquez les étapes prévues du traitement.</p>
            </div>

            {success && <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">{success}</p>}
            {error && <p className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Liste des demandes</h2>
                  <p className="mt-1 text-sm text-slate-500">{demandes.length} demande(s)</p>
                </div>
                <div className="w-full sm:max-w-xs">
                  <label htmlFor="agent-status-filter" className="form-label">Filtrer par statut</label>
                  <select id="agent-status-filter" value={statut} onChange={(event) => {
                    const value = event.target.value as StatutDemande | "";
                    setStatut(value);
                    if (session) void chargerDemandes(session, value);
                  }} className="form-input">
                    {filtres.map((filter) => <option key={filter.value} value={filter.value}>{filter.label}</option>)}
                  </select>
                </div>
              </div>

              {loading ? <p className="py-10 text-center text-sm text-slate-500">Chargement des demandes...</p> : demandes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 px-5 py-12 text-center">
                  <h3 className="font-semibold text-slate-800">Aucune demande trouvée</h3>
                  <p className="mt-1 text-sm text-slate-500">Aucune demande ne correspond à ce statut.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {demandes.map((demande) => (
                    <article key={demande.id} className="rounded-xl border border-slate-200 p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                          <div><p className="text-xs text-slate-500">Identifiant</p><p className="mt-1 font-bold text-slate-900">N° {demande.id}</p></div>
                          <div><p className="text-xs text-slate-500">NPI</p><p className="mt-1 font-semibold text-slate-800">{demande.npi}</p></div>
                          <div><p className="text-xs text-slate-500">Type d'acte</p><p className="mt-1 font-semibold text-slate-800">{typeLabels[demande.type_acte]}</p></div>
                          <div><p className="text-xs text-slate-500">Nombre de copies</p><p className="mt-1 font-semibold text-slate-800">{demande.nombre_copies}</p></div>
                        </div>
                        <span className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-bold ${demande.statut === "deposee" ? "bg-sky-100 text-sky-800" : demande.statut === "en_cours" ? "bg-amber-100 text-amber-800" : demande.statut === "validee" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                          {statusLabels[demande.statut]}
                        </span>
                      </div>

                      {demande.motif_rejet && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"><strong>Motif du rejet :</strong> {demande.motif_rejet}</p>}

                      {demande.statut === "deposee" && (
                        <div className="mt-5 border-t border-slate-100 pt-4">
                          <button onClick={() => void changerStatut(demande.id, "en_cours")} className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700">Prendre en charge</button>
                        </div>
                      )}

                      {demande.statut === "en_cours" && (
                        <div className="mt-5 border-t border-slate-100 pt-4">
                          {rejetOuvert === demande.id ? (
                            <div className="space-y-3">
                              <label htmlFor={`motif-${demande.id}`} className="form-label">Motif du rejet (obligatoire)</label>
                              <textarea id={`motif-${demande.id}`} value={motifs[demande.id] || ""} onChange={(event) => setMotifs((current) => ({ ...current, [demande.id]: event.target.value }))} className="form-input min-h-24" placeholder="Indiquez le motif du rejet..." />
                              <div className="flex flex-wrap gap-2">
                                <button disabled={!motifs[demande.id]?.trim()} onClick={() => void changerStatut(demande.id, "rejetee", motifs[demande.id])} className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50">Confirmer le rejet</button>
                                <button onClick={() => setRejetOuvert(null)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Annuler</button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              <button onClick={() => void changerStatut(demande.id, "validee")} className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Valider</button>
                              <button onClick={() => setRejetOuvert(demande.id)} className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50">Rejeter</button>
                            </div>
                          )}
                        </div>
                      )}

                      {(demande.statut === "validee" || demande.statut === "rejetee") && <p className="mt-4 border-t border-slate-100 pt-4 text-sm font-medium text-slate-500">Demande terminée : aucune autre action n'est autorisée.</p>}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

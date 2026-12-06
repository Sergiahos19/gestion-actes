
import { useEffect, useState, type FormEvent } from "react";
import type { Demande, StatutDemande, TypeActe } from "../types/demande.types";
import { connecterAgent, consulterDemandesAgent, modifierStatutDemande, type AgentSession, type AgentStatistiques, type PaginationInfo } from "../services/agent.service";

interface Props { onBack: () => void; }

const filtres: { label: string; value: StatutDemande | ""; }[] = [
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
    deposee: "Déposée", en_cours: "En cours de traitement",
    validee: "Validée", rejetee: "Rejetée"
};

const statistiquesInitiales: AgentStatistiques = { total: 0, deposees: 0, en_cours: 0, validees: 0, rejetees: 0 };
const paginationInitiale: PaginationInfo = { page: 1, limit: 20, total: 0, totalPages: 0 };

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
    const [statistiques, setStatistiques] = useState(statistiquesInitiales);
    const [pagination, setPagination] = useState(paginationInitiale);
    const [loading, setLoading] = useState(false);
    const [loginLoading, setLoginLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [motifs, setMotifs] = useState<Record<number, string>>({});
    const [rejetOuvert, setRejetOuvert] = useState<number | null>(null);

    async function chargerDemandes(currentSession: AgentSession, filtre = statut, page = pagination.page) {
        setLoading(true); setError("");
        try {
            const result = await consulterDemandesAgent(currentSession.token, filtre, page);
            setDemandes(result.demandes);
            setStatistiques(result.statistiques);
            setPagination(result.pagination);
        } catch (loadError) {
            const message = loadError instanceof Error ? loadError.message : "Impossible de charger les demandes.";
            if (message.toLowerCase().includes("session") || message.toLowerCase().includes("authentification")) {
                sessionStorage.removeItem("gestion_actes_agent_session");
                setSession(null);
            }
            setError(message);
        } finally { setLoading(false); }
    }

    useEffect(() => {
        if (session) void chargerDemandes(session, statut, 1);
    }, [session?.token]);

    async function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault(); setLoginLoading(true); setError("");
        try {
            const nextSession = await connecterAgent(username.trim(), password);
            sessionStorage.setItem("gestion_actes_agent_session", JSON.stringify(nextSession));
            setSession(nextSession); setPassword("");
        } catch (loginError) {
            setError(loginError instanceof Error ? loginError.message : "Connexion impossible.");
        } finally { setLoginLoading(false); }
    }

    async function changerStatut(id: number, nextStatut: StatutDemande, motif?: string) {
        if (!session) return;
        setError(""); setSuccess("");
        try {
            await modifierStatutDemande(session.token, id, nextStatut, motif);
            setSuccess(`La demande n° ${id} est maintenant : ${statusLabels[nextStatut].toLowerCase()}.`);
            setRejetOuvert(null);
            setMotifs(current => ({ ...current, [id]: "" }));
            await chargerDemandes(session, statut, pagination.page);
        } catch (updateError) {
            setError(updateError instanceof Error ? updateError.message : "La mise à jour a échoué.");
        }
    }

    function deconnecter() {
        sessionStorage.removeItem("gestion_actes_agent_session");
        setSession(null); setDemandes([]); setStatut("");
        setStatistiques(statistiquesInitiales); setPagination(paginationInitiale);
        setSuccess(""); setError("");
    }

    const cartes = [
        { label: "Total des demandes", value: statistiques.total, color: "text-slate-900", bg: "bg-slate-100" },
        { label: "Déposées", value: statistiques.deposees, color: "text-sky-700", bg: "bg-sky-50" },
        { label: "En cours", value: statistiques.en_cours, color: "text-amber-700", bg: "bg-amber-50" },
        { label: "Validées", value: statistiques.validees, color: "text-emerald-700", bg: "bg-emerald-50" },
        { label: "Rejetées", value: statistiques.rejetees, color: "text-red-700", bg: "bg-red-50" }
    ];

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
                                <input id="agent-username" autoComplete="username" value={username} onChange={event => setUsername(event.target.value)} className="form-input" required />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="agent-password">Mot de passe</label>
                                <div className="relative">
                                    <input id="agent-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="form-input pr-12" required />
                                    <button type="button" onClick={() => setShowPassword(value => !value)} className="absolute inset-y-0 right-0 px-3 text-slate-500">{showPassword ? "Masquer" : "Afficher"}</button>
                                </div>
                            </div>
                            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                            <button type="submit" disabled={loginLoading} className="w-full rounded-xl bg-primary-600 px-5 py-3 font-semibold text-white hover:bg-primary-700 disabled:opacity-60">{loginLoading ? "Connexion..." : "Se connecter"}</button>
                        </form>
                    </section>
                ) : (
                    <>
                        <div className="mb-8">
                            <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Traitement des demandes</p>
                            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Demandes à traiter</h1>
                            <p className="mt-2 text-sm text-slate-600"></p>
                        </div>
                        {success && <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">{success}</p>}
                        {error && <p className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

                        <section className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            {cartes.map(card => <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
                                <p className="text-sm text-slate-500">{card.label}</p>
                                <p className={`mt-3 text-3xl font-extrabold ${card.color}`}>{card.value}</p>
                                <div className={`mt-3 h-1.5 rounded-full ${card.bg}`} />
                            </article>)}
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
                            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">Liste des demandes</h2>
                                    
                                </div>
                                <div className="w-full sm:max-w-xs">
                                    <label htmlFor="agent-status-filter" className="form-label">Filtrer par statut</label>
                                    <select id="agent-status-filter" value={statut} onChange={event => {
                                        const value = event.target.value as StatutDemande | "";
                                        setStatut(value);
                                        if (session) void chargerDemandes(session, value, 1);
                                    }} className="form-input">
                                        {filtres.map(filter => <option key={filter.value} value={filter.value}>{filter.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            {loading ? <p className="py-10 text-center text-sm text-slate-500">Chargement des demandes...</p> :
                                demandes.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-300 px-5 py-12 text-center">
                                        <h3 className="font-semibold text-slate-800">Aucune demande trouvée</h3>
                                        <p className="mt-1 text-sm text-slate-500">Aucune demande ne correspond à ce statut.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {demandes.map(demande => (
                                            <article key={demande.id} className="rounded-xl border border-slate-200 p-5">
                                                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                                    <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                                        <div><p className="text-xs text-slate-500">Identifiant</p><p className="mt-1 font-bold text-slate-900">N° {demande.id}</p></div>
                                                        <div><p className="text-xs text-slate-500">NPI</p><p className="mt-1 font-semibold text-slate-800">{demande.npi}</p></div>
                                                        <div><p className="text-xs text-slate-500">Type d'acte</p><p className="mt-1 font-semibold text-slate-800">{typeLabels[demande.type_acte]}</p></div>
                                                        <div><p className="text-xs text-slate-500">Nombre de copies</p><p className="mt-1 font-semibold text-slate-800">{demande.nombre_copies}</p></div>
                                                    </div>
                                                    <span className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-bold ${demande.statut === "deposee" ? "bg-sky-100 text-sky-800" : demande.statut === "en_cours" ? "bg-amber-100 text-amber-800" : demande.statut === "validee" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>{statusLabels[demande.statut]}</span>
                                                </div>
                                                {demande.motif_rejet && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"><strong>Motif du rejet :</strong> {demande.motif_rejet}</p>}
                                                {demande.statut === "deposee" && <div className="mt-5 border-t border-slate-100 pt-4">
                                                    <button onClick={() => void changerStatut(demande.id, "en_cours")} className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700">Prendre en charge</button>
                                                </div>}
                                                {demande.statut === "en_cours" && <div className="mt-5 border-t border-slate-100 pt-4">
                                                    {rejetOuvert === demande.id ? (
                                                        <div className="space-y-3">
                                                            <label htmlFor={`motif-${demande.id}`} className="form-label">Motif du rejet (obligatoire)</label>
                                                            <textarea id={`motif-${demande.id}`} value={motifs[demande.id] || ""} onChange={event => setMotifs(current => ({ ...current, [demande.id]: event.target.value }))} className="form-input min-h-24" placeholder="Indiquez le motif du rejet..." />
                                                            <div className="flex flex-wrap gap-2">
                                                                <button disabled={!motifs[demande.id]?.trim()} onClick={() => void changerStatut(demande.id, "rejetee", motifs[demande.id])} className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">Confirmer le rejet</button>
                                                                <button onClick={() => setRejetOuvert(null)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Annuler</button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-wrap gap-2">
                                                            <button onClick={() => void changerStatut(demande.id, "validee")} className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Valider</button>
                                                            <button onClick={() => setRejetOuvert(demande.id)} className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50">Rejeter</button>
                                                        </div>
                                                    )}
                                                </div>}
                                                {(demande.statut === "validee" || demande.statut === "rejetee") && <p className="mt-4 border-t border-slate-100 pt-4 text-sm font-medium text-slate-500">Demande terminée : aucune autre action n'est autorisée.</p>}
                                            </article>
                                        ))}
                                    </div>
                                )}

                            <div className="mt-7 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-slate-500">Page {pagination.page} sur {Math.max(pagination.totalPages, 1)} · {demandes.length} demande(s) affichée(s)</p>
                                <div className="flex gap-2">
                                    <button disabled={pagination.page <= 1 || loading} onClick={() => session && void chargerDemandes(session, statut, pagination.page - 1)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Précédent</button>
                                    <button disabled={pagination.page >= pagination.totalPages || loading || pagination.totalPages === 0} onClick={() => session && void chargerDemandes(session, statut, pagination.page + 1)} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">Suivant</button>
                                </div>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

import type { StatutDemande } from "../types/demande.types";

interface Props {
  statut: StatutDemande;
}

const statutConfig: Record<StatutDemande, { label: string; className: string }> = {
  deposee: { label: "Déposée", className: "bg-blue-50 text-blue-700" },
  en_cours: { label: "En cours de traitement", className: "bg-amber-50 text-amber-700" },
  validee: { label: "Validée", className: "bg-emerald-50 text-emerald-700" },
  rejetee: { label: "Rejetée", className: "bg-red-50 text-red-700" }
};

export default function StatusBadge({ statut }: Props) {
  const config = statutConfig[statut];

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}>
      {config.label}
    </span>
  );
}
import type { Demande, TypeActe } from "../types/demande.types";
import StatusBadge from "./StatusBadge";

interface Props {
  demande: Demande;
}

const typeActeLabels: Record<TypeActe, string> = {
  acte_naissance: "Acte de naissance",
  casier_judiciaire: "Casier judiciaire",
  certificat_residence: "Certificat de résidence"
};

export default function DemandCard({ demande }: Props) {
  const date = new Date(demande.created_at);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Demande n° {demande.id}
          </p>
          <h3 className="mt-2 text-base font-bold text-slate-900">
            {typeActeLabels[demande.type_acte]}
          </h3>
        </div>
        <StatusBadge statut={demande.statut} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500">Nombre de copies</p>
          <p className="mt-1 font-semibold text-slate-800">{demande.nombre_copies}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Date de dépôt</p>
          <p className="mt-1 font-semibold text-slate-800">
            {date.toLocaleDateString("fr-FR")}
          </p>
        </div>
      </div>

      {demande.statut === "rejetee" && demande.motif_rejet && (
        <div className="mt-4 rounded-xl bg-red-50 p-3">
          <p className="text-xs font-semibold text-red-700">Motif du rejet</p>
          <p className="mt-1 text-sm text-red-800">{demande.motif_rejet}</p>
        </div>
      )}
    </article>
  );
}
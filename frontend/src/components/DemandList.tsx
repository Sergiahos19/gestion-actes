import type { Demande } from "../types/demande.types";
import DemandCard from "./DemandCard";

interface Props {
  demandes: Demande[];
}

export default function DemandList({ demandes }: Props) {
  if (demandes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-xl">
          📄
        </div>
        <h3 className="mt-4 font-semibold text-slate-800">Aucune demande trouvée</h3>
        <p className="mt-1 text-sm text-slate-500">
          Aucune demande ne correspond à cette recherche.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {demandes.map((demande) => (
        <DemandCard key={demande.id} demande={demande} />
      ))}
    </div>
  );
}
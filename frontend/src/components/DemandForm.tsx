import { useState, type FormEvent } from "react";
import type { CreateDemandeInput, TypeActe } from "../types/demande.types";

interface Props {
  onSubmit: (data: CreateDemandeInput) => Promise<void>;
  loading: boolean;
}

export default function DemandForm({ onSubmit, loading }: Props) {
  const [npi, setNpi] = useState("");
  const [typeActe, setTypeActe] = useState<TypeActe>("acte_naissance");
  const [nombreCopies, setNombreCopies] = useState("1");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(npi)) {
      setError("Le NPI doit contenir exactement 10 chiffres.");
      return;
    }

    const copies = Number(nombreCopies);
    if (!Number.isInteger(copies) || copies < 1 || copies > 5) {
      setError("Le nombre de copies doit être compris entre 1 et 5.");
      return;
    }

    try {
      await onSubmit({ npi, type_acte: typeActe, nombre_copies: copies });
      setNpi("");
      setTypeActe("acte_naissance");
      setNombreCopies("1");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Impossible de déposer la demande.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="npi" className="form-label">
          Numéro personnel d'identification (NPI)
        </label>
        <input
          id="npi"
          type="text"
          inputMode="numeric"
          maxLength={10}
          value={npi}
          onChange={(event) => setNpi(event.target.value.replace(/\D/g, ""))}
          placeholder="Exemple : 1234567890"
          className="form-input"
          required
        />
        <p className="mt-1.5 text-xs text-slate-500">Saisissez exactement 10 chiffres.</p>
      </div>

      <div>
        <label htmlFor="typeActe" className="form-label">Type d'acte demandé</label>
        <select
          id="typeActe"
          value={typeActe}
          onChange={(event) => setTypeActe(event.target.value as TypeActe)}
          className="form-input"
        >
          <option value="acte_naissance">Acte de naissance</option>
          <option value="casier_judiciaire">Casier judiciaire</option>
          <option value="certificat_residence">Certificat de résidence</option>
        </select>
      </div>

      <div>
        <label htmlFor="copies" className="form-label">Nombre de copies</label>
        <select
          id="copies"
          value={nombreCopies}
          onChange={(event) => setNombreCopies(event.target.value)}
          className="form-input"
        >
          {[1, 2, 3, 4, 5].map((number) => (
            <option key={number} value={number}>
              {number} copie{number > 1 ? "s" : ""}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-primary-600 px-5 py-3 font-semibold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Envoi en cours..." : "Déposer ma demande"}
      </button>
    </form>
  );
}
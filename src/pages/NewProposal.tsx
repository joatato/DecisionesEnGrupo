import { useState } from "react";
import type { User, VotingType } from "../types";
import { createProposal } from "../lib/api";

interface Props {
  code: string;
  user: User;
  defaultVotingType: VotingType;
  onClose: () => void;
  onCreated: (propId: string) => void;
}

export default function NewProposal({
  code,
  user,
  defaultVotingType,
  onClose,
  onCreated,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [votingType, setVotingType] = useState<VotingType>(defaultVotingType);
  const [optionLabels, setOptionLabels] = useState(["", ""]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function updateOption(i: number, value: string) {
    setOptionLabels((prev) => prev.map((l, idx) => (idx === i ? value : l)));
  }

  async function handleCreate() {
    setError("");
    if (!title.trim()) {
      setError("Escribí la propuesta.");
      return;
    }
    let options;
    if (votingType === "multi") {
      options = optionLabels
        .map((label, i) => ({ id: `opt-${i}`, label: label.trim() }))
        .filter((o) => o.label);
      if (options.length < 2) {
        setError("Necesitás al menos 2 opciones.");
        return;
      }
    }
    setBusy(true);
    try {
      const propId = await createProposal(code, user, {
        title,
        description,
        votingType,
        options,
      });
      onCreated(propId);
    } catch {
      setError("No se pudo crear la propuesta.");
      setBusy(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Nueva propuesta</h2>

        <label className="field">
          <span>¿Qué se decide?</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: ¿Pedimos pizza?"
            autoFocus
          />
        </label>

        <label className="field">
          <span>Detalle (opcional)</span>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Algo más de contexto..."
          />
        </label>

        <label className="field">
          <span>Tipo de votación</span>
          <div className="segmented">
            <button
              className={votingType === "yesno" ? "active" : ""}
              onClick={() => setVotingType("yesno")}
              type="button"
            >
              Sí / No
            </button>
            <button
              className={votingType === "multi" ? "active" : ""}
              onClick={() => setVotingType("multi")}
              type="button"
            >
              Varias opciones
            </button>
          </div>
        </label>

        {votingType === "multi" && (
          <div className="options-editor">
            {optionLabels.map((label, i) => (
              <div key={i} className="option-row">
                <input
                  value={label}
                  onChange={(e) => updateOption(i, e.target.value)}
                  placeholder={`Opción ${i + 1}`}
                />
                {optionLabels.length > 2 && (
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => setOptionLabels((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              className="link-btn"
              onClick={() => setOptionLabels((prev) => [...prev, ""])}
            >
              + Agregar opción
            </button>
          </div>
        )}

        {error && <p className="error">{error}</p>}

        <div className="modal-actions">
          <button className="link-btn" onClick={onClose}>Cancelar</button>
          <button className="primary-btn" onClick={handleCreate} disabled={busy}>
            {busy ? "Creando..." : "Crear"}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ref, set } from "firebase/database";
import { db } from "../firebase";
import { generateRoomCode } from "../lib/roomCode";
import { YES_NO_OPTIONS } from "../types";
import { useDeviceId } from "../hooks/useDeviceId";

const NAME_KEY = "decisiones-en-grupo:name";

export default function Home() {
  const navigate = useNavigate();
  const deviceId = useDeviceId();
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? "");
  const [question, setQuestion] = useState("");
  const [customOptions, setCustomOptions] = useState(false);
  const [optionLabels, setOptionLabels] = useState(["", ""]);
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  function persistName(value: string) {
    setName(value);
    localStorage.setItem(NAME_KEY, value);
  }

  function updateOptionLabel(index: number, value: string) {
    setOptionLabels((prev) => prev.map((label, i) => (i === index ? value : label)));
  }

  function addOption() {
    setOptionLabels((prev) => [...prev, ""]);
  }

  function removeOption(index: number) {
    setOptionLabels((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleCreate() {
    setError("");
    if (!name.trim()) {
      setError("Ingresá tu nombre.");
      return;
    }
    if (!question.trim()) {
      setError("Ingresá una pregunta.");
      return;
    }

    const options = customOptions
      ? optionLabels
          .map((label, i) => ({ id: `opt-${i}`, label: label.trim() }))
          .filter((o) => o.label.length > 0)
      : YES_NO_OPTIONS;

    if (options.length < 2) {
      setError("Necesitás al menos 2 opciones.");
      return;
    }

    setCreating(true);
    const code = generateRoomCode();
    const now = Date.now();

    try {
      await set(ref(db, `rooms/${code}`), {
        createdAt: now,
        question: question.trim(),
        options,
        status: "voting",
        participants: {
          [deviceId]: { name: name.trim(), joinedAt: now },
        },
      });
      navigate(`/room/${code}`);
    } catch {
      setError("No se pudo crear la sala. Revisá la configuración de Firebase.");
    } finally {
      setCreating(false);
    }
  }

  function handleJoin() {
    setError("");
    if (!name.trim()) {
      setError("Ingresá tu nombre.");
      return;
    }
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setError("Ingresá el código de la sala.");
      return;
    }
    navigate(`/room/${code}`);
  }

  return (
    <div className="page">
      <h1>Decisiones en Grupo</h1>
      <p className="subtitle">Votá con tu grupo en tiempo real, desde cualquier celular.</p>

      <label className="field">
        <span>Tu nombre</span>
        <input
          value={name}
          onChange={(e) => persistName(e.target.value)}
          placeholder="Ej: Joaquín"
        />
      </label>

      <section className="card">
        <h2>Crear una sala</h2>
        <label className="field">
          <span>Pregunta</span>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="¿Pedimos pizza?"
          />
        </label>

        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={customOptions}
            onChange={(e) => setCustomOptions(e.target.checked)}
          />
          <span>Usar opciones personalizadas (en vez de Sí/No)</span>
        </label>

        {customOptions && (
          <div className="options-editor">
            {optionLabels.map((label, i) => (
              <div key={i} className="option-row">
                <input
                  value={label}
                  onChange={(e) => updateOptionLabel(i, e.target.value)}
                  placeholder={`Opción ${i + 1}`}
                />
                {optionLabels.length > 2 && (
                  <button type="button" className="remove-btn" onClick={() => removeOption(i)}>
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="link-btn" onClick={addOption}>
              + Agregar opción
            </button>
          </div>
        )}

        <button className="primary-btn" onClick={handleCreate} disabled={creating}>
          {creating ? "Creando..." : "Crear sala"}
        </button>
      </section>

      <section className="card">
        <h2>Unirse a una sala</h2>
        <label className="field">
          <span>Código de sala</span>
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Ej: AB3XZ"
            maxLength={8}
          />
        </label>
        <button className="secondary-btn" onClick={handleJoin}>
          Unirme
        </button>
      </section>

      {error && <p className="error">{error}</p>}
    </div>
  );
}

import { useState } from "react";
import { AVATARS, type User } from "../types";
import { createUser, randomAvatar } from "../lib/user";

interface Props {
  onDone: (user: User) => void;
}

export default function Onboarding({ onDone }: Props) {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(() => randomAvatar());

  function handleSubmit() {
    if (!name.trim()) return;
    onDone(createUser(name, avatar));
  }

  return (
    <div className="page onboarding">
      <div className="onboarding-hero">
        <span className="big-avatar">{avatar}</span>
        <h1>¡Hola!</h1>
        <p className="subtitle">Elegí cómo te van a ver en tus grupos.</p>
      </div>

      <label className="field">
        <span>Tu nombre</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Joaquín"
          autoFocus
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />
      </label>

      <div className="field">
        <span>Tu avatar</span>
        <div className="avatar-grid">
          {AVATARS.map((a) => (
            <button
              key={a}
              className={`avatar-option ${a === avatar ? "selected" : ""}`}
              onClick={() => setAvatar(a)}
              type="button"
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <button className="primary-btn" onClick={handleSubmit} disabled={!name.trim()}>
        Empezar
      </button>
    </div>
  );
}

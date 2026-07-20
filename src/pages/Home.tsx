import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { User, VotingType } from "../types";
import { loadMyGroups, addMyGroup, removeMyGroup } from "../lib/myGroups";
import { createGroup, fetchGroup, joinGroup } from "../lib/api";

interface Props {
  user: User;
}

type Mode = "list" | "create" | "join";

export default function Home({ user }: Props) {
  const navigate = useNavigate();
  const [groups, setGroups] = useState(() => loadMyGroups());
  const [mode, setMode] = useState<Mode>("list");
  const [groupName, setGroupName] = useState("");
  const [votingType, setVotingType] = useState<VotingType>("yesno");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCreate() {
    setError("");
    if (!groupName.trim()) {
      setError("Ponele un nombre al grupo.");
      return;
    }
    setBusy(true);
    try {
      const code = await createGroup(user, groupName, votingType);
      addMyGroup({ code, name: groupName.trim(), joinedAt: Date.now() });
      navigate(`/group/${code}`);
    } catch {
      setError("No se pudo crear el grupo. Probá de nuevo.");
      setBusy(false);
    }
  }

  async function handleJoin() {
    setError("");
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setError("Ingresá el código del grupo.");
      return;
    }
    setBusy(true);
    try {
      const group = await fetchGroup(code);
      if (!group) {
        setError("No existe un grupo con ese código.");
        setBusy(false);
        return;
      }
      await joinGroup(code, user);
      addMyGroup({ code, name: group.name, joinedAt: Date.now() });
      navigate(`/group/${code}`);
    } catch {
      setError("No se pudo unir al grupo. Probá de nuevo.");
      setBusy(false);
    }
  }

  function handleLeave(code: string) {
    setGroups(removeMyGroup(code));
  }

  return (
    <div className="page">
      <header className="home-header">
        <div>
          <p className="greeting">Hola,</p>
          <h1>{user.name}</h1>
        </div>
        <span className="big-avatar sm">{user.avatar}</span>
      </header>

      {mode === "list" && (
        <>
          <div className="cta-row">
            <button className="primary-btn" onClick={() => setMode("create")}>
              + Crear grupo
            </button>
            <button className="secondary-btn" onClick={() => setMode("join")}>
              Unirme
            </button>
          </div>

          <h2 className="section-title">Mis grupos</h2>
          {groups.length === 0 ? (
            <p className="empty">Todavía no estás en ningún grupo. Creá uno o unite con un código.</p>
          ) : (
            <ul className="group-list">
              {groups.map((g) => (
                <li key={g.code} className="group-card" onClick={() => navigate(`/group/${g.code}`)}>
                  <div className="group-card-main">
                    <span className="group-name">{g.name}</span>
                    <span className="group-code">{g.code}</span>
                  </div>
                  <button
                    className="leave-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLeave(g.code);
                    }}
                    title="Quitar de mi lista"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {mode === "create" && (
        <section className="card">
          <h2>Nuevo grupo</h2>
          <label className="field">
            <span>Nombre del grupo</span>
            <input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Ej: Amigos del asado"
              autoFocus
            />
          </label>
          <label className="field">
            <span>Tipo de votación por defecto</span>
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
          <button className="primary-btn" onClick={handleCreate} disabled={busy}>
            {busy ? "Creando..." : "Crear grupo"}
          </button>
          <button className="link-btn" onClick={() => setMode("list")}>
            Cancelar
          </button>
        </section>
      )}

      {mode === "join" && (
        <section className="card">
          <h2>Unirme a un grupo</h2>
          <label className="field">
            <span>Código del grupo</span>
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Ej: AB3XZ"
              maxLength={8}
              autoFocus
            />
          </label>
          <button className="primary-btn" onClick={handleJoin} disabled={busy}>
            {busy ? "Uniéndome..." : "Unirme"}
          </button>
          <button className="link-btn" onClick={() => setMode("list")}>
            Cancelar
          </button>
        </section>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}

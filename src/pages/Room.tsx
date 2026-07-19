import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ref, set, update } from "firebase/database";
import { db } from "../firebase";
import { useDeviceId } from "../hooks/useDeviceId";
import { useRoom } from "../hooks/useRoom";
import { getWinningOption, isTie, tallyVotes } from "../lib/results";

const NAME_KEY = "decisiones-en-grupo:name";

export default function Room() {
  const { code = "" } = useParams();
  const deviceId = useDeviceId();
  const room = useRoom(code);
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? "");
  const [joined, setJoined] = useState(false);

  const participants = room?.participants ?? {};
  const votes = room?.votes ?? {};
  const alreadyParticipant = Boolean(participants[deviceId]);
  const myVote = votes[deviceId];

  const tallies = useMemo(
    () => (room ? tallyVotes(room.options, votes) : []),
    [room, votes]
  );

  const totalVotes = Object.keys(votes).length;
  const totalParticipants = Object.keys(participants).length;
  const allVoted = totalParticipants > 0 && totalVotes >= totalParticipants;
  const winner = getWinningOption(tallies);
  const tie = isTie(tallies);

  async function handleJoin() {
    if (!name.trim()) return;
    await update(ref(db, `rooms/${code}/participants/${deviceId}`), {
      name: name.trim(),
      joinedAt: Date.now(),
    });
    localStorage.setItem(NAME_KEY, name.trim());
    setJoined(true);
  }

  async function handleVote(optionId: string) {
    await set(ref(db, `rooms/${code}/votes/${deviceId}`), {
      optionId,
      name: name.trim() || "Anónimo",
      ts: Date.now(),
    });
  }

  const shareLink = `${window.location.origin}${window.location.pathname}#/room/${code}`;

  if (room === undefined) {
    return (
      <div className="page">
        <p>Cargando sala...</p>
      </div>
    );
  }

  if (room === null) {
    return (
      <div className="page">
        <h1>Sala no encontrada</h1>
        <p>El código "{code}" no corresponde a ninguna sala activa.</p>
      </div>
    );
  }

  if (!alreadyParticipant && !joined) {
    return (
      <div className="page">
        <h1>Unirse a la sala {code}</h1>
        <p className="subtitle">{room.question}</p>
        <label className="field">
          <span>Tu nombre</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Joaquín" />
        </label>
        <button className="primary-btn" onClick={handleJoin} disabled={!name.trim()}>
          Unirme a la votación
        </button>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="room-header">
        <span className="room-code">Sala {code}</span>
        <span className="room-count">
          {totalVotes}/{totalParticipants} votaron
        </span>
      </div>

      <h1>{room.question}</h1>

      {!myVote ? (
        <div className={`options-grid options-${room.options.length}`}>
          {room.options.map((option) => (
            <button
              key={option.id}
              className={`vote-btn ${voteColorClass(option.id, room.options.length)}`}
              onClick={() => handleVote(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : (
        <p className="voted-msg">Votaste: <strong>{room.options.find((o) => o.id === myVote.optionId)?.label}</strong></p>
      )}

      <section className="results">
        <h2>Resultados en vivo</h2>
        {tallies.map((t) => (
          <div key={t.option.id} className="result-row">
            <div className="result-label">
              <span>{t.option.label}</span>
              <span>{t.count} ({t.percentage}%)</span>
            </div>
            <div className="result-bar-bg">
              <div className="result-bar-fill" style={{ width: `${t.percentage}%` }} />
            </div>
          </div>
        ))}

        {allVoted && winner && (
          <p className="winner-banner">🎉 Ganó: <strong>{winner.option.label}</strong></p>
        )}
        {allVoted && tie && (
          <p className="winner-banner tie">🤝 Empate</p>
        )}
      </section>

      <div className="share-box">
        <span>Compartí este link o el código para invitar:</span>
        <code>{shareLink}</code>
      </div>
    </div>
  );
}

function voteColorClass(optionId: string, optionCount: number): string {
  if (optionCount !== 2) return "vote-neutral";
  if (optionId === "yes") return "vote-green";
  if (optionId === "no") return "vote-red";
  return "vote-neutral";
}

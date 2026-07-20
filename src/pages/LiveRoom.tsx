import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Choice, User } from "../types";
import { useGroup } from "../hooks/useGroup";
import {
  armLiveAutoRemove,
  castLiveVote,
  clearLiveVote,
  resetLive,
} from "../lib/api";
import { scaleColor, TIE_COLOR } from "../lib/colors";

interface Props {
  user: User;
}

export default function LiveRoom({ user }: Props) {
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const group = useGroup(code);

  // Your participation only lives while you're in the room: remove it when
  // leaving (unmount) and also if the browser closes/disconnects.
  useEffect(() => {
    armLiveAutoRemove(code, user.userId);
    return () => {
      clearLiveVote(code, user.userId);
    };
  }, [code, user.userId]);

  if (group === undefined) {
    return (
      <div className="page">
        <div className="skeleton-block" />
      </div>
    );
  }
  if (group === null) {
    return (
      <div className="page">
        <h1>Grupo no encontrado</h1>
        <button className="secondary-btn" onClick={() => navigate("/")}>Volver</button>
      </div>
    );
  }

  const isAdmin = group.members?.[user.userId]?.role === "admin";
  const memberCount = Math.max(1, Object.keys(group.members ?? {}).length);
  const live = group.live ?? {};
  const votes = Object.values(live);
  const yes = votes.filter((v) => v.choice === "yes").length;
  const no = votes.filter((v) => v.choice === "no").length;
  const total = yes + no;
  const myChoice = live[user.userId]?.choice;

  const isTie = total > 0 && yes === no;
  const fraction = total > 0 ? yes / total : 0.5;
  const activeIndex = Math.round(fraction * (memberCount - 1));
  const resultColor = isTie
    ? TIE_COLOR
    : total > 0
      ? scaleColor(activeIndex, memberCount)
      : "var(--surface-2)";

  const leader = total === 0 ? "—" : yes > no ? "Sí" : no > yes ? "No" : "Empate";

  function toggle(choice: Choice) {
    if (myChoice === choice) {
      clearLiveVote(code, user.userId);
    } else {
      castLiveVote(code, user.userId, choice);
    }
  }

  return (
    <div className="live">
      <div className="live-bar">
        <button className="back-btn" onClick={() => navigate(`/group/${code}`)}>‹ {group.name}</button>
        {isAdmin && total > 0 && (
          <button className="link-btn" onClick={() => resetLive(code)}>Reiniciar</button>
        )}
      </div>

      <div className="live-blocks">
        {/* Bloque superior: votación */}
        <div className="live-vote">
          <button
            className={`live-half no ${myChoice === "no" ? "chosen" : ""} ${
              myChoice === "yes" ? "dimmed" : ""
            }`}
            onClick={() => toggle("no")}
          >
            <span className="live-half-label">No</span>
            <span className="live-half-count">{no}</span>
            <span className="live-you">{myChoice === "no" ? "✓ tu voto" : ""}</span>
          </button>
          <button
            className={`live-half yes ${myChoice === "yes" ? "chosen" : ""} ${
              myChoice === "no" ? "dimmed" : ""
            }`}
            onClick={() => toggle("yes")}
          >
            <span className="live-half-label">Sí</span>
            <span className="live-half-count">{yes}</span>
            <span className="live-you">{myChoice === "yes" ? "✓ tu voto" : ""}</span>
          </button>
        </div>

        {/* Bloque inferior: resultado graduado */}
        <div className="live-result" style={{ background: resultColor }}>
          <p className="reveal-kicker">{total === 0 ? "Sin votos aún" : "Va ganando"}</p>
          <h2 className="live-winner">{leader}</h2>
          {total > 0 && <p className="live-score">{yes} <span>–</span> {no}</p>}

          <div className="scale">
            {Array.from({ length: memberCount }, (_, i) => (
              <span
                key={i}
                className={`scale-cell ${!isTie && total > 0 && i === activeIndex ? "active" : ""}`}
                style={{ background: scaleColor(i, memberCount) }}
              />
            ))}
          </div>
          <p className="scale-legend">
            <span>más No</span>
            <span>más Sí</span>
          </p>
        </div>
      </div>
    </div>
  );
}

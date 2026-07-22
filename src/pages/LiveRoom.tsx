import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { REACTION_EMOJIS, type Choice, type User } from "../types";
import { useGroup } from "../hooks/useGroup";
import {
  castLiveVote,
  clearLiveVote,
  enterLiveRoom,
  leaveLiveRoom,
  resetLive,
  sendReaction,
} from "../lib/api";
import { scaleColor, TIE_COLOR } from "../lib/colors";
import FloatingReactions from "../components/FloatingReactions";

interface Props {
  user: User;
}

type Zone = "no" | "mid" | "yes";
const ZONE_X: Record<Zone, number> = { no: 24, mid: 50, yes: 76 };

export default function LiveRoom({ user }: Props) {
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const group = useGroup(code);

  // Presence: you're "in the room" only while this screen is mounted. Entering
  // marks you present (and arms onDisconnect); leaving clears presence + vote.
  useEffect(() => {
    enterLiveRoom(code, user.userId);
    return () => {
      leaveLiveRoom(code, user.userId);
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

  const members = group.members ?? {};
  const isAdmin = members[user.userId]?.role === "admin";
  const memberCount = Math.max(1, Object.keys(members).length);
  const live = group.live ?? {};
  const present = group.present ?? {};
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
  const presentCount = Object.keys(present).length;

  // Position each present member's avatar by their current side.
  const zones: Record<Zone, string[]> = { no: [], mid: [], yes: [] };
  for (const uid of Object.keys(present)) {
    if (!members[uid]) continue;
    const c = live[uid]?.choice;
    zones[c === "no" ? "no" : c === "yes" ? "yes" : "mid"].push(uid);
  }
  const avatars = (Object.keys(zones) as Zone[]).flatMap((zone) =>
    zones[zone].map((uid, i, arr) => ({
      uid,
      zone,
      x: ZONE_X[zone],
      off: (i - (arr.length - 1) / 2) * 50,
      avatar: members[uid].avatar,
      name: members[uid].name,
      me: uid === user.userId,
    }))
  );

  function toggle(choice: Choice) {
    if (myChoice === choice) clearLiveVote(code, user.userId);
    else castLiveVote(code, user.userId, choice);
  }

  return (
    <div className="live">
      <div className="live-bar">
        <button className="back-btn" onClick={() => navigate(`/group/${code}`)}>‹ {group.name}</button>
        <span className="present-count">👤 {presentCount} en sala</span>
        {isAdmin && total > 0 && (
          <button className="link-btn" onClick={() => resetLive(code)}>Reiniciar</button>
        )}
      </div>

      <div className="live-blocks">
        {/* Bloque superior: votación con avatares que toman partido */}
        <div className="live-vote">
          <button
            className={`live-half no ${myChoice === "no" ? "chosen" : ""} ${myChoice === "yes" ? "dimmed" : ""}`}
            onClick={() => toggle("no")}
          >
            <span className="live-half-label">No</span>
            <span className="live-half-count">{no}</span>
          </button>
          <button
            className={`live-half yes ${myChoice === "yes" ? "chosen" : ""} ${myChoice === "no" ? "dimmed" : ""}`}
            onClick={() => toggle("yes")}
          >
            <span className="live-half-label">Sí</span>
            <span className="live-half-count">{yes}</span>
          </button>

          <div className="live-avatars">
            {avatars.map((a) => (
              <div
                key={a.uid}
                className={`live-avatar-chip ${a.me ? "me" : ""} zone-${a.zone}`}
                style={{ left: `${a.x}%`, transform: `translate(-50%, calc(-50% + ${a.off}px))` }}
                title={a.name}
              >
                <span className="live-avatar-emoji">{a.avatar}</span>
                {a.me && <span className="live-avatar-you">vos</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Barra de reacciones */}
        <div className="reaction-bar">
          {REACTION_EMOJIS.map((e) => (
            <button key={e} className="reaction-btn" onClick={() => sendReaction(code, e)}>
              {e}
            </button>
          ))}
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

      <FloatingReactions reactions={group.reactions ?? {}} />
    </div>
  );
}

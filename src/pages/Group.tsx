import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Proposal, User } from "../types";
import { useGroup } from "../hooks/useGroup";
import { joinGroup } from "../lib/api";
import { addMyGroup, touchMyGroup } from "../lib/myGroups";
import { tallyVotes, getWinningOption } from "../lib/results";
import NewProposal from "./NewProposal";

interface Props {
  user: User;
}

export default function Group({ user }: Props) {
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const group = useGroup(code);
  const [showNew, setShowNew] = useState(false);
  const [joining, setJoining] = useState(false);

  const members = group?.members ?? {};
  const isMember = Boolean(members[user.userId]);

  const proposals = useMemo(() => {
    const entries = Object.entries(group?.proposals ?? {});
    return entries
      .map(([id, p]) => ({ id, ...p }))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [group]);

  const open = proposals.filter((p) => p.status === "voting");
  const closed = proposals.filter((p) => p.status === "closed");

  if (group === undefined) {
    return (
      <div className="page">
        <div className="skeleton-block" />
        <div className="skeleton-block" />
      </div>
    );
  }

  if (group === null) {
    return (
      <div className="page">
        <h1>Grupo no encontrado</h1>
        <p className="subtitle">El código "{code}" no corresponde a ningún grupo.</p>
        <button className="secondary-btn" onClick={() => navigate("/")}>Volver al inicio</button>
      </div>
    );
  }

  // Keep local list name in sync.
  touchMyGroup(code, group.name);

  async function handleJoin() {
    setJoining(true);
    await joinGroup(code, user);
    addMyGroup({ code, name: group!.name, joinedAt: Date.now() });
    setJoining(false);
  }

  if (!isMember) {
    return (
      <div className="page">
        <button className="back-btn" onClick={() => navigate("/")}>‹ Inicio</button>
        <h1>{group.name}</h1>
        <p className="subtitle">Te invitaron a este grupo. ¿Te unís?</p>
        <button className="primary-btn" onClick={handleJoin} disabled={joining}>
          {joining ? "Uniéndome..." : "Unirme al grupo"}
        </button>
      </div>
    );
  }

  const shareLink = `${window.location.origin}${window.location.pathname}#/group/${code}`;
  const memberList = Object.values(members);

  return (
    <div className="page">
      <button className="back-btn" onClick={() => navigate("/")}>‹ Inicio</button>

      <header className="group-header">
        <h1>{group.name}</h1>
        <div className="share-inline">
          <span className="group-code big">{code}</span>
          <button
            className="link-btn"
            onClick={() => navigator.clipboard?.writeText(shareLink)}
          >
            Copiar link
          </button>
        </div>
      </header>

      <button className="live-entry" onClick={() => navigate(`/group/${code}/live`)}>
        <span className="live-entry-dot" />
        <span>
          <strong>Sala en vivo</strong>
          <span className="live-entry-sub">Votación Sí/No al instante</span>
        </span>
        <span className="live-entry-arrow">›</span>
      </button>

      <section className="members-strip">
        {memberList.map((m, i) => (
          <div key={i} className="member-chip" title={m.name}>
            <span className="member-avatar">{m.avatar}</span>
            <span className="member-name">{m.name}</span>
            {m.role === "admin" && <span className="admin-badge">admin</span>}
          </div>
        ))}
      </section>

      <div className="proposals-header">
        <h2 className="section-title">Propuestas</h2>
        <button className="primary-btn small" onClick={() => setShowNew(true)}>
          + Nueva
        </button>
      </div>

      {proposals.length === 0 && (
        <p className="empty">Todavía no hay propuestas. ¡Creá la primera!</p>
      )}

      {open.length > 0 && (
        <ul className="proposal-list">
          {open.map((p) => (
            <ProposalRow key={p.id} p={p} onClick={() => navigate(`/group/${code}/p/${p.id}`)} />
          ))}
        </ul>
      )}

      {closed.length > 0 && (
        <>
          <h3 className="section-subtitle">Cerradas</h3>
          <ul className="proposal-list closed">
            {closed.map((p) => (
              <ProposalRow key={p.id} p={p} onClick={() => navigate(`/group/${code}/p/${p.id}`)} />
            ))}
          </ul>
        </>
      )}

      {showNew && (
        <NewProposal
          code={code}
          user={user}
          defaultVotingType={group.votingType}
          onClose={() => setShowNew(false)}
          onCreated={(propId) => {
            setShowNew(false);
            navigate(`/group/${code}/p/${propId}`);
          }}
        />
      )}
    </div>
  );
}

function ProposalRow({ p, onClick }: { p: Proposal & { id: string }; onClick: () => void }) {
  const votes = p.votes ?? {};
  const voteCount = Object.keys(votes).length;
  const tallies = tallyVotes(p.options, votes);
  const winner = p.status === "closed" ? getWinningOption(tallies) : null;

  return (
    <li className="proposal-card" onClick={onClick}>
      <div className="proposal-main">
        <span className="proposal-title">{p.title}</span>
        <span className="proposal-meta">
          {p.status === "closed"
            ? winner
              ? `Ganó: ${winner.option.label}`
              : "Cerrada"
            : `${voteCount} voto${voteCount === 1 ? "" : "s"}`}
        </span>
      </div>
      <span className={`status-dot ${p.status}`} />
    </li>
  );
}

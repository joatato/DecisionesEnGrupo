import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { User } from "../types";
import { useGroup } from "../hooks/useGroup";
import { castVote, setProposalStatus } from "../lib/api";
import { getWinningOption, isTie, tallyVotes } from "../lib/results";
import { optionColor } from "../lib/colors";
import WinnerReveal from "../components/WinnerReveal";

interface Props {
  user: User;
}

export default function ProposalView({ user }: Props) {
  const { code = "", propId = "" } = useParams();
  const navigate = useNavigate();
  const group = useGroup(code);

  const proposal = group?.proposals?.[propId];
  const isAdmin = group?.members?.[user.userId]?.role === "admin";

  const votes = proposal?.votes ?? {};
  const memberCount = Object.keys(group?.members ?? {}).length;
  const myVote = votes[user.userId];

  const tallies = useMemo(
    () => (proposal ? tallyVotes(proposal.options, votes) : []),
    [proposal, votes]
  );

  if (group === undefined) {
    return (
      <div className="page">
        <div className="skeleton-block" />
        <div className="skeleton-block" />
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="page">
        <h1>Propuesta no encontrada</h1>
        <button className="secondary-btn" onClick={() => navigate(`/group/${code}`)}>
          Volver al grupo
        </button>
      </div>
    );
  }

  const totalVotes = Object.keys(votes).length;
  const allVoted = memberCount > 0 && totalVotes >= memberCount;
  const closed = proposal.status === "closed";
  const winner = getWinningOption(tallies);
  const tie = isTie(tallies);

  function handleVote(optionId: string) {
    castVote(code, propId, user.userId, optionId);
  }

  return (
    <div className="page">
      <button className="back-btn" onClick={() => navigate(`/group/${code}`)}>
        ‹ {group.name}
      </button>

      <div className="room-header">
        <span className="room-count">{totalVotes}/{memberCount} votaron</span>
        {isAdmin && (
          <button
            className="link-btn"
            onClick={() => setProposalStatus(code, propId, closed ? "voting" : "closed")}
          >
            {closed ? "Reabrir" : "Cerrar votación"}
          </button>
        )}
      </div>

      <h1>{proposal.title}</h1>
      {proposal.description && <p className="subtitle">{proposal.description}</p>}

      {!closed && !myVote && (
        <div className={`options-grid options-${proposal.options.length}`}>
          {proposal.options.map((option, i) => (
            <button
              key={option.id}
              className="vote-btn"
              style={{ background: optionColor(option.id, i, proposal.options.length) }}
              onClick={() => handleVote(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      {!closed && myVote && (
        <p className="voted-msg">
          Votaste: <strong>{proposal.options.find((o) => o.id === myVote.optionId)?.label}</strong>
          <br />
          <span className="voted-hint">Podés cambiarlo tocando otra opción abajo.</span>
        </p>
      )}

      <section className="results">
        {!closed && myVote && (
          <div className="revote-row">
            {proposal.options.map((option, i) => (
              <button
                key={option.id}
                className={`revote-btn ${myVote.optionId === option.id ? "current" : ""}`}
                style={
                  myVote.optionId === option.id
                    ? { borderColor: optionColor(option.id, i, proposal.options.length) }
                    : undefined
                }
                onClick={() => handleVote(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        <h2 className="section-title">Resultados en vivo</h2>
        {tallies.map((t, i) => (
          <div key={t.option.id} className="result-row">
            <div className="result-label">
              <span>{t.option.label}</span>
              <span>{t.count} ({t.percentage}%)</span>
            </div>
            <div className="result-bar-bg">
              <div
                className="result-bar-fill"
                style={{
                  width: `${t.percentage}%`,
                  background: optionColor(t.option.id, i, proposal.options.length),
                }}
              />
            </div>
          </div>
        ))}
      </section>

      {closed && (
        <WinnerReveal
          winner={winner}
          tie={tie}
          options={proposal.options}
          onAnother={() => navigate(`/group/${code}`)}
        />
      )}

      {!closed && allVoted && (
        <p className="all-voted-hint">✨ ¡Votaron todos! El admin puede cerrar la votación.</p>
      )}
    </div>
  );
}

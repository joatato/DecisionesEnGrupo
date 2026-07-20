import { useEffect, useMemo, useState } from "react";
import type { Option } from "../types";
import type { OptionTally } from "../lib/results";
import { optionColor } from "../lib/colors";

interface Props {
  winner: OptionTally | null;
  tie: boolean;
  options: Option[];
  onAnother: () => void;
}

const CONFETTI = ["🎊", "🌸", "✨", "🎈", "🫧", "💫"];

export default function WinnerReveal({ winner, tie, options, onAnother }: Props) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShown(true), 450);
    return () => clearTimeout(t);
  }, []);

  const color = winner
    ? optionColor(
        winner.option.id,
        options.findIndex((o) => o.id === winner.option.id),
        options.length
      )
    : "#c9b6e4";

  const petals = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        dur: 3 + Math.random() * 2.5,
        emoji: CONFETTI[i % CONFETTI.length],
      })),
    []
  );

  if (tie || !winner) {
    return (
      <div className="reveal tie-reveal">
        <div className="reveal-emoji">🤝</div>
        <p className="reveal-kicker">Hubo</p>
        <h2 className="reveal-big">Empate</h2>
        <p className="reveal-sub">Nadie se puso de acuerdo... ¿otra ronda?</p>
        <button className="primary-btn" onClick={onAnother}>Otra ronda</button>
      </div>
    );
  }

  return (
    <div
      className={`reveal winner-reveal ${shown ? "in" : ""}`}
      style={{ ["--win" as string]: color }}
    >
      {shown &&
        petals.map((p) => (
          <span
            key={p.id}
            className="petal"
            style={{
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
            }}
          >
            {p.emoji}
          </span>
        ))}
      <p className="reveal-kicker">Ganó</p>
      <h2 className="reveal-big">{winner.option.label}</h2>
      <p className="reveal-sub">
        {winner.count} voto{winner.count === 1 ? "" : "s"} · {winner.percentage}%
      </p>
      <button className="primary-btn" onClick={onAnother}>Volver al grupo</button>
    </div>
  );
}

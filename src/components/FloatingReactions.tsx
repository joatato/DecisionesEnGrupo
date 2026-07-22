import type { Reaction } from "../types";

interface Props {
  reactions: Record<string, Reaction>;
}

/** Derive a stable horizontal position (10%–90%) from the push id. */
function xFromId(id: string): number {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return 10 + (sum % 80);
}

export default function FloatingReactions({ reactions }: Props) {
  const now = Date.now();
  const active = Object.entries(reactions).filter(([, r]) => now - r.ts < 4500);

  return (
    <div className="reactions-layer" aria-hidden>
      {active.map(([id, r]) => (
        <span
          key={id}
          className="floating-reaction"
          style={{ left: `${xFromId(id)}%` }}
        >
          {r.emoji}
        </span>
      ))}
    </div>
  );
}

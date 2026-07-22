export type VotingType = "yesno" | "multi";

export interface User {
  userId: string;
  name: string;
  avatar: string; // emoji
}

export interface Member {
  name: string;
  avatar: string;
  role: "admin" | "member";
  joinedAt: number;
}

export interface Option {
  id: string;
  label: string;
}

export interface Vote {
  optionId: string;
  ts: number;
}

export type Choice = "yes" | "no";

export interface LiveVote {
  choice: Choice;
  ts: number;
}

export interface Reaction {
  emoji: string;
  ts: number;
}

export interface Proposal {
  title: string;
  description?: string;
  createdBy: string; // userId
  createdByName: string;
  createdAt: number;
  votingType: VotingType;
  status: "voting" | "closed";
  options: Option[];
  votes?: Record<string, Vote>;
}

export interface Group {
  name: string;
  votingType: VotingType;
  createdBy: string;
  createdAt: number;
  members?: Record<string, Member>;
  proposals?: Record<string, Proposal>;
  /** Persistent live Sí/No room, one per group. Keyed by userId. */
  live?: Record<string, LiveVote>;
  /** Who is currently in the live room (presence). Keyed by userId. */
  present?: Record<string, boolean>;
  /** Ephemeral floating reactions in the live room. Keyed by push id. */
  reactions?: Record<string, Reaction>;
}

export const REACTION_EMOJIS = ["😂", "🔥", "👏", "❤️", "😮", "🎉"];

/** A group as tracked locally in the user's browser. */
export interface MyGroup {
  code: string;
  name: string;
  joinedAt: number;
}

export const YES_NO_OPTIONS: Option[] = [
  { id: "yes", label: "Sí" },
  { id: "no", label: "No" },
];

export const AVATARS = [
  "🦊", "🐼", "🐨", "🐸", "🐙", "🦉", "🦄", "🐝",
  "🌵", "🍎", "🍕", "🌮", "⚽", "🎸", "🚀", "🌈",
];

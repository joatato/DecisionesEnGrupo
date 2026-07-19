export interface Option {
  id: string;
  label: string;
}

export interface Vote {
  optionId: string;
  name: string;
  ts: number;
}

export interface Participant {
  name: string;
  joinedAt: number;
}

export interface Room {
  createdAt: number;
  question: string;
  options: Option[];
  status: "voting" | "closed";
  votes?: Record<string, Vote>;
  participants?: Record<string, Participant>;
}

export const YES_NO_OPTIONS: Option[] = [
  { id: "yes", label: "Sí" },
  { id: "no", label: "No" },
];

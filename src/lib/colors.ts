// Pastel palette. Sí = mint, No = coral; custom options rotate through the rest.
const YES = "#7fd1ae"; // menta
const NO = "#f4a4a4"; // coral suave
const PASTELS = [
  "#a5d8e6", // cielo
  "#c9b6e4", // lila
  "#f7d08a", // durazno
  "#b8e0a0", // verde limón
  "#f5b7d0", // rosa
  "#f0c9a0", // arena
];

export function optionColor(optionId: string, index: number, total: number): string {
  if (total === 2) {
    if (optionId === "yes") return YES;
    if (optionId === "no") return NO;
  }
  return PASTELS[index % PASTELS.length];
}

/** Neutral amber used specifically for a tied result (not part of the scale steps). */
export const TIE_COLOR = "hsl(42, 70%, 74%)";

/**
 * Pastel color on a red→green scale. fraction 0 = most red (No),
 * 1 = most green (Sí), 0.5 = neutral amber.
 */
export function balanceColor(fraction: number): string {
  const clamped = Math.max(0, Math.min(1, fraction));
  const hue = 6 + clamped * 132; // 6 (red) → 138 (green)
  return `hsl(${hue}, 62%, 72%)`;
}

/**
 * The i-th step of an N-step graduation from most red to most green.
 * With `steps` = 4 members this yields 4 colors, red → green.
 */
export function scaleColor(index: number, steps: number): string {
  if (steps <= 1) return balanceColor(0.5);
  return balanceColor(index / (steps - 1));
}

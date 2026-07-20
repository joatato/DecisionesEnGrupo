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

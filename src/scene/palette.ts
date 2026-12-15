export const palette = {
  night: "#0d1218",
  panel: "#141b23",
  edge: "#2b3744",
  saved: "#3fb950",
  off: "#56606b",
  text: "#e6edf3",
  dim: "#8b98a5",
  blue: "#79c0ff",
  violet: "#d2a8ff",
  error: "#f85149",
  status: "#9bb252",
  ink: "#0d1218",
} as const;

export type Tone = keyof typeof palette;

export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

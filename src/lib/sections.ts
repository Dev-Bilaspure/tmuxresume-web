export const sections = [
  { id: "reboot", window: "reboot" },
  { id: "sessions", window: "sessions" },
  { id: "rewind", window: "rewind" },
  { id: "install", window: "install" },
  { id: "compare", window: "compare" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

export function activeIndex(tops: number[], viewport: number, atBottom: boolean): number {
  if (atBottom) return tops.length - 1;
  let active = 0;
  tops.forEach((top, i) => {
    if (top <= viewport / 2) active = i;
  });
  return active;
}

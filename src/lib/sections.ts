export const sections = [
  { id: "reboot", window: "reboot" },
  { id: "by-hand", window: "by-hand" },
  { id: "watcher", window: "watcher" },
  { id: "history", window: "history" },
  { id: "agents", window: "agents" },
  { id: "lab", window: "lab" },
  { id: "install", window: "install" },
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

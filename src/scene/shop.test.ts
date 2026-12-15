import { describe, expect, it } from "vitest";
import { constellation } from "./sessions";
import { command, history, shop } from "./shop";
import { glyphsOf, width } from "./text";

const fontRanges = [
  [0x20, 0x7e], [0xa0, 0xff], [0x2010, 0x2027], [0x2030, 0x203a], [0x2190, 0x2193],
  [0x2500, 0x257f], [0x2580, 0x259f], [0x25cf, 0x25cf], [0x2713, 0x2713],
];

const all = [shop, command, ...history.map((h) => h.session), ...constellation.map((c) => c.session)];

describe("the sessions in the scene", () => {
  it.each(all.map((session, i) => [i, session] as const))("session %i fits its panes", (_, session) => {
    for (const pane of session.panes) {
      expect(pane.lines.length).toBeLessThanOrEqual(pane.rows);
      for (const line of pane.lines) expect(width(line)).toBeLessThanOrEqual(pane.cols);
      expect(pane.x + pane.cols).toBeLessThanOrEqual(session.cols);
      expect(pane.y + pane.rows).toBeLessThanOrEqual(session.rows);
    }
  });

  it("only uses characters the site's font has", () => {
    const chars = new Set(all.flatMap(glyphsOf).map((g) => g.char.codePointAt(0)!));
    const missing = [...chars].filter((c) => !fontRanges.some(([lo, hi]) => c >= lo && c <= hi));
    expect(missing.map((c) => String.fromCodePoint(c))).toEqual([]);
  });

  it("types npm run dev at the prompt only after the restore", () => {
    const after = glyphsOf(shop).filter((g) => g.when === "after");
    expect(after.map((g) => g.char).join("")).toBe("~/code/shop$npmrundev█");
  });
});

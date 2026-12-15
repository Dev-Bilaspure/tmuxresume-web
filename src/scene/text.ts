import { palette, type Tone } from "./palette";

export type Segment = string | readonly [text: string, tone: Tone];
export type When = "always" | "before" | "after";
export type TimedLine = { text: Segment[]; at?: number; step?: number; when?: When };
export type Line = string | Segment[] | TimedLine;

export type Pane = {
  x: number;
  y: number;
  cols: number;
  rows: number;
  z: number;
  rank: number;
  lines: Line[];
  tone?: Tone;
  alpha?: number;
  surface?: "glass" | "status";
  active?: boolean;
  cursor?: { row: number; col: number; when?: When };
  shift?: [number, number];
};

export type Session = { cols: number; rows: number; cell: { w: number; h: number }; panes: Pane[] };

export type Glyph = {
  char: string;
  x: number;
  y: number;
  z: number;
  color: string;
  alpha: number;
  order: number;
  when: When;
  appear: number;
  blink: boolean;
};

export const cursorChar = "█";

export function timed(line: Line): TimedLine {
  if (typeof line === "string") return { text: [line] };
  if (Array.isArray(line)) return { text: line };
  return line as TimedLine;
}

function split(segment: Segment, tone: Tone): [string, Tone] {
  return typeof segment === "string" ? [segment, tone] : [segment[0], segment[1]];
}

export function width(line: Line): number {
  return timed(line).text.reduce<number>((sum, s) => sum + [...split(s, "text")[0]].length, 0);
}

export function ranks(session: Session): number {
  return Math.max(...session.panes.map((p) => p.rank)) + 1;
}

export function paneCenter(session: Session, pane: Pane): [number, number] {
  const { w, h } = session.cell;
  const [sx, sy] = pane.shift ?? [0, 0];
  return [
    (pane.x + pane.cols / 2 - session.cols / 2) * w + sx,
    (session.rows / 2 - pane.y - pane.rows / 2) * h + sy,
  ];
}

export function glyphsOf(session: Session): Glyph[] {
  const total = ranks(session);
  const { w, h } = session.cell;
  const glyphs: Glyph[] = [];

  for (const pane of session.panes) {
    const [sx, sy] = pane.shift ?? [0, 0];
    const at = (row: number, col: number) => ({
      x: (pane.x + col + 0.5 - session.cols / 2) * w + sx,
      y: (session.rows / 2 - pane.y - row - 0.5) * h + sy,
      z: pane.z + 0.15,
      order: (pane.rank + (row / pane.rows) * 0.85) / total,
      alpha: pane.alpha ?? 1,
    });

    pane.lines.forEach((line, row) => {
      const { text, at: start, step = 0, when = "always" } = timed(line);
      let col = 0;
      for (const segment of text) {
        const [chars, tone] = split(segment, pane.tone ?? "text");
        for (const char of chars) {
          if (char !== " ") {
            const appear = start === undefined ? 0 : start + col * step;
            glyphs.push({ char, ...at(row, col), color: palette[tone], when, appear, blink: false });
          }
          col++;
        }
      }
    });

    if (pane.cursor) {
      const { row, col, when = "always" } = pane.cursor;
      glyphs.push({ char: cursorChar, ...at(row, col), color: palette.text, when, appear: 0, blink: true });
    }
  }
  return glyphs;
}

export function box(cols: number, body: Segment[][], tone: Tone = "dim"): Segment[][] {
  const inner = cols - 2;
  return [
    [[`╭${"─".repeat(inner)}╮`, tone]],
    ...body.map((segments) => [
      ["│ ", tone] as const,
      ...segments,
      " ".repeat(Math.max(0, inner - 1 - width(segments))),
      ["│", tone] as const,
    ]),
    [[`╰${"─".repeat(inner)}╯`, tone]],
  ];
}

export function spread(left: Segment[], right: Segment[], cols: number): Segment[] {
  return [...left, " ".repeat(Math.max(1, cols - width(left) - width(right))), ...right];
}

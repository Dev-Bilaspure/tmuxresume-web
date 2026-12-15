export type Rect = [u0: number, v0: number, u1: number, v1: number];

export type Atlas = {
  columns: number;
  rows: number;
  cell: { w: number; h: number };
  rects: Record<string, Rect>;
};

export function atlasLayout(chars: Iterable<string>, cell: { w: number; h: number }, columns = 16): Atlas {
  const unique = [...new Set(chars)].sort();
  const rows = Math.max(1, Math.ceil(unique.length / columns));
  const rects: Record<string, Rect> = {};
  unique.forEach((char, i) => {
    const col = i % columns;
    const row = Math.floor(i / columns);
    rects[char] = [col / columns, 1 - (row + 1) / rows, (col + 1) / columns, 1 - row / rows];
  });
  return { columns, rows, cell, rects };
}

export function drawAtlas(atlas: Atlas, font: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = atlas.columns * atlas.cell.w;
  canvas.height = atlas.rows * atlas.cell.h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const [char, [u0, , , v1]] of Object.entries(atlas.rects)) {
    const x = u0 * canvas.width;
    const y = (1 - v1) * canvas.height;
    if (char === "█") {
      ctx.fillRect(x + 2, y + 4, atlas.cell.w - 4, atlas.cell.h - 8);
    } else {
      ctx.fillText(char, x + atlas.cell.w / 2, y + atlas.cell.h / 2);
    }
  }
  return canvas;
}

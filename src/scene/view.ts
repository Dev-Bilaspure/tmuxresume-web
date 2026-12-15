import { Group, type Texture } from "three";
import type { Atlas } from "./atlas";
import { createGlyphs, type GlyphMesh } from "./glyphs";
import { palette, rgb } from "./palette";
import { createSlab, paintSlab, type Slab } from "./slabs";
import { glyphsOf, paneCenter, type Pane, type Session } from "./text";

type Rgb = [number, number, number];

const colours = {
  panel: rgb(palette.panel),
  edge: rgb(palette.edge),
  saved: rgb(palette.saved),
  status: rgb(palette.raised),
};

const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Rgb;

export type SessionView = {
  group: Group;
  glyphs: GlyphMesh;
  slabs: { pane: Pane; slab: Slab }[];
  show: (opacity: number, flash?: number) => void;
};

export function createView(session: Session, atlas: Atlas, texture: Texture, layer?: number): SessionView {
  const group = new Group();
  const glyphs = createGlyphs(glyphsOf(session), atlas, texture, session.cell);
  if (layer !== undefined) glyphs.renderOrder = layer * 2 + 1;
  group.add(glyphs);

  const slabs = session.panes.map((pane) => {
    const slab = createSlab((pane.cols + 2) * session.cell.w, (pane.rows + 0.8) * session.cell.h);
    const [x, y] = paneCenter(session, pane);
    slab.position.set(x, y, pane.z - 0.1);
    if (layer !== undefined) {
      slab.renderOrder = layer * 2;
      slab.material.depthWrite = false;
    }
    group.add(slab);
    return { pane, slab };
  });

  function show(opacity: number, flash = 0) {
    group.visible = opacity > 0.003;
    if (!group.visible) return;
    glyphs.material.uniforms.uOpacity.value = opacity;
    glyphs.material.uniforms.uClock.value = 1e6;
    for (const { pane, slab } of slabs) {
      const status = pane.surface === "status";
      const edge = pane.active ? colours.saved : mix(colours.edge, colours.saved, flash);
      const fill = status ? colours.status : mix(colours.panel, colours.saved, flash * 0.12);
      paintSlab(slab, fill, edge, opacity * (status ? 0.95 : 0.85), opacity * (0.9 + flash));
    }
  }

  return { group, glyphs, slabs, show };
}

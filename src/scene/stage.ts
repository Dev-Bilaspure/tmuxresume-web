import {
  AdditiveBlending,
  CanvasTexture,
  Group,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  NoColorSpace,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  WebGLRenderer,
} from "three";
import { atlasLayout, drawAtlas } from "./atlas";
import { createGlyphs } from "./glyphs";
import { palette, rgb } from "./palette";
import { command, commandLength, shop } from "./shop";
import { createSlab, paintSlab } from "./slabs";
import { glyphsOf, paneCenter, ranks } from "./text";
import { cameraAt, clamp01, commandPoint, paneRebuild, ramp, smooth, story } from "./timeline";

const fontSize = 64;
const atlasCell = { w: 40, h: 84 };

type Frame = { scroll: number; aspect: number };

export function mountStage(canvas: HTMLCanvasElement, root: HTMLElement, onReady: () => void): () => void {
  let stopped = false;
  let stop = () => {};
  build(canvas, root, onReady).then((dispose) => {
    if (stopped) dispose();
    else stop = dispose;
  });
  return () => {
    stopped = true;
    stop();
  };
}

function scrollProgress(root: HTMLElement): number {
  const { top, height } = root.getBoundingClientRect();
  return clamp01(-top / Math.max(1, height - window.innerHeight));
}

const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) =>
  a.map((v, i) => v + (b[i] - v) * t) as [number, number, number];

async function build(canvas: HTMLCanvasElement, root: HTMLElement, onReady: () => void) {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-neon").trim() || "monospace";
  const font = `400 ${fontSize}px ${family}`;
  await document.fonts.load(font, "tmuxresume");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(palette.night);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 2000);
  const world = new Group();
  scene.add(world);

  const sessionGlyphs = glyphsOf(shop);
  const commandGlyphs = glyphsOf(command);
  const atlas = atlasLayout([...sessionGlyphs, ...commandGlyphs].map((g) => g.char), atlasCell);
  const texture = new CanvasTexture(drawAtlas(atlas, font));
  texture.colorSpace = NoColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const glyphs = createGlyphs(sessionGlyphs, atlas, texture, shop.cell);
  world.add(glyphs);

  const total = ranks(shop);
  const slabs = shop.panes.map((pane) => {
    const slab = createSlab((pane.cols + 2) * shop.cell.w, (pane.rows + 0.8) * shop.cell.h);
    const [x, y] = paneCenter(shop, pane);
    slab.position.set(x, y, pane.z - 0.1);
    world.add(slab);
    return { pane, slab };
  });

  const typed = createGlyphs(commandGlyphs, atlas, texture, command.cell);
  typed.position.set(...commandPoint);
  typed.scale.setScalar(1.4);
  typed.renderOrder = 2;
  scene.add(typed);

  const ring = new Mesh(
    new RingGeometry(0.97, 1, 128),
    new MeshBasicMaterial({ color: palette.saved, transparent: true, blending: AdditiveBlending, depthWrite: false }),
  );
  ring.position.set(...commandPoint);
  ring.renderOrder = 3;
  scene.add(ring);

  const colours = {
    panel: rgb(palette.panel),
    edge: rgb(palette.edge),
    saved: rgb(palette.saved),
    status: mixRgb(rgb(palette.status), rgb(palette.night), 0.3),
    dark: mixRgb(rgb(palette.off), rgb(palette.night), 0.7),
  };

  function paint({ scroll, aspect }: Frame, elapsed: number) {
    const s = story(scroll);
    const u = glyphs.material.uniforms;
    u.uShatter.value = s.shatter;
    u.uRebuild.value = s.rebuild;
    u.uPower.value = s.power;
    u.uTime.value = reduced ? 0 : elapsed;
    u.uClock.value = s.rebuild > 0 ? 1e6 : elapsed;

    const t = typed.material.uniforms;
    t.uOpacity.value = s.command;
    t.uClock.value = 2 + s.typed * (commandLength - 2);
    t.uTime.value = elapsed;
    typed.visible = s.command > 0;

    ring.visible = s.pulse > 0 && s.pulse < 1;
    ring.scale.setScalar(1.5 + smooth(s.pulse) * 160);
    ring.material.opacity = (1 - s.pulse) * 0.8;

    const fade = 1 - smooth(ramp(s.shatter, 0.05, 0.55));
    for (const { pane, slab } of slabs) {
      const formed = paneRebuild(pane.rank, total, s.rebuild);
      const presence = Math.max(fade, formed) * (pane.alpha ?? 1);
      const lit = Math.max(s.power, formed);
      const status = pane.surface === "status";
      const fill = status ? mixRgb(colours.dark, colours.status, lit) : colours.panel;
      const edge = pane.active ? mixRgb(colours.edge, colours.saved, lit) : colours.edge;
      paintSlab(slab, fill, edge, presence * (status ? 1 : 0.4 + 0.5 * lit), presence * (0.5 + 0.5 * lit));
    }

    const intro = reduced ? 1 : clamp01(elapsed / 3.2);
    const pose = cameraAt(scroll, intro, aspect);
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);
  }

  let width = 0;
  let height = 0;
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (box.width === width && box.height === height) return;
    width = box.width;
    height = box.height;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
  }

  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  const finePointer = matchMedia("(pointer: fine)").matches && !reduced;
  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });

  const begin = performance.now();
  let last = begin;
  let shown = scrollProgress(root);
  let frame = 0;
  let onScreen = true;
  let ready = false;

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    resize();
    const target = scrollProgress(root);
    shown += (target - shown) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
    lean.x += (pointer.x - lean.x) * (1 - Math.exp(-dt * 3));
    lean.y += (pointer.y - lean.y) * (1 - Math.exp(-dt * 3));
    world.rotation.set(lean.y * 0.035, lean.x * 0.06, 0);
    paint({ scroll: shown, aspect: camera.aspect }, (now - begin) / 1000);
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
    schedule();
  }

  function schedule() {
    if (!frame && onScreen && document.visibilityState === "visible") frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  });
  observer.observe(root);
  document.addEventListener("visibilitychange", schedule);
  schedule();

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener("visibilitychange", schedule);
    window.removeEventListener("pointermove", onPointer);
    scene.traverse((object) => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
    texture.dispose();
    renderer.dispose();
  };
}

import {
  AdditiveBlending,
  type BufferGeometry,
  CanvasTexture,
  Group,
  HalfFloatType,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  NoColorSpace,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { CopyShader } from "three/addons/shaders/CopyShader.js";
import { journeyProgress } from "@/lib/journey";
import { atlasLayout, drawAtlas } from "./atlas";
import { createBackdrop, createDust } from "./atmosphere";
import { createGlyphs } from "./glyphs";
import { palette, rgb } from "./palette";
import { constellation } from "./sessions";
import { command, commandLength, history, label, nameTag, shop } from "./shop";
import { createSlab, paintSlab } from "./slabs";
import { glyphsOf, paneCenter, ranks } from "./text";
import {
  cameraAt,
  clamp01,
  commandPoint,
  fitFor,
  layerSpacing,
  paneRebuild,
  ramp,
  smooth,
  stillFor,
  story,
  viewDistance,
} from "./timeline";
import { createView } from "./view";

const fontSize = 64;
const atlasCell = { w: 40, h: 84 };
const floorY = -(shop.rows * shop.cell.h) / 2 - 4;

export function mountStage(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  chapters: HTMLElement[],
  onReady: () => void,
  onSlow: () => void,
): () => void {
  let stopped = false;
  let stop = () => {};
  build(canvas, root, chapters, onReady, onSlow).then((dispose) => {
    if (stopped) dispose();
    else stop = dispose;
  });
  return () => {
    stopped = true;
    stop();
  };
}

const mixRgb = (a: [number, number, number], b: [number, number, number], t: number) =>
  a.map((v, i) => v + (b[i] - v) * t) as [number, number, number];

function flicker(time: number): number {
  return 0.55 + 0.45 * Math.sign(Math.sin(time * 37) + Math.sin(time * 91) * 0.6);
}

function mirrored<T extends Mesh<BufferGeometry, ShaderMaterial>>(mesh: T): T {
  const copy = mesh.clone();
  copy.material = mesh.material.clone();
  copy.material.uniforms.uMirror.value = 1;
  copy.material.uniforms.uFloor.value = floorY;
  return copy;
}

function syncUniforms(from: ShaderMaterial, to: ShaderMaterial) {
  for (const [name, uniform] of Object.entries(from.uniforms)) {
    if (name === "uMirror" || name === "uFloor") continue;
    const target = to.uniforms[name];
    if (typeof uniform.value === "number") target.value = uniform.value;
    else if (uniform.value?.copy) target.value.copy(uniform.value);
  }
}

async function build(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  chapters: HTMLElement[],
  onReady: () => void,
  onSlow: () => void,
) {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-neon").trim() || "monospace";
  const font = `400 ${fontSize}px ${family}`;
  await document.fonts.load(font, "tmuxresume");

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 48rem)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 2400);
  const world = new Group();
  const reflection = new Group();
  reflection.scale.y = -1;
  reflection.position.y = 2 * floorY;
  world.add(reflection);
  scene.add(world);

  const backdrop = createBackdrop();
  scene.add(backdrop);
  const dust = createDust(small ? 700 : 1600);
  scene.add(dust);

  const sessionGlyphs = glyphsOf(shop);
  const commandGlyphs = glyphsOf(command);
  const labels = [...history.map((h) => label(h.label)), label("now")];
  const others = [...constellation.map((c) => c.session), ...history.map((h) => h.session), ...labels, nameTag];
  const atlas = atlasLayout(
    [...sessionGlyphs, ...commandGlyphs, ...others.flatMap(glyphsOf)].map((g) => g.char),
    atlasCell,
  );
  const texture = new CanvasTexture(drawAtlas(atlas, font));
  texture.colorSpace = NoColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const glyphs = createGlyphs(sessionGlyphs, atlas, texture, shop.cell);
  const name = createGlyphs(glyphsOf(nameTag), atlas, texture, shop.cell);
  const nameScale = 1.8;
  name.scale.setScalar(nameScale);
  name.position.set(
    (-shop.cols / 2) * shop.cell.w + (nameTag.cols / 2) * nameScale,
    (shop.rows * shop.cell.h) / 2 + 6,
    2,
  );
  world.add(name);
  const glyphReflection = mirrored(glyphs);
  world.add(glyphs);
  reflection.add(glyphReflection);

  const total = ranks(shop);
  const slabs = shop.panes.map((pane) => {
    const slab = createSlab((pane.cols + 2) * shop.cell.w, (pane.rows + 0.8) * shop.cell.h);
    const [x, y] = paneCenter(shop, pane);
    slab.position.set(x, y, pane.z - 0.1);
    const copy = mirrored(slab);
    world.add(slab);
    reflection.add(copy);
    return { pane, slab, copy };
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

  const sessions = constellation.map(({ session, position }) => {
    const view = createView(session, atlas, texture);
    view.group.position.set(...position);
    view.group.rotation.y = Math.atan2(-position[0], 600 - position[2]) * 0.6;
    scene.add(view.group);
    return { view, distance: Math.hypot(position[0], position[2]) };
  });

  const layers = history.map(({ session }, i) => {
    const view = createView(session, atlas, texture, history.length - i);
    const z = -layerSpacing * (i + 1);
    view.group.position.set(0, 0, z);
    const tag = createGlyphs(glyphsOf(labels[i]), atlas, texture, shop.cell);
    tag.position.set(0, (shop.rows * shop.cell.h) / 2 + 7, 0);
    tag.scale.setScalar(1.6);
    tag.renderOrder = (history.length - i) * 2 + 1;
    view.group.add(tag);
    scene.add(view.group);
    return { view, tag, z };
  });

  const now = createGlyphs(glyphsOf(labels[history.length]), atlas, texture, shop.cell);
  now.position.set(0, (shop.rows * shop.cell.h) / 2 + 7, 0);
  now.scale.setScalar(1.6);
  scene.add(now);

  const wave = new Mesh(
    new RingGeometry(0.985, 1, 192),
    new MeshBasicMaterial({ color: palette.saved, transparent: true, blending: AdditiveBlending, depthWrite: false }),
  );
  wave.rotation.x = -Math.PI / 2;
  wave.position.y = floorY;
  scene.add(wave);

  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: small ? 0 : 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.7, 0.55, 0.62);
  composer.addPass(bloom);
  composer.addPass(new ShaderPass(CopyShader));

  const colours = {
    panel: rgb(palette.panel),
    edge: rgb(palette.edge),
    saved: rgb(palette.saved),
    status: rgb(palette.raised),
    dark: mixRgb(rgb(palette.off), rgb(palette.night), 0.75),
  };

  function paint(journey: number, aspect: number, elapsed: number) {
    const s = story(Math.min(1, journey));
    const wide = clamp01(journey - 1);
    const rewind = clamp01(journey - 2);
    const cut = 1 - s.power;
    const power = reduced || cut <= 0.02 || cut >= 0.98 ? s.power : s.power * flicker(elapsed);

    const u = glyphs.material.uniforms;
    u.uShatter.value = s.shatter;
    u.uRebuild.value = s.rebuild;
    u.uPower.value = power;
    u.uTime.value = reduced ? 0 : elapsed;
    u.uClock.value = s.rebuild > 0 ? 1e6 : elapsed;
    syncUniforms(glyphs.material, glyphReflection.material);
    syncUniforms(glyphs.material, name.material);

    const t = typed.material.uniforms;
    t.uOpacity.value = s.command;
    t.uClock.value = 2 + s.typed * (commandLength - 2);
    t.uTime.value = elapsed;
    typed.visible = s.command > 0;

    ring.visible = !reduced && s.pulse > 0 && s.pulse < 1;
    ring.scale.setScalar(1.5 + smooth(s.pulse) * 160);
    ring.material.opacity = (1 - s.pulse) * 0.8;

    const fade = 1 - smooth(ramp(s.shatter, 0.05, 0.55));
    for (const { pane, slab, copy } of slabs) {
      const formed = paneRebuild(pane.rank, total, s.rebuild);
      const presence = Math.max(fade, formed) * (pane.alpha ?? 1);
      const lit = Math.max(power, formed);
      const status = pane.surface === "status";
      const fill = status ? mixRgb(colours.dark, colours.status, lit) : colours.panel;
      const edge = pane.active ? mixRgb(colours.edge, colours.saved, lit) : colours.edge;
      paintSlab(slab, fill, edge, presence * (status ? 0.95 : 0.4 + 0.45 * lit), presence * (0.5 + 0.5 * lit));
      slab.material.uniforms.uSweep.value = s.sweep;
      syncUniforms(slab.material, copy.material);
      copy.visible = slab.visible;
    }

    const room = Math.max(power, s.rebuild);
    backdrop.material.uniforms.uPower.value = room;
    backdrop.material.uniforms.uAspect.value = aspect;
    dust.material.uniforms.uTime.value = reduced ? 0 : elapsed;
    dust.material.uniforms.uPower.value = room;
    bloom.strength = 0.35 + 0.4 * room;

    const intro = reduced ? 1 : clamp01(elapsed / 3.2);
    const pose = cameraAt(journey, intro, aspect);
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);

    const beat = reduced ? 0.5 : (elapsed % 2) / 2;
    const leaving = 1 - ramp(rewind, 0, 0.12);
    const waveOn = ramp(wide, 0.25, 0.4) * leaving;
    wave.visible = waveOn > 0;
    wave.scale.setScalar(20 + beat * 900);
    wave.material.opacity = (1 - beat) * 0.55 * waveOn;

    sessions.forEach(({ view, distance }, i) => {
      const on = smooth(ramp(wide, 0.06 + i * 0.07, 0.2 + i * 0.07)) * leaving;
      const front = 20 + beat * 900;
      const flash = waveOn * (1 - beat) * Math.exp(-(((distance - front) / 70) ** 2));
      view.show(on, flash);
    });

    const reach = viewDistance * fitFor(aspect);
    const nearFade = (z: number) => smooth(ramp(camera.position.distanceTo(new Vector3(0, 0, z)), reach - 40, reach - 3));
    const reveal = smooth(ramp(rewind, 0.04, 0.16));
    world.visible = rewind === 0 || nearFade(0) > 0.01;
    if (rewind > 0) {
      const fade = nearFade(0);
      glyphs.material.uniforms.uOpacity.value = fade;
      glyphReflection.material.uniforms.uOpacity.value = fade;
      for (const { slab, copy } of slabs) {
        slab.material.depthWrite = fade > 0.98;
        slab.material.uniforms.uFillAlpha.value *= fade;
        slab.material.uniforms.uEdgeAlpha.value *= fade;
        copy.visible = false;
      }
    } else {
      for (const { slab } of slabs) slab.material.depthWrite = true;
      glyphs.material.uniforms.uOpacity.value = 1;
      glyphReflection.material.uniforms.uOpacity.value = 1;
    }
    name.material.uniforms.uOpacity.value = 1 - reveal;
    now.material.uniforms.uOpacity.value = reveal * nearFade(0);
    now.visible = now.material.uniforms.uOpacity.value > 0.003;
    for (const { view, tag, z } of layers) {
      const on = reveal * nearFade(z);
      view.show(on * 0.9);
      tag.material.uniforms.uOpacity.value = on;
    }
  }

  let width = 0;
  let height = 0;
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (box.width === width && box.height === height) return;
    width = box.width;
    height = box.height;
    renderer.setSize(width, height, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(width, height);
    bloom.resolution.set(width / 2, height / 2);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    dust.material.uniforms.uScale.value = (height * renderer.getPixelRatio()) / (2 * Math.tan((15 * Math.PI) / 180));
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
  let shown = reduced ? stillFor(journeyProgress(chapters)) : journeyProgress(chapters);
  let fading = 0;
  if (reduced) canvas.style.transition = "opacity 0.25s ease";

  function step() {
    const still = stillFor(journeyProgress(chapters));
    if (still === shown || fading) return;
    canvas.style.opacity = "0";
    fading = window.setTimeout(() => {
      shown = still;
      fading = 0;
      canvas.style.opacity = "";
    }, 260);
  }
  let frame = 0;
  let onScreen = true;
  let ready = false;

  function tick(now: number) {
    frame = 0;
    const interval = now - last;
    const dt = Math.min(0.05, interval / 1000);
    last = now;
    resize();
    if (reduced) step();
    else shown += (journeyProgress(chapters) - shown) * (1 - Math.exp(-dt * 7));
    lean.x += (pointer.x - lean.x) * (1 - Math.exp(-dt * 3));
    lean.y += (pointer.y - lean.y) * (1 - Math.exp(-dt * 3));
    world.rotation.set(lean.y * 0.035, lean.x * 0.06, 0);
    paint(shown, camera.aspect, (now - begin) / 1000);
    composer.render();
    if (!ready) {
      ready = true;
      onReady();
    }
    if (tooSlow(interval)) {
      gaveUp = true;
      onSlow();
      return;
    }
    schedule();
  }

  let measured = 0;
  let slow = 0;
  let gaveUp = false;
  function tooSlow(interval: number) {
    if (measured >= 36) return false;
    measured++;
    if (measured > 6 && interval > 50) slow++;
    return measured === 36 && slow > 15;
  }

  function schedule() {
    if (!frame && !gaveUp && onScreen && document.visibilityState === "visible") frame = requestAnimationFrame(tick);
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
    window.clearTimeout(fading);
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
    target.dispose();
    composer.dispose();
    renderer.dispose();
  };
}

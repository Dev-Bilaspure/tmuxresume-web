import {
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  DoubleSide,
  PlaneGeometry,
  ShaderMaterial,
  type Texture,
} from "three";
import type { Atlas } from "./atlas";
import { rgb } from "./palette";
import { seeded } from "./random";
import type { Glyph } from "./text";

const phases = { always: 0, before: 1, after: 2 } as const;

const vertexShader = /* glsl */ `
  uniform float uShatter;
  uniform float uRebuild;
  uniform float uPower;
  uniform float uTime;
  uniform float uClock;
  uniform float uOpacity;
  uniform float uMirror;
  uniform float uFloor;

  attribute vec3 aHome;
  attribute vec4 aRect;
  attribute vec4 aColor;
  attribute vec4 aSeed;
  attribute vec4 aMeta;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;

  mat2 turn(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  float ease(float t) {
    return t * t * (3.0 - 2.0 * t);
  }

  void main() {
    float lift = smoothstep(aSeed.w * 0.55, aSeed.w * 0.55 + 0.45, uShatter);
    float start = aMeta.x * 0.7;
    float back = smoothstep(start, start + 0.3, uRebuild);

    vec3 dir = normalize(aSeed.xyz * 2.0 - 1.0 + vec3(0.0, 0.0, 0.45));
    float radius = mix(18.0, 165.0, aSeed.y * aSeed.y);
    vec3 cloud = aHome * 0.35 + dir * radius * vec3(1.0, 0.6, 1.0);
    cloud.xz = turn(uTime * (0.015 + 0.05 * (1.0 - aSeed.y))) * cloud.xz;
    cloud.y += sin(uTime * 0.4 + aSeed.x * 6.283) * 1.5;

    vec3 pos = mix(aHome + vec3(0.0, 0.0, 6.0 * sin(lift * 3.1416)), cloud, ease(lift));
    if (back > 0.0) {
      vec3 bend = mix(cloud, aHome, 0.5) + (aSeed.zxy - 0.5) * vec3(70.0, 50.0, 40.0);
      float t = ease(back);
      pos = mix(mix(cloud, bend, t), mix(bend, aHome, t), t);
    }

    float loose = lift * (1.0 - back);
    vec3 corner = position;
    corner.xy = turn(loose * (aSeed.x - 0.5) * 14.0) * corner.xy;
    corner.xz = turn(loose * (aSeed.z - 0.5) * 9.0) * corner.xz;

    float restored = smoothstep(0.0, 0.12, uRebuild);
    float show = aMeta.y < 0.5 ? 1.0 : aMeta.y < 1.5 ? 1.0 - restored : restored;
    show *= step(aMeta.z, uClock);
    if (aMeta.w > 0.5) show *= (1.0 - loose) * step(0.45, fract(uTime * 0.9));

    float lit = max(uPower, back);
    vec3 dark = vec3(0.22, 0.25, 0.29);
    vColor = mix(mix(dark, aColor.rgb, lit), mix(dark, aColor.rgb, 0.45), loose);
    vAlpha = show * aColor.a * uOpacity * mix(1.0, 0.7, loose);
    vUv = mix(aRect.xy, aRect.zw, uv);

    vec4 world = modelMatrix * vec4(pos + corner, 1.0);
    if (uMirror > 0.5) vAlpha *= (1.0 - smoothstep(0.0, 28.0, uFloor - world.y)) * 0.2;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uAtlas;
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float a = texture2D(uAtlas, vUv).r * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

export type GlyphMesh = Mesh<InstancedBufferGeometry, ShaderMaterial>;

export function createGlyphs(glyphs: Glyph[], atlas: Atlas, texture: Texture, cell: { w: number; h: number }): GlyphMesh {
  const plane = new PlaneGeometry(cell.w, cell.h);
  const geometry = new InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute("position", plane.getAttribute("position"));
  geometry.setAttribute("uv", plane.getAttribute("uv"));
  geometry.instanceCount = glyphs.length;

  const n = glyphs.length;
  const home = new Float32Array(n * 3);
  const rect = new Float32Array(n * 4);
  const color = new Float32Array(n * 4);
  const seed = new Float32Array(n * 4);
  const meta = new Float32Array(n * 4);
  const random = seeded(1337);

  glyphs.forEach((g, i) => {
    home.set([g.x, g.y, g.z], i * 3);
    rect.set(atlas.rects[g.char], i * 4);
    color.set([...rgb(g.color), g.alpha], i * 4);
    seed.set([random(), random(), random(), random()], i * 4);
    meta.set([g.order, phases[g.when], g.appear, g.blink ? 1 : 0], i * 4);
  });

  geometry.setAttribute("aHome", new InstancedBufferAttribute(home, 3));
  geometry.setAttribute("aRect", new InstancedBufferAttribute(rect, 4));
  geometry.setAttribute("aColor", new InstancedBufferAttribute(color, 4));
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(seed, 4));
  geometry.setAttribute("aMeta", new InstancedBufferAttribute(meta, 4));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: {
      uAtlas: { value: texture },
      uShatter: { value: 0 },
      uRebuild: { value: 0 },
      uPower: { value: 1 },
      uTime: { value: 0 },
      uClock: { value: 0 },
      uOpacity: { value: 1 },
      uMirror: { value: 0 },
      uFloor: { value: 0 },
    },
  });

  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  return mesh;
}

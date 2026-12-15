import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, Points, ShaderMaterial } from "three";
import { seeded } from "./random";

const backdropVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const backdropFragment = /* glsl */ `
  uniform float uPower;
  uniform float uAspect;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 p = (vUv - vec2(0.55, 0.62)) * vec2(uAspect, 1.0);
    float glow = exp(-dot(p, p) * 1.6);
    float floorGlow = exp(-pow((vUv.y - 0.2) * 5.0, 2.0)) * 0.35;
    vec3 night = vec3(0.039, 0.055, 0.075);
    vec3 haze = vec3(0.09, 0.15, 0.2);
    vec3 green = vec3(0.07, 0.16, 0.11);
    vec3 color = night + (haze * glow + green * floorGlow * glow) * uPower;
    color *= 1.0 - 0.35 * length(vUv - 0.5);
    color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function createBackdrop() {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const material = new ShaderMaterial({
    vertexShader: backdropVertex,
    fragmentShader: backdropFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: { uPower: { value: 1 }, uAspect: { value: 1 } },
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

const dustVertex = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  attribute float aSize;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.07 + position.x * 0.01) * 6.0;
    p.x += cos(uTime * 0.05 + position.z * 0.01) * 6.0;
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * uScale / -view.z;
    vAlpha = smoothstep(900.0, 250.0, -view.z) * smoothstep(8.0, 40.0, -view.z);
    gl_Position = projectionMatrix * view;
  }
`;

const dustFragment = /* glsl */ `
  uniform float uPower;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha * (0.25 + 0.35 * uPower);
    gl_FragColor = vec4(vec3(0.55, 0.72, 0.85) * a, a);
  }
`;

export function createDust(count: number) {
  const random = seeded(99);
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions.set([(random() - 0.5) * 900, (random() - 0.4) * 500, (random() - 0.65) * 900], i * 3);
    sizes[i] = 0.6 + random() * random() * 3;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new BufferAttribute(sizes, 1));
  const material = new ShaderMaterial({
    vertexShader: dustVertex,
    fragmentShader: dustFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScale: { value: 300 }, uPower: { value: 1 } },
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return points;
}

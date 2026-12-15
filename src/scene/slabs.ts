import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uFill;
  uniform vec3 uEdge;
  uniform vec2 uSize;
  uniform float uFillAlpha;
  uniform float uEdgeAlpha;
  varying vec2 vUv;

  void main() {
    vec2 toEdge = min(vUv, 1.0 - vUv) * uSize;
    float d = min(toEdge.x, toEdge.y);
    float line = 1.0 - smoothstep(0.0, 0.3, d);
    float glow = (1.0 - smoothstep(0.0, 6.0, d)) * 0.35;
    vec3 fill = uFill * (1.0 + 0.25 * vUv.y) + uEdge * glow * 0.12;
    float alpha = mix(uFillAlpha, uEdgeAlpha, line);
    gl_FragColor = vec4(mix(fill, uEdge, line), alpha);
  }
`;

export type Slab = Mesh<PlaneGeometry, ShaderMaterial>;

export function createSlab(width: number, height: number): Slab {
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    uniforms: {
      uFill: { value: new Vector3() },
      uEdge: { value: new Vector3() },
      uSize: { value: new Vector2(width, height) },
      uFillAlpha: { value: 1 },
      uEdgeAlpha: { value: 1 },
    },
  });
  return new Mesh(new PlaneGeometry(width, height), material);
}

export function paintSlab(
  slab: Slab,
  fill: [number, number, number],
  edge: [number, number, number],
  fillAlpha: number,
  edgeAlpha: number,
) {
  const u = slab.material.uniforms;
  u.uFill.value.set(...fill);
  u.uEdge.value.set(...edge);
  u.uFillAlpha.value = fillAlpha;
  u.uEdgeAlpha.value = edgeAlpha;
  slab.visible = fillAlpha > 0.003 || edgeAlpha > 0.003;
}

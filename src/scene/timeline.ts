import { history } from "./shop";

export type Vec3 = [number, number, number];
export type Pose = { position: Vec3; target: Vec3 };

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ramp = (x: number, from: number, to: number) => clamp01((x - from) / (to - from));
export const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export type Story = {
  power: number;
  shatter: number;
  typed: number;
  command: number;
  pulse: number;
  rebuild: number;
  sweep: number;
};

export function story(p: number): Story {
  return {
    power: 1 - ramp(p, 0.2, 0.28),
    shatter: ramp(p, 0.23, 0.5),
    typed: ramp(p, 0.49, 0.56),
    command: ramp(p, 0.47, 0.5) * (1 - ramp(p, 0.68, 0.75)),
    pulse: ramp(p, 0.63, 0.73),
    rebuild: ramp(p, 0.65, 0.9),
    sweep: ramp(p, 0.88, 0.98),
  };
}

export function rebuildStart(order: number): number {
  return order * 0.7;
}

export function paneRebuild(rank: number, ranks: number, rebuild: number): number {
  const start = rebuildStart(rank / ranks);
  return smooth(ramp(rebuild, start, start + 0.3));
}

export const commandPoint: Vec3 = [0, 0, 30];
export const layerSpacing = 110;

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return { position: mix3(a.position, b.position, t), target: mix3(a.target, b.target, t) };
}

function commandDistance(aspect: number): number {
  const halfWidth = 19;
  return Math.max(52, halfWidth / (Math.tan((15 * Math.PI) / 180) * aspect));
}

export function fitFor(aspect: number): number {
  return Math.max(1, 1.5 / aspect) ** 0.75;
}

export const viewDistance = 280;

function keyframes(aspect: number, intro: number): [number, Pose][] {
  const wide = aspect > 1.1;
  const fit = fitFor(aspect);
  const away = ({ position, target }: Pose): Pose => ({ target, position: mix3(target, position, fit) });

  const closeUp: Pose = { position: [-26, 22, 52], target: [-34, 18, 0] };
  const establishing = away(
    wide
      ? { position: [-20, 22, 330], target: [-64, -6, -10] }
      : { position: [18, 10, 190], target: [0, -20, -10] },
  );
  const settled = away({ position: [34, 12, 232], target: [0, -6, -6] });

  const front = (z: number): Pose => away({ position: [0, 2, z + viewDistance], target: [0, -16, z] });

  return [
    [0, lerpPose(closeUp, establishing, smooth(intro))],
    [0.08, establishing],
    [0.2, settled],
    [0.5, away({ position: [4, 6, 118], target: [0, 0, 0] })],
    [0.56, { position: [commandPoint[0], 2, commandPoint[2] + commandDistance(aspect)], target: commandPoint }],
    [0.64, { position: [commandPoint[0], 2, commandPoint[2] + commandDistance(aspect) + 10], target: commandPoint }],
    [0.9, away({ position: [16, 4, 262], target: [0, -18, -6] })],
    [1, away({ position: [8, 2, 256], target: [0, -18, -6] })],
    [1.3, away({ position: [40, 110, 600], target: [0, -60, -210] })],
    [1.72, away({ position: [-320, 60, 500], target: [0, -60, -240] })],
    [2, away({ position: [-300, 40, 280], target: [0, 0, -180] })],
    [2.15, away({ position: [340, 90, 300], target: [0, -10, -220] })],
    [2.32, front(0)],
    ...history.map((_, i): [number, Pose] => [2.47 + i * 0.15, front(-layerSpacing * (i + 1))]),
    [3, away({ position: [0, 12, viewDistance + 30 - layerSpacing * history.length], target: [0, -16, -layerSpacing * history.length] })],
  ];
}

const stills: [from: number, frame: number][] = [
  [0, 0],
  [0.22, 0.44],
  [0.46, 0.6],
  [0.72, 0.96],
  [1.12, 1.45],
  [1.65, 1.85],
  [2.04, 2.2],
  [2.45, 2.62],
  [2.8, 2.95],
];

export function stillFor(journey: number): number {
  return stills.reduce((still, [from, frame]) => (from <= journey ? frame : still), 0);
}

export function cameraAt(p: number, intro: number, aspect: number): Pose {
  const frames = keyframes(aspect, intro);
  const next = frames.findIndex(([at]) => at >= p);
  if (next === 0) return frames[0][1];
  if (next === -1) return frames[frames.length - 1][1];
  const [from, a] = frames[next - 1];
  const [to, b] = frames[next];
  return lerpPose(a, b, smooth(ramp(p, from, to)));
}

import { clamp01, lerp, smooth } from './motion';
import { rand } from './rng';

// ---- lattice (front layer z = 0.75 holds everything the story points at) ----
export const SP = 0.5, ZF = 0.75;
export const EU: [number, number, number] = [0, 0, ZF];
export const VACANCY: [number, number, number] = [1.0, -0.5, ZF];
export const MISPLACED_HOME: [number, number, number] = [-1.0, 0.5, ZF];
export const MISPLACED: [number, number, number] = [-1.0 + 0.18, 0.5 + 0.2, ZF + 0.1];
export const isSpecial = (x: number, y: number, z: number) => Math.abs(z - ZF) < 1e-6 && ((x === 0 && y === 0) || (x === VACANCY[0] && y === VACANCY[1]) || (x === MISPLACED_HOME[0] && y === MISPLACED_HOME[1]));

// ---- photons that keep arriving (the lamp is on) ----
export const PHOTONS = 6, PHOTON_PERIOD = 1.8, FLIGHT = 0.9, PHOTON_START = -0.3;
const target = (j: number, k: number): [number, number, number] => [(Math.floor(rand(`pt${j}-${k}-x`) * 5) - 2) * SP, (Math.floor(rand(`pt${j}-${k}-y`) * 5) - 2) * SP, ZF + 0.15];
export const photonAt = (j: number, t: number) => {
  const t0 = PHOTON_START + j * (PHOTON_PERIOD / PHOTONS);
  if (t < t0) return null;
  const k = Math.floor((t - t0) / PHOTON_PERIOD), age = t - (t0 + k * PHOTON_PERIOD);
  if (age > FLIGHT) return null;
  const tg = target(j, k), u = age / FLIGHT, src = [-6, tg[1] + 1.8, 3.2];
  return { pos: [lerp(src[0], tg[0], u), lerp(src[1], tg[1], u), lerp(src[2], tg[2], u)] as [number, number, number], target: tg, u };
};
export const photonHits = (from: number, to: number) => {
  const out: number[] = [];
  for (let j = 0; j < PHOTONS; j++) { const t0 = PHOTON_START + j * (PHOTON_PERIOD / PHOTONS); for (let k = 0; ; k++) { const h = t0 + k * PHOTON_PERIOD + FLIGHT; if (h > to) break; if (h >= from) out.push(h); } }
  return out.sort((a, b) => a - b);
};

// ---- three electrons around the europium atom (scene marks: m2 = line 5, m3 = line 6) ----
export const R_LOW = 0.35, R_HIGH = 0.9, OMEGA = 5;
export const electronPlan = (m2: number, m3: number) => [
  { id: 0, jumpAt: m2 + 0.8, leaveAt: m3 + 1.0, trapAt: m3 + 2.0, goal: VACANCY },
  { id: 1, jumpAt: m2 + 1.6, leaveAt: m3 + 1.6, trapAt: m3 + 2.6, goal: MISPLACED },
  { id: 2, jumpAt: Infinity, leaveAt: Infinity, trapAt: Infinity, goal: EU },   // "some" electrons: this one never jumps
];
export const electronPos = (id: number, t: number, m2: number, m3: number) => {
  const e = electronPlan(m2, m3)[id], th = OMEGA * t + id * 2.1;
  const r = lerp(R_LOW, R_HIGH, smooth((t - e.jumpAt) / 0.5));
  const orbit: [number, number, number] = [EU[0] + r * Math.cos(th), EU[1] + r * Math.sin(th), EU[2]];
  const stage = t >= e.trapAt ? 'trapped' : t >= e.leaveAt ? 'travel' : t >= e.jumpAt ? 'high' : 'low';
  if (stage === 'travel') {
    const u = smooth((t - e.leaveAt) / (e.trapAt - e.leaveAt)), th0 = OMEGA * e.leaveAt + id * 2.1;
    const from: [number, number, number] = [EU[0] + R_HIGH * Math.cos(th0), EU[1] + R_HIGH * Math.sin(th0), EU[2]];
    return { pos: [lerp(from[0], e.goal[0], u), lerp(from[1], e.goal[1], u), lerp(from[2], e.goal[2], u) + 0.35 * Math.sin(Math.PI * u)] as [number, number, number], stage };
  }
  if (stage === 'trapped') return { pos: [e.goal[0] + 0.05 * Math.sin(t * 9 + id), e.goal[1] + 0.05 * Math.cos(t * 7 + id), e.goal[2]] as [number, number, number], stage };
  return { pos: orbit, stage };
};

// ---- ring pulses that point at the two flaws (line 7) ----
export const ringTimes = (m4: number) => [m4 + 0.3, m4 + 1.1];
export const ring = (t: number, at: number) => clamp01((t - at) / 0.8);

import { lerp, smooth } from './motion';
import { rand } from './rng';
// Energy ladder: electrons sit on the TRAP shelf, climb (escape) to the HIGHER shelf one by one, then fall to the GROUND shelf and flash.
export const N_E = 20, Y_EXC = 1.5, Y_TRAP = 0, Y_GROUND = -1.5, RISE = 0.7, FALL = 0.5;
export type Ladder = { escapeAt: (i: number) => number; fallAt: (i: number) => number; landAt: (i: number) => number };
// timings fit the two lines: all escapes finish 0.6 s before line 9 starts (m2); the last landing is 0.4 s before the scene ends
export const ladder = (m2: number, len: number): Ladder => {
  const es = Math.min(0.15, (m2 - 1.0) / (N_E - 1)), fs = Math.min(0.22, (len - m2 - 0.1 - FALL - 0.4) / (N_E - 1));
  return { escapeAt: (i) => 0.4 + i * es, fallAt: (i) => m2 + 0.1 + i * fs, landAt: (i) => m2 + 0.1 + i * fs + FALL };
};
export const electronState = (i: number, t: number, L: Ladder) => {
  const x = ((i % 10) - 4.5) * 0.28, z = i < 10 ? -0.25 : 0.25, xg = (rand(`lx${i}`) - 0.5) * 0.5;
  const te = L.escapeAt(i), tf = L.fallAt(i), tl = L.landAt(i);
  if (t >= tl) return { x: xg, y: Y_GROUND, z, phase: 'landed' as const, flash: Math.pow(Math.max(0, 1 - (t - tl) / 0.4), 2) };
  if (t >= tf) { const u = smooth((t - tf) / FALL); return { x: lerp(x, xg, u), y: lerp(Y_EXC, Y_GROUND, u * u), z, phase: 'fall' as const, flash: 0 }; }
  if (t >= te) { const u = smooth((t - te) / RISE); return { x, y: lerp(Y_TRAP, Y_EXC, u) + (u >= 1 ? 0.04 * Math.sin(t * 5 + i) : 0), z, phase: 'rise' as const, flash: 0 }; }
  return { x, y: Y_TRAP, z, phase: 'trap' as const, flash: 0 };
};

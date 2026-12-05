import { rand } from './rng';
// Closed-form sparkling grains. Grain i repeats on its own period; in each cycle it flashes only if
// rand(i, k) < activity(birth time). Lower activity -> fewer flashes (the glow fades because trapped electrons run out).
export type SparkOpts = { seed: string; n: number; period: number; width: number; activity: (t: number) => number };
const cyc = (i: number, o: SparkOpts) => { const P = o.period * (0.7 + 0.6 * rand(`${o.seed}-${i}-p`)); return { P, t0: rand(`${o.seed}-${i}-o`) * P - P * 3 }; };   // already running before t = 0
export const sparkleAt = (i: number, t: number, o: SparkOpts) => {
  const { P, t0 } = cyc(i, o);
  const k = Math.floor((t - t0) / P), tb = t0 + k * P, age = t - tb;
  if (age > o.width || rand(`${o.seed}-${i}-${k}-on`) >= o.activity(tb)) return 0;
  return Math.pow(1 - age / o.width, 2) * Math.min(1, age / 0.02 + 0.2);
};
export const sparkleEvents = (i: number, from: number, to: number, o: SparkOpts) => {
  const { P, t0 } = cyc(i, o), out: number[] = [];
  for (let k = Math.floor((from - t0) / P); t0 + k * P <= to; k++) { const tb = t0 + k * P; if (tb >= from && rand(`${o.seed}-${i}-${k}-on`) < o.activity(tb)) out.push(tb); }
  return out;
};

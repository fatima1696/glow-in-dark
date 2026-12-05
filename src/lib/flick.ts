import { clamp01 } from './motion';
// 0..1 brightness of a quick flash at each time in `times` (sharp attack, squared decay)
export const flicker = (t: number, times: number[], dur = 0.16) => {
  let m = 0;
  for (const ti of times) { const k = (t - ti) / dur; if (k >= 0 && k <= 1) m = Math.max(m, Math.pow(1 - k, 2)); }
  return clamp01(m);
};

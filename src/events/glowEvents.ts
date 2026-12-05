// PURE (no React/Remotion/Three): scenes draw from these numbers and make-cues.ts reads them,
// so every sound comes from the same state as the picture. Every event carries a layer (narrative | phenomenon).
import { E, chirp } from '../lib/events';
import { sparkleEvents, type SparkOpts } from '../lib/sparkle';
import { electronPlan, photonHits, ringTimes } from '../lib/crystal';
import { N_E, ladder } from '../lib/ladder';
import { mark } from '../lib/timing';
import type { Ev, SceneParams } from '../lib/types';
import type { CamKey3D } from '../lib/camera';

export const LAMP_OFF = 1.7;                       // hook: the lamp goes off, the paint keeps glowing
export const HOOK_CAM0: CamKey3D = { t: 0, pos: [0.6, -0.5, 5.2], look: [0, 0, 0], fov: 32 };   // first key of the video; the outro returns to it

export const hookGrains = (): SparkOpts => ({ seed: 'hk', n: 220, period: 2.0, width: 0.3, activity: () => 0.8 });
export const HERO_GRAINS = 14;
export const glowActivity = (m2: number, t: number) => (t < m2 ? 1 : 0.06 + 0.94 / (1 + Math.pow((t - m2) / 1.0, 1.5)));    // trapped electrons run out -> fewer flashes
export const glowGrains = (p: SceneParams): SparkOpts => { const m2 = mark(p.marks, 2, 3.9); return { seed: 'gf', n: 600, period: 2.2, width: 0.3, activity: (t) => glowActivity(m2, t) }; };
export const glowKeys = (p: SceneParams): CamKey3D[] => {
  const m2 = mark(p.marks, 2, 3.9);
  return [{ t: 0, pos: [0, 0, 2.0], look: [0, 0, 0], fov: 30 }, { t: m2, pos: [0, 0, 7.5], look: [0, 0, 0], fov: 30 }, { t: p.length, pos: [0.4, 0.3, 9], look: [0, 0, 0], fov: 30 }];
};
export const SPARK_SIZE = 0.04;                    // world size of one flash; the pull-back makes it ~48 px -> ~11 px
export const euTwinkles = (p: SceneParams) => chirp(0.4, p.length - 0.3, 2.5, 4);
export const formulaTimes = (p: SceneParams) => ({ formula: 0.4, host: p.length * 0.35, eu: p.length * 0.62 });   // sub-sentence timing is a fraction of the line: only sentence times come from the voice

const grainEvents = (o: SparkOpts, from: number, to: number, n: number, gain: number): Ev[] => {
  const out: Ev[] = [];
  for (let i = 0; i < n; i++) for (const t of sparkleEvents(i, from, to, o)) out.push(E(t, 'flash', { gain, i }));
  return out;
};

export const hookEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3.9);
  return [
    E(0.1, 'arrive'), E(0.15, 'lamp', { gain: 0.8 }),
    ...chirp(0.4, LAMP_OFF, 4, 7).map((t, i) => E(t, 'absorb', { gain: 0.5, i })),                    // light soaking into the paint
    E(LAMP_OFF, 'lamp', { gain: 0.6, i: 1 }), E(LAMP_OFF + 0.15, 'burst'),                            // lamp off, glow stays
    ...chirp(LAMP_OFF + 0.3, m2, 2.5, 4).map((t, i) => E(t, 'flash', { gain: 0.4, i })),
    E(m2 - 0.1, 'whip'),
    ...grainEvents(hookGrains(), m2, p.length, HERO_GRAINS, 0.6),                                     // zoomed in: grains flash
    E(p.length - 0.3, 'whip'),
  ];
};

export const formulaEvents = (p: SceneParams): Ev[] => {
  const f = formulaTimes(p);
  return [
    E(0.12, 'arrive'),
    ...euTwinkles(p).map((t, i) => E(t, 'flash', { gain: 0.45, i })),                                 // the europium dots twinkle
    E(f.formula, 'pop'), E(f.host, 'pop', { i: 1 }), E(f.eu, 'pop', { i: 2 }),
    E(p.length - 0.3, 'swap'),
  ];
};

export const crystalEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 2), m3 = mark(p.marks, 3, 6.7), m4 = mark(p.marks, 4, 11);
  const el = electronPlan(m2, m3);
  return [
    E(0.12, 'arrive'),
    ...photonHits(0, p.length).map((t, i) => E(t, 'absorb', { gain: 0.5, i })),                       // photons keep landing
    E(m2 - 0.1, 'whip'),
    E(el[0].jumpAt, 'jump'), E(el[1].jumpAt, 'jump', { i: 1 }),                                       // line 5: two electrons jump up
    E(m3 - 0.1, 'whip'),
    E(el[0].trapAt, 'trap'), E(el[1].trapAt, 'trap', { i: 1 }),                                       // line 6: caught in the flaws
    ...ringTimes(m4).map((t, i) => E(t, 'pop', { i })),                                               // line 7: the flaws are pointed out
    E(p.length - 0.3, 'burst'),
  ];
};

export const energyEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3.1), L = ladder(m2, p.length);
  return [
    E(0.12, 'arrive'),
    ...Array.from({ length: N_E }, (_, i) => E(L.escapeAt(i), 'jump', { gain: 0.6, i })),               // line 8: escape one by one
    E(m2 - 0.1, 'whip'),
    ...Array.from({ length: N_E }, (_, i) => E(L.landAt(i), 'flash', { i })),                       // line 9: each one flashes as it falls back
    E(L.landAt(0) + 0.05, 'burst'),
    E(p.length - 0.3, 'swap'),
  ];
};

export const glowfieldEvents = (p: SceneParams): Ev[] => {
  const m2 = mark(p.marks, 2, 3.9);
  return [
    E(0.12, 'arrive'),
    ...grainEvents(glowGrains(p), 0, p.length, 24, 0.5),
    E(1.5, 'reveal'), E(m2, 'swap'),
    E(p.length - 0.3, 'whip'),
  ];
};

export const outroEvents = (p: SceneParams): Ev[] => [
  E(0.12, 'arrive'), E(0.5, 'lamp', { gain: 0.8 }),
  ...chirp(0.6, p.length - 0.3, 3, 6).map((t, i) => E(t, 'absorb', { gain: 0.5, i })),
  ...chirp(1.4, p.length - 0.3, 2, 4).map((t, i) => E(t, 'flash', { gain: 0.35, i })),
  E(1.8, 'burst'), E(p.length - 0.45, 'loop'), E(p.length - 0.2, 'land'),
];

export const sceneEvents: Record<string, (p: SceneParams) => Ev[]> = {
  hook: hookEvents, formula: formulaEvents, crystal: crystalEvents, energy: energyEvents, glowfield: glowfieldEvents, outro: outroEvents,
};

import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeStage } from '../three/ThreeStage';
import { PaintedStar } from '../three/PaintedStar';
import { Crystal } from '../three/Crystal';
import { Ladder } from '../three/Ladder';
import { SparkleField } from '../three/SparkleField';
import { Dust } from '../three/Particles';
import { Backdrop, GridBg, Vignette, Grain, TrapMeter } from '../components/Layers';
import { FormulaDiagram } from '../components/FormulaDiagram';
import { ramp } from '../lib/motion';
import { mark } from '../lib/timing';
import { samplePath3D, type CamKey3D } from '../lib/camera';
import { Y_EXC, Y_GROUND, Y_TRAP, electronState, ladder, N_E } from '../lib/ladder';
import { photonHits } from '../lib/crystal';
import { flicker } from '../lib/flick';
import type { SceneParams, SceneProps } from '../lib/types';
import { HOOK_CAM0, LAMP_OFF, euTwinkles, formulaTimes, glowActivity, glowGrains, glowKeys, hookEvents, formulaEvents, crystalEvents, energyEvents, glowfieldEvents, outroEvents, hookGrains } from '../events/glowEvents';

const useT = (p: SceneParams) => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps - p.lead; };   // negative during the crossfade lead-in
export const events = { hook: hookEvents, formula: formulaEvents, crystal: crystalEvents, energy: energyEvents, glowfield: glowfieldEvents, outro: outroEvents };
const LAMP_POS: [number, number, number] = [-2.2, 1.8, 2.2];

// ---- 1. exterior / macro: lamp on, lamp off, the star keeps glowing; push in to the powder (lines 1-2) ----
export const GlowHook: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3.5);
  const lamp = 1 - ramp(t, LAMP_OFF, LAMP_OFF + 0.15), glow = ramp(t, LAMP_OFF, LAMP_OFF + 0.3) * 0.9;
  const keys: CamKey3D[] = [HOOK_CAM0, { t: LAMP_OFF + 0.6, pos: [0.5, -0.3, 4.4], look: [0, 0, 0], fov: 32 }, { t: m2 - 0.1, pos: [0.3, -0.2, 4.0], look: [0, 0, 0], fov: 32 },
    { t: m2 + 1.6, pos: [0.2, 0.1, 0.9], look: [0.2, 0.1, 0], fov: 30 }, { t: params.length, pos: [0.25, 0.12, 0.7], look: [0.25, 0.12, 0], fov: 30 }];
  return (
    <AbsoluteFill>
      <Backdrop css={`radial-gradient(circle at 50% 50%, hsl(150 40% ${4 + 10 * (glow + lamp * 0.8)}%), #010504 78%)`} />
      <ThreeStage keys={keys} t={t} drift={0.12} ambient={0.08 + 0.12 * lamp} key1={0.1} point={{ pos: LAMP_POS, color: '#fff1c8', intensity: lamp * 7 }}>
        <PaintedStar t={t} glow={glow} lamp={lamp} grains={hookGrains()} grainsOn={ramp(t, m2 - 0.3, m2 + 0.5)} />
        <Dust t={t} color="#b8ffd8" count={40} />
      </ThreeStage>
      <Vignette /><Grain />
    </AbsoluteFill>
  );
};

// ---- 2. flat 2D diagram: SrAl2O4 : Eu (line 3) ----
export const GlowFormula: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params);
  return (
    <AbsoluteFill>
      <Backdrop css="#071a22" /><GridBg color="rgba(90,214,196,0.09)" size={40} />
      <FormulaDiagram t={t} times={formulaTimes(params)} twinkles={euTwinkles(params)} />
    </AbsoluteFill>
  );
};

// ---- 3. crystal lattice: photons land, electrons jump, get trapped in the flaws (lines 4-7) ----
export const GlowCrystal: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 2), m3 = mark(params.marks, 3, 6.7), m4 = mark(params.marks, 4, 11);
  const hit = flicker(t, photonHits(0, params.length), 0.2);
  const keys: CamKey3D[] = [
    { t: 0, pos: [3.2, 1.2, 5.5], look: [0, 0, 0.5], fov: 34 }, { t: m2, pos: [1.2, 0.6, 2.8], look: [0, 0, 0.75], fov: 30 },
    { t: m3, pos: [1.6, 0.2, 3.4], look: [0.3, -0.1, 0.75], fov: 30 }, { t: m4, pos: [0.3, 0.2, 3.8], look: [0, 0, 0.75], fov: 32 }, { t: params.length, pos: [-1.8, 0.8, 4.6], look: [0, 0, 0.75], fov: 34 },
  ];
  return (
    <AbsoluteFill>
      <Backdrop css="radial-gradient(circle at 50% 45%, #1d1a4a, #070618 78%)" /><GridBg color="rgba(120,200,255,0.05)" />
      <ThreeStage keys={keys} t={t} drift={0.15} ambient={0.5} key1={0.9} point={{ pos: [-2, 1, 3], color: '#fff3a8', intensity: 2 + 3 * hit }}>
        <Crystal t={t} m2={m2} m3={m3} m4={m4} />
        <Dust t={t} seed="d3" color="#b9a8ff" count={40} />
      </ThreeStage>
      <Vignette />
    </AbsoluteFill>
  );
};

// ---- 4. energy ladder: escape one by one, fall back with a flash (lines 8-9) ----
export const GlowEnergy: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3.1), L = ladder(m2, params.length);
  const keys: CamKey3D[] = [{ t: 0, pos: [0, 0, 9.5], look: [0, 0, 0], fov: 30 }, { t: params.length, pos: [0, 0, 8.3], look: [0, 0, 0], fov: 30 }];
  const cam = samplePath3D(keys, t, 0), yFrac = (y: number) => 0.5 - y / (2 * cam.pos[2] * Math.tan((cam.fov * Math.PI) / 360));     // labels sit exactly on their shelves
  let fl = 0; for (let i = 0; i < N_E; i++) fl += electronState(i, t, L).flash; fl = Math.min(1, fl);
  const label = (y: number, text: string, color: string) => (<div key={text} style={{ position: 'absolute', left: 36, top: `${yFrac(y) * 100}%`, transform: 'translateY(-130%)', fontFamily: 'Jost, Inter, sans-serif', fontWeight: 700, fontSize: 34, color }}>{text}</div>);
  return (
    <AbsoluteFill>
      <Backdrop css={`radial-gradient(circle at 50% 60%, hsl(150 25% ${9 + 14 * fl}%), #0a0d10 80%)`} />
      <ThreeStage keys={keys} t={t} drift={0} ambient={0.55} key1={0.7} point={{ pos: [0, Y_GROUND + 0.5, 2], color: '#7dffb0', intensity: 1 + 9 * fl }}>
        <Ladder t={t} L={L} />
        <Dust t={t} seed="d4" color="#d9ffe9" count={30} />
      </ThreeStage>
      {label(Y_EXC, 'higher level', '#b9acff')}{label(Y_TRAP, 'trap', '#ffd36b')}{label(Y_GROUND, 'ground', '#7be8bd')}
      <Vignette />
    </AbsoluteFill>
  );
};

// ---- 5. flash field: single flashes blend into a steady glow, then fade (lines 10-11) ----
export const GlowField: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params), m2 = mark(params.marks, 2, 3.9), act = glowActivity(m2, t);
  return (
    <AbsoluteFill>
      <Backdrop css="#000" />
      <ThreeStage keys={glowKeys(params)} t={t} drift={0.04} ambient={0.2} key1={0.1} point={{ pos: [0, 0, 3], color: '#7dffb0', intensity: 0.5 * act }}>
        <SparkleField t={t} o={glowGrains(params)} blend={0.55 * act * ramp(t, 1.0, 3.5)} />
      </ThreeStage>
      <TrapMeter level={act} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ---- 6. exterior again: lamp back on, the star recharges, camera returns to the first frame (line 12) ----
export const GlowOutro: React.FC<SceneProps> = ({ params }) => {
  const t = useT(params);
  const lamp = ramp(t, 0.5, 0.7), glow = 0.9 * ramp(t, 1.0, params.length);
  const keys: CamKey3D[] = [{ t: 0, pos: [0.25, 0.12, 0.7], look: [0.25, 0.12, 0], fov: 30 }, { t: 1.8, pos: [0.3, 0, 2.4], look: [0, 0, 0], fov: 32 }, { ...HOOK_CAM0, t: params.length }];
  return (
    <AbsoluteFill>
      <Backdrop css={`radial-gradient(circle at 50% 50%, hsl(150 40% ${4 + 10 * (glow + lamp * 0.8)}%), #010504 78%)`} />
      <ThreeStage keys={keys} t={t} drift={0.1} ambient={0.08 + 0.12 * lamp} key1={0.1} point={{ pos: LAMP_POS, color: '#fff1c8', intensity: lamp * 7 }}>
        <PaintedStar t={t} glow={glow} lamp={lamp} grains={{ ...hookGrains(), seed: 'ot' }} grainsOn={1 - ramp(t, 0.8, 2.2)} />
        <Dust t={t} color="#b8ffd8" count={40} seed="d6" />
      </ThreeStage>
      <Vignette /><Grain />
    </AbsoluteFill>
  );
};

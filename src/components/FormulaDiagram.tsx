import React from 'react';
import { overshoot } from '../lib/motion';
import { flicker } from '../lib/flick';

const INK = '#e8fbff', TEAL = '#5ad6c4', AMBER = '#ffb84d', DIM = '#6f9db8';
const COLS = 12, ROWS = 8, EU_AT = [29, 70];            // two europium dots in 96: "a little"
// Flat 2D beat: the formula, a grid of host atoms with just a few europium dots that twinkle.
export const FormulaDiagram: React.FC<{ t: number; times: { formula: number; host: number; eu: number }; twinkles: number[] }> = ({ t, times, twinkles }) => {
  const tw = flicker(t, twinkles, 0.3);
  const fs = overshoot(t, times.formula, 0.6), hs = overshoot(t, times.host, 0.5), es = overshoot(t, times.eu, 0.5);
  return (
    <svg width="720" height="1280" viewBox="0 0 720 1280" style={{ position: 'absolute', inset: 0 }} fontFamily="Jost, Inter, sans-serif">
      <g transform={`translate(360 330) scale(${fs})`} opacity={Math.min(1, fs)}>
        <text textAnchor="middle" fontSize="104" fontWeight="800" fill={INK}>SrAl<tspan dy="22" fontSize="66">2</tspan><tspan dy="-22">O</tspan><tspan dy="22" fontSize="66">4</tspan><tspan dy="-22" fill={AMBER}> : Eu</tspan></text>
      </g>
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const x = 150 + (i % COLS) * 38, y = 470 + Math.floor(i / COLS) * 44, s = overshoot(t, 0.5 + i * 0.012, 0.4), isEu = EU_AT.includes(i);
        const glow = isEu ? 0.3 + 0.7 * Math.max(tw * (i === EU_AT[0] ? 1 : 0.7), es * 0.6) : 0;
        return isEu
          ? <circle key={i} cx={x} cy={y} r={13 * s + 5 * glow} fill={AMBER} opacity={0.65 + 0.35 * glow} />
          : <circle key={i} cx={x} cy={y} r={10 * s} fill={DIM} opacity={0.75} />;
      })}
      <g opacity={Math.min(1, hs)} transform={`translate(0 ${(1 - hs) * 20})`}><text x="360" y="870" textAnchor="middle" fontSize="40" fill={TEAL} fontWeight="700">strontium aluminate: the host</text></g>
      <g opacity={Math.min(1, es)} transform={`translate(0 ${(1 - es) * 20})`}><text x="360" y="930" textAnchor="middle" fontSize="40" fill={AMBER} fontWeight="700">europium: just a little</text></g>
    </svg>
  );
};

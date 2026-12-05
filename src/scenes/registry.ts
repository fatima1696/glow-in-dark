import type React from 'react';
import type { SceneProps } from '../lib/types';
import { GlowHook, GlowFormula, GlowCrystal, GlowEnergy, GlowField, GlowOutro } from './GlowScenes';
export const registry: Record<string, React.FC<SceneProps>> = { GlowHook, GlowFormula, GlowCrystal, GlowEnergy, GlowField, GlowOutro };

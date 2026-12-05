import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { rand } from '../lib/rng';
import { sparkleAt, type SparkOpts } from '../lib/sparkle';
import { SPARK_SIZE } from '../events/glowEvents';

const star = () => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.58 : 1.3; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  s.closePath(); return s;
};
const GRAINS = 220;

// Wall + painted star + lamp. `glow` = the paint's own light, `lamp` = how bright the lamp is.
// Close up, the paint is made of grains; each flashing grain follows sparkleAt (the same function that makes the sound).
export const PaintedStar: React.FC<{ t: number; glow: number; lamp: number; grains: SparkOpts; grainsOn: number }> = ({ t, glow, lamp, grains, grainsOn }) => {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(star(), { depth: 0.1, bevelEnabled: false }), []);
  const base = useRef<THREE.InstancedMesh>(null), flash = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const B = base.current, F = flash.current; if (!B || !F) return;
    for (let i = 0; i < GRAINS; i++) {
      const r = 1.05 * Math.sqrt(rand(`sr${i}`)), a = rand(`sa${i}`) * 6.283, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.95 - 0.05;
      const b = sparkleAt(i, t, grains);
      d.position.set(x, y, 0.115); d.scale.setScalar(0.022 * grainsOn + 0.0001); d.updateMatrix(); B.setMatrixAt(i, d.matrix);
      d.position.set(x, y, 0.13); d.scale.setScalar(SPARK_SIZE * 1.2 * b * grainsOn + 0.0001); d.updateMatrix(); F.setMatrixAt(i, d.matrix);
    }
    B.instanceMatrix.needsUpdate = true; F.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh position={[0, 0, -0.06]}><planeGeometry args={[9, 12]} /><meshStandardMaterial color="#0c1a18" roughness={0.9} /></mesh>
      <mesh geometry={geo}><meshStandardMaterial color="#2e5a40" roughness={0.8} emissive="#78ffb0" emissiveIntensity={glow * 1.5} /></mesh>
      <instancedMesh ref={base} args={[undefined, undefined, GRAINS]}><sphereGeometry args={[1, 6, 6]} /><meshStandardMaterial color="#a8ffd0" emissive="#78ffb0" emissiveIntensity={0.25 + glow * 0.4} /></instancedMesh>
      <instancedMesh ref={flash} args={[undefined, undefined, GRAINS]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#c8ffe0" transparent opacity={0.95} blending={2} depthWrite={false} /></instancedMesh>
      <mesh position={[-2.2, 1.8, 2.2]} scale={[0.18, 0.18, 0.18]}><sphereGeometry args={[1, 16, 16]} /><meshBasicMaterial color={lamp > 0.05 ? '#fff1c8' : '#3a3630'} /></mesh>
    </group>
  );
};

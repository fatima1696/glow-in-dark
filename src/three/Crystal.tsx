import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { EU, MISPLACED, PHOTONS, R_HIGH, R_LOW, SP, VACANCY, ZF, electronPos, isSpecial, photonAt, ring, ringTimes } from '../lib/crystal';
import { ramp } from '../lib/motion';

const SITES: [number, number, number][] = [];
for (let ix = -2; ix <= 2; ix++) for (let iy = -2; iy <= 2; iy++) for (const z of [-0.75, -0.25, 0.25, ZF]) if (!isSpecial(ix * SP, iy * SP, z)) SITES.push([ix * SP, iy * SP, z]);

export const Crystal: React.FC<{ t: number; m2: number; m3: number; m4: number }> = ({ t, m2, m3, m4 }) => {
  const atoms = useRef<THREE.InstancedMesh>(null), phot = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const A = atoms.current, P = phot.current; if (!A || !P) return;
    SITES.forEach((s, i) => { d.position.set(s[0] + 0.01 * Math.sin(t * 6 + i), s[1], s[2]); d.scale.setScalar(0.13); d.rotation.set(0, 0, 0); d.updateMatrix(); A.setMatrixAt(i, d.matrix); });
    for (let j = 0; j < PHOTONS; j++) {
      const p = photonAt(j, t);
      if (!p) { d.position.set(0, -80, 0); d.scale.setScalar(0.0001); }
      else { d.position.set(p.pos[0], p.pos[1], p.pos[2]); d.lookAt(p.target[0], p.target[1], p.target[2]); d.scale.set(0.05, 0.05, 0.3); }
      d.updateMatrix(); P.setMatrixAt(j, d.matrix);
    }
    A.instanceMatrix.needsUpdate = true; P.instanceMatrix.needsUpdate = true;
  });
  const high = ramp(t, m2 + 0.3, m2 + 0.8);
  const rt = ringTimes(m4);
  return (
    <group>
      <instancedMesh ref={atoms} args={[undefined, undefined, SITES.length]}><sphereGeometry args={[1, 14, 14]} /><meshStandardMaterial color="#8c82d9" transparent opacity={0.6} roughness={0.35} /></instancedMesh>
      <mesh position={EU}><sphereGeometry args={[0.2, 20, 20]} /><meshStandardMaterial color="#ffc94a" emissive="#ff9d1a" emissiveIntensity={0.5} /></mesh>
      <mesh position={MISPLACED}><sphereGeometry args={[0.13, 14, 14]} /><meshStandardMaterial color="#ff6b6b" emissive="#ff3b3b" emissiveIntensity={0.4} /></mesh>
      <mesh position={VACANCY}><sphereGeometry args={[0.15, 14, 10]} /><meshBasicMaterial color="#6fe8ff" wireframe transparent opacity={0.7} /></mesh>
      <mesh position={EU}><torusGeometry args={[R_LOW, 0.008, 6, 48]} /><meshBasicMaterial color="#ffe08a" transparent opacity={0.5} /></mesh>
      <mesh position={EU}><torusGeometry args={[R_HIGH, 0.008, 6, 64]} /><meshBasicMaterial color="#ffe08a" transparent opacity={0.5 * high} /></mesh>
      {[0, 1, 2].map((id) => { const e = electronPos(id, t, m2, m3); return (<mesh key={id} position={e.pos}><sphereGeometry args={[0.07, 12, 12]} /><meshStandardMaterial color="#9ff3ff" emissive="#5ad8ff" emissiveIntensity={1.6} /></mesh>); })}
      {[VACANCY, MISPLACED].map((c, i) => { const r = ring(t, rt[i]); const s = 0.25 + 0.8 * r; return r > 0 && r < 1 ? (<mesh key={i} position={c} scale={[s, s, s]}><torusGeometry args={[1, 0.02, 8, 40]} /><meshBasicMaterial color="#ffffff" transparent opacity={1 - r} /></mesh>) : null; })}
      <instancedMesh ref={phot} args={[undefined, undefined, PHOTONS]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#fff3a8" blending={2} transparent opacity={0.95} /></instancedMesh>
    </group>
  );
};

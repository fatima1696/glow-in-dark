import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { N_E, Y_EXC, Y_GROUND, Y_TRAP, electronState, type Ladder as L } from '../lib/ladder';

// Three glass shelves: higher level, trap, ground. Electrons are closed-form functions of t.
export const Ladder: React.FC<{ t: number; L: L }> = ({ t, L }) => {
  const e = useRef<THREE.InstancedMesh>(null), f = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const E = e.current, F = f.current; if (!E || !F) return;
    for (let i = 0; i < N_E; i++) {
      const s = electronState(i, t, L);
      if (s.phase === 'landed') { d.position.set(0, -80, 0); d.scale.setScalar(0.0001); } else { d.position.set(s.x, s.y + 0.09, s.z); d.scale.set(0.07, 0.07 * (s.phase === 'fall' ? 1.8 : 1), 0.07); }
      d.updateMatrix(); E.setMatrixAt(i, d.matrix);
      if (s.flash > 0.01) { d.position.set(s.x, Y_GROUND + 0.1, s.z); d.scale.setScalar(0.1 + 0.55 * s.flash); } else { d.position.set(0, -80, 0); d.scale.setScalar(0.0001); }
      d.updateMatrix(); F.setMatrixAt(i, d.matrix);
    }
    E.instanceMatrix.needsUpdate = true; F.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      {([[Y_EXC, '#8f7bff'], [Y_TRAP, '#ffd36b'], [Y_GROUND, '#59d6a8']] as const).map(([y, c]) => (<mesh key={y} position={[0, y, 0]}><boxGeometry args={[3.2, 0.06, 1.2]} /><meshStandardMaterial color={c} transparent opacity={0.55} roughness={0.2} /></mesh>))}
      <mesh position={[0, Y_GROUND + 0.16, 0]}><sphereGeometry args={[0.16, 16, 16]} /><meshStandardMaterial color="#ffc94a" emissive="#ff9d1a" emissiveIntensity={0.6} /></mesh>
      <instancedMesh ref={e} args={[undefined, undefined, N_E]}><sphereGeometry args={[1, 10, 10]} /><meshStandardMaterial color="#9ff3ff" emissive="#5ad8ff" emissiveIntensity={1.6} /></instancedMesh>
      <instancedMesh ref={f} args={[undefined, undefined, N_E]}><sphereGeometry args={[1, 14, 14]} /><meshBasicMaterial color="#7dffb0" transparent opacity={0.85} blending={2} depthWrite={false} /></instancedMesh>
    </group>
  );
};

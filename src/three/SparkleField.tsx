import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { rand } from '../lib/rng';
import { sparkleAt, type SparkOpts } from '../lib/sparkle';
import { SPARK_SIZE } from '../events/glowEvents';

// A patch of glowing paint: 600 grains flash on their own cycles. Up close you see single flashes; far away they average into a glow.
export const SparkleField: React.FC<{ t: number; o: SparkOpts; blend: number }> = ({ t, o, blend }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const d = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    for (let i = 0; i < o.n; i++) { d.position.set((rand(`fx${i}`) - 0.5) * 3.2, (rand(`fy${i}`) - 0.5) * 5.6, 0.02); d.scale.setScalar(SPARK_SIZE * sparkleAt(i, t, o) + 0.0001); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh position={[0, 0, 0]}><planeGeometry args={[3.4, 5.8]} /><meshStandardMaterial color="#06140d" roughness={0.9} /></mesh>
      <mesh position={[0, 0, 0.01]}><planeGeometry args={[3.4, 5.8]} /><meshBasicMaterial color="#7dffb0" transparent opacity={blend} blending={2} depthWrite={false} /></mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, o.n]}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#d8ffe8" transparent opacity={0.95} blending={2} depthWrite={false} /></instancedMesh>
    </group>
  );
};

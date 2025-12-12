import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OrnamentData } from '../types';
import { CONFIG, COLORS } from '../constants';

interface OrnamentsProps {
  progress: number; // 0 (Scattered) -> 1 (Tree)
}

export const Ornaments: React.FC<OrnamentsProps> = ({ progress }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const boxMeshRef = useRef<THREE.InstancedMesh>(null);

  // Generate data for both Balls and Gifts
  const { balls, boxes } = useMemo(() => {
    const ballsData: OrnamentData[] = [];
    const boxesData: OrnamentData[] = [];

    const total = CONFIG.ORNAMENT_COUNT;

    for (let i = 0; i < total; i++) {
      const isBox = Math.random() > 0.7; // 30% boxes, 70% spheres
      
      // Scatter Logic
      const sr = CONFIG.SCATTER_RADIUS * 0.8 * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const sPos: [number, number, number] = [
        sr * Math.sin(phi) * Math.cos(theta),
        sr * Math.sin(phi) * Math.sin(theta),
        sr * Math.cos(phi)
      ];

      // Tree Logic
      const h = CONFIG.TREE_HEIGHT;
      const yNorm = Math.random();
      const y = (yNorm - 0.5) * h;
      // Ornaments sit slightly outside the foliage radius
      const r = (1.0 - yNorm) * CONFIG.TREE_RADIUS_BASE * 1.1 + 0.2; 
      const angle = Math.random() * Math.PI * 2;
      const tPos: [number, number, number] = [
        r * Math.cos(angle),
        y,
        r * Math.sin(angle)
      ];

      const data: OrnamentData = {
        scatter: sPos,
        tree: tPos,
        scale: Math.random() * 0.3 + 0.2, // Random size
        rotationSpeed: Math.random() * 0.02,
        rotationAxis: [Math.random(), Math.random(), Math.random()],
        color: isBox ? COLORS.GOLD_ROSE : COLORS.GOLD_METALLIC,
        type: isBox ? 'box' : 'sphere'
      };

      if (isBox) boxesData.push(data);
      else ballsData.push(data);
    }
    return { balls: ballsData, boxes: boxesData };
  }, []);

  // Temporary objects for matrix calculation
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const tempVec2 = useMemo(() => new THREE.Vector3(), []);
  
  // We use a ref to track internal animation progress to smooth it out independent of React render cycle
  const currentProgress = useRef(0);

  useFrame((state, delta) => {
    // Smooth lerp for the progress
    currentProgress.current = THREE.MathUtils.damp(
        currentProgress.current, 
        progress, 
        CONFIG.ANIMATION_SPEED, 
        delta
    );

    const t = currentProgress.current;

    // Update Balls
    if (meshRef.current) {
      balls.forEach((data, i) => {
        // Interpolate Position
        tempVec.set(...data.scatter);
        tempVec2.set(...data.tree);
        tempVec.lerp(tempVec2, t);

        // Add some floating noise when scattered
        if (t < 0.9) {
            const time = state.clock.elapsedTime;
            tempVec.y += Math.sin(time + i) * 0.2 * (1 - t);
        }

        dummy.position.copy(tempVec);
        
        // Rotation
        dummy.rotation.x += data.rotationSpeed;
        dummy.rotation.y += data.rotationSpeed;
        
        // Scale (pop in effect)
        dummy.scale.setScalar(data.scale);

        dummy.updateMatrix();
        meshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update Boxes
    if (boxMeshRef.current) {
      boxes.forEach((data, i) => {
        tempVec.set(...data.scatter);
        tempVec2.set(...data.tree);
        tempVec.lerp(tempVec2, t);

        if (t < 0.9) {
            const time = state.clock.elapsedTime;
            tempVec.y += Math.cos(time + i) * 0.2 * (1 - t);
        }

        dummy.position.copy(tempVec);
        dummy.rotation.x += data.rotationSpeed * 2;
        dummy.rotation.y += data.rotationSpeed * 2;
        dummy.scale.setScalar(data.scale * 1.2); // Boxes slightly larger

        dummy.updateMatrix();
        boxMeshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      boxMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Gold Spheres */}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, balls.length]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial 
            color={COLORS.GOLD_METALLIC} 
            metalness={0.9} 
            roughness={0.1}
            emissive={COLORS.GOLD_METALLIC}
            emissiveIntensity={0.2}
        />
      </instancedMesh>

      {/* Gift Boxes */}
      <instancedMesh
        ref={boxMeshRef}
        args={[undefined, undefined, boxes.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
            color="#8B0000" // Deep Red
            metalness={0.6}
            roughness={0.3}
        />
      </instancedMesh>
    </group>
  );
};
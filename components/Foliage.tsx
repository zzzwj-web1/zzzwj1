import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, COLORS } from '../constants';

const foliageVertexShader = `
  uniform float uTime;
  uniform float uProgress; // 0.0 = Scattered, 1.0 = Tree
  
  attribute vec3 aScatterPos;
  attribute vec3 aTreePos;
  attribute float aRandom;
  
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    // Morph logic
    vec3 finalPos = mix(aScatterPos, aTreePos, uProgress);
    
    // Add "breathing" / floating effect
    float breath = sin(uTime * 2.0 + aRandom * 10.0) * 0.1;
    finalPos.y += breath * (1.0 - uProgress); // Float more when scattered
    finalPos.x += cos(uTime + aRandom) * 0.05;

    // Pulse size slightly
    float sizePulse = 1.0 + sin(uTime * 3.0 + aRandom * 5.0) * 0.3;
    
    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_PointSize = (8.0 * sizePulse) * (1.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;

    // Pass data to fragment
    vAlpha = 0.6 + 0.4 * sin(uTime + aRandom * 20.0);
  }
`;

const foliageFragmentShader = `
  varying float vAlpha;
  
  void main() {
    // Soft particle circle
    vec2 uv = gl_PointCoord.xy - 0.5;
    float r = length(uv);
    if (r > 0.5) discard;

    // Glow gradient: Center is bright, edge is darker
    float glow = 1.0 - (r * 2.0);
    glow = pow(glow, 1.5);

    vec3 colorBase = vec3(0.06, 0.4, 0.25); // Emerald
    vec3 colorGold = vec3(1.0, 0.84, 0.0); // Gold
    
    // Mix colors based on glow intensity for "sparkle"
    vec3 finalColor = mix(colorBase, colorGold, glow * 0.5);

    gl_FragColor = vec4(finalColor, vAlpha * glow);
  }
`;

interface FoliageProps {
  progress: number; // 0 to 1
}

export const Foliage: React.FC<FoliageProps> = ({ progress }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  
  // Generate Geometry Data
  const { positions, scatterPos, treePos, randoms } = useMemo(() => {
    const count = CONFIG.FOLIAGE_COUNT;
    const positions = new Float32Array(count * 3);
    const scatterPos = new Float32Array(count * 3);
    const treePos = new Float32Array(count * 3);
    const randoms = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // 1. Scatter Position (Sphere)
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = CONFIG.SCATTER_RADIUS * Math.cbrt(Math.random()); // Uniform sphere distribution
      
      const sx = r * Math.sin(phi) * Math.cos(theta);
      const sy = r * Math.sin(phi) * Math.sin(theta);
      const sz = r * Math.cos(phi);

      scatterPos[i * 3] = sx;
      scatterPos[i * 3 + 1] = sy;
      scatterPos[i * 3 + 2] = sz;

      // 2. Tree Position (Cone)
      // Height from -H/2 to H/2
      const h = CONFIG.TREE_HEIGHT;
      const yNorm = Math.random(); // 0 to 1 (0 is bottom)
      const y = (yNorm - 0.5) * h;
      
      // Radius decreases as we go up
      // Add slight noise to radius for fluffiness
      const currentRadius = (1.0 - yNorm) * CONFIG.TREE_RADIUS_BASE + (Math.random() * 0.5);
      const angle = Math.random() * Math.PI * 2;

      const tx = Math.cos(angle) * currentRadius;
      const tz = Math.sin(angle) * currentRadius;
      
      treePos[i * 3] = tx;
      treePos[i * 3 + 1] = y;
      treePos[i * 3 + 2] = tz;

      // Initial positions (doesn't matter much as shader overrides)
      positions[i * 3] = sx;
      positions[i * 3 + 1] = sy;
      positions[i * 3 + 2] = sz;

      randoms[i] = Math.random();
    }

    return { positions, scatterPos, treePos, randoms };
  }, []);

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime();
      // Smoothly interpolate the uniform value towards the prop
      materialRef.current.uniforms.uProgress.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uProgress.value,
        progress,
        0.05
      );
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 }
  }), []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScatterPos"
          count={scatterPos.length / 3}
          array={scatterPos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTreePos"
          count={treePos.length / 3}
          array={treePos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={foliageVertexShader}
        fragmentShader={foliageFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
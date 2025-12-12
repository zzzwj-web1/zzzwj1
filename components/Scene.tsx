import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { TreeState } from '../types';
import { COLORS } from '../constants';

interface SceneProps {
  treeState: TreeState;
}

export const Scene: React.FC<SceneProps> = ({ treeState }) => {
  const targetProgress = treeState === TreeState.TREE_SHAPE ? 1 : 0;
  
  return (
    <>
      <color attach="background" args={[COLORS.BG_DEEP]} />
      
      {/* Cinematic Lighting */}
      <ambientLight intensity={0.2} />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.5} 
        penumbra={1} 
        intensity={2} 
        color={COLORS.GLOW_WARM} 
        castShadow 
      />
      <pointLight position={[-10, -10, -10]} intensity={1} color={COLORS.EMERALD_LIGHT} />
      
      {/* Environment Reflections */}
      <Environment preset="city" environmentIntensity={0.5} />

      <group position={[0, -2, 0]}>
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
           {/* The Core Content */}
           <Foliage progress={targetProgress} />
           <Ornaments progress={targetProgress} />
        </Float>
      </group>

      {/* Atmospheric Particles */}
      <Sparkles 
        count={200} 
        scale={20} 
        size={4} 
        speed={0.4} 
        opacity={0.5} 
        color={COLORS.GOLD_METALLIC} 
      />

      {/* Controls */}
      <OrbitControls 
        enablePan={false} 
        autoRotate 
        autoRotateSpeed={0.5} 
        minDistance={8} 
        maxDistance={30}
        maxPolarAngle={Math.PI / 1.5}
      />

      {/* Post Processing for Luxury Look */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.2} 
            mipmapBlur 
            intensity={1.5} 
            radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
};
import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './components/Scene';
import { TreeState } from './types';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.TREE_SHAPE);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      
      {/* 3D Canvas */}
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: false, toneMappingExposure: 1.5 }}
        camera={{ position: [0, 0, 22], fov: 45 }}
      >
        <Scene treeState={treeState} />
      </Canvas>

      {/* Overlay UI */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-8">
        
        {/* Header */}
        <header className="flex flex-col items-start pointer-events-auto">
          <h1 className="text-4xl md:text-6xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-600 tracking-tighter drop-shadow-lg">
            ARIX
          </h1>
          <p className="text-emerald-400 text-sm md:text-base tracking-[0.3em] uppercase mt-2 border-l-2 border-yellow-500 pl-3">
            Signature Collection
          </p>
        </header>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-center pointer-events-auto mb-8">
            <button
                onClick={() => setTreeState(TreeState.SCATTERED)}
                className={`
                    px-8 py-3 rounded-full uppercase tracking-widest text-xs font-bold transition-all duration-500
                    border border-yellow-600/50 backdrop-blur-md
                    ${treeState === TreeState.SCATTERED 
                        ? 'bg-yellow-500/20 text-yellow-300 shadow-[0_0_30px_rgba(234,179,8,0.3)] scale-105' 
                        : 'bg-black/40 text-gray-400 hover:text-white hover:border-yellow-500'}
                `}
            >
                Deconstruct
            </button>

            <div className="w-px h-8 bg-gradient-to-b from-transparent via-yellow-700 to-transparent hidden md:block"></div>

            <button
                onClick={() => setTreeState(TreeState.TREE_SHAPE)}
                className={`
                    px-8 py-3 rounded-full uppercase tracking-widest text-xs font-bold transition-all duration-500
                    border border-yellow-600/50 backdrop-blur-md
                    ${treeState === TreeState.TREE_SHAPE
                        ? 'bg-emerald-900/40 text-yellow-300 shadow-[0_0_30px_rgba(16,185,129,0.3)] scale-105' 
                        : 'bg-black/40 text-gray-400 hover:text-white hover:border-emerald-500'}
                `}
            >
                Signature Tree
            </button>
        </div>

        {/* Footer info */}
        <div className="absolute bottom-8 right-8 text-right pointer-events-none opacity-50 hidden md:block">
            <p className="text-[10px] text-yellow-100/60 uppercase tracking-widest">Interactive WebGL Experience</p>
            <p className="text-[10px] text-yellow-100/40 mt-1">v.1.0.0 • React 18 • Three Fiber</p>
        </div>
      </div>
    </div>
  );
};

export default App;
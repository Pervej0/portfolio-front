'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { Stars } from '@react-three/drei';
import CameraController from './CameraController';
import EarthGlobe from './EarthGlobe';
import UniverseHUD from '../ui/UniverseHUD';

export default function UniverseCanvas() {
  return (
    <div className="relative w-screen h-screen bg-[#020208] overflow-hidden select-none">
      {/* 2D HTML Interactive HUD & Navigation Overlay */}
      <UniverseHUD />

      {/* 3D WebGL Universe Canvas */}
      <Canvas
        camera={{ position: [0, 2.5, 9], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#020208']} />

        {/* Space Lighting setup */}
        <ambientLight intensity={0.25} />
        <directionalLight position={[12, 6, 8]} intensity={1.8} />
        <pointLight position={[-10, -5, -10]} intensity={0.4} color="#38bdf8" />

        <Suspense fallback={null}>
          {/* Deep Space Background Stars */}
          <Stars
            radius={120}
            depth={60}
            count={6000}
            factor={4}
            saturation={0}
            fade
            speed={0.8}
          />

          {/* Central Interactive Earth Globe Hub */}
          <EarthGlobe />

          {/* Camera Controller Engine */}
          <CameraController />
        </Suspense>
      </Canvas>
    </div>
  );
}

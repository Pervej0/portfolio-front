'use client';

import { useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useUniverseStore } from '@/store/useUniverseStore';
import * as THREE from 'three';

export default function CameraController() {
  const controlsRef = useRef<CameraControls>(null);
  const { isZoomed, activeMarker, activeWorldPosition } = useUniverseStore();

  useEffect(() => {
    if (!controlsRef.current) return;

    if (isZoomed && activeMarker) {
      // Use exact live world coordinate if available (accounts for globe Y-rotation)
      const targetCoord = activeWorldPosition || activeMarker.position;
      const target = new THREE.Vector3(...targetCoord);

      // Offset camera outwards along normal vector from center
      const camPos = target.clone().multiplyScalar(1.48);

      controlsRef.current.setLookAt(
        camPos.x,
        camPos.y,
        camPos.z,
        target.x,
        target.y,
        target.z,
        true // Smooth transition animation
      );
    } else {
      // Return smoothly to wide overview orbit view
      controlsRef.current.setLookAt(0, 2.5, 9, 0, 0, 0, true);
    }
  }, [isZoomed, activeMarker, activeWorldPosition]);

  return (
    <CameraControls
      ref={controlsRef}
      minDistance={3.5}
      maxDistance={16}
      smoothTime={0.8}
      dollySpeed={0.6}
    />
  );
}

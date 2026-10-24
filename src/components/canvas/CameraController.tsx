'use client';

import { useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useUniverseStore } from '@/store/useUniverseStore';
import * as THREE from 'three';

export default function CameraController() {
  const controlsRef = useRef<CameraControls>(null);
  const { isZoomed, activeMarker } = useUniverseStore();

  useEffect(() => {
    if (!controlsRef.current) return;

    if (isZoomed && activeMarker) {
      // Calculate marker surface coordinate
      const target = new THREE.Vector3(...activeMarker.position);

      // Offset camera along the normal vector away from the globe
      const camPos = target.clone().multiplyScalar(1.45);

      controlsRef.current.setLookAt(
        camPos.x,
        camPos.y,
        camPos.z,
        target.x,
        target.y,
        target.z,
        true // Smooth transition
      );
    } else {
      // Wide overview orbit view
      controlsRef.current.setLookAt(0, 2.5, 9, 0, 0, 0, true);
    }
  }, [isZoomed, activeMarker]);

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

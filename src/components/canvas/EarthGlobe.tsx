'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useUniverseStore, MarkerData } from '@/store/useUniverseStore';
import { latLonToVector3 } from '@/lib/geoUtils';

const GLOBE_RADIUS = 2.5;

export default function EarthGlobe() {
  const globeGroupRef = useRef<THREE.Group>(null);
  const { isZoomed, selectSection } = useUniverseStore();

  // Portfolio Geo-Sections mapped to realistic coordinates
  const markers: MarkerData[] = useMemo(
    () => [
      {
        id: 'SKILLS',
        title: 'Skills & Tech Stack',
        city: 'Tokyo Tech Hub',
        lat: 35.6762,
        lon: 139.6503,
        position: latLonToVector3(35.6762, 139.6503, GLOBE_RADIUS),
      },
      {
        id: 'EXPERIENCE',
        title: 'Work Experience',
        city: 'London Base',
        lat: 51.5074,
        lon: -0.1278,
        position: latLonToVector3(51.5074, -0.1278, GLOBE_RADIUS),
      },
      {
        id: 'PROJECTS',
        title: 'Featured Projects',
        city: 'Silicon Valley',
        lat: 37.7749,
        lon: -122.4194,
        position: latLonToVector3(37.7749, -122.4194, GLOBE_RADIUS),
      },
      {
        id: 'CONTACT',
        title: 'Command & Contact',
        city: 'Dhaka Command',
        lat: 23.8103,
        lon: 90.4125,
        position: latLonToVector3(23.8103, 90.4125, GLOBE_RADIUS),
      },
    ],
    []
  );

  // Smooth auto-rotation in idle orbit mode (paused when user zooms into a section)
  useFrame((_, delta) => {
    if (!isZoomed && globeGroupRef.current) {
      globeGroupRef.current.rotation.y += delta * 0.08;
    }
  });

  const handleMarkerClick = (marker: MarkerData, e?: any) => {
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    document.body.style.cursor = 'auto';

    // Calculate live world position accounting for current globe rotation
    let liveWorldPos: [number, number, number] = marker.position;
    if (globeGroupRef.current) {
      const rotY = globeGroupRef.current.rotation.y;
      const v = new THREE.Vector3(...marker.position).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        rotY
      );
      liveWorldPos = [v.x, v.y, v.z];
    }
    selectSection(marker, liveWorldPos);
  };

  return (
    <group ref={globeGroupRef}>
      {/* Central Globe Core */}
      <mesh receiveShadow castShadow>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshStandardMaterial
          color="#0d1b2a"
          roughness={0.65}
          metalness={0.2}
          wireframe={false}
        />
      </mesh>

      {/* Atmospheric Rim Glow Halo */}
      <mesh scale={[1.035, 1.035, 1.035]}>
        <sphereGeometry args={[GLOBE_RADIUS, 32, 32]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.12}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Grid Wireframe Overlay for sci-fi holographic feel */}
      <mesh scale={[1.002, 1.002, 1.002]}>
        <sphereGeometry args={[GLOBE_RADIUS, 24, 24]} />
        <meshBasicMaterial
          color="#1e293b"
          wireframe
          transparent
          opacity={0.3}
        />
      </mesh>

      {/* Section Pins & Beacons */}
      {markers.map((marker) => (
        <group key={marker.id} position={marker.position}>
          {/* Pulsing Pin Sphere */}
          <mesh
            onClick={(e) => handleMarkerClick(marker, e)}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>

          {/* Beacon Base Ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.09, 0.13, 16]} />
            <meshBasicMaterial
              color="#06b6d4"
              side={THREE.DoubleSide}
              transparent
              opacity={0.7}
            />
          </mesh>

          {/* Interactive In-Scene Label Badge (Hidden when zoomed to prevent magnification blocking) */}
          {!isZoomed && (
            <Html distanceFactor={10} zIndexRange={[10, 0]} position={[0, 0.18, 0]} center>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  handleMarkerClick(marker, e);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="group flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold tracking-wider text-cyan-300 bg-slate-950/90 backdrop-blur-md border border-cyan-500/40 rounded-full whitespace-nowrap hover:bg-cyan-500 hover:text-slate-950 hover:border-cyan-400 hover:scale-105 transition-all shadow-lg shadow-cyan-500/25 cursor-pointer pointer-events-auto"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 group-hover:bg-slate-950 animate-ping" />
                <span>{marker.title}</span>
              </button>
            </Html>
          )}
        </group>
      ))}
    </group>
  );
}

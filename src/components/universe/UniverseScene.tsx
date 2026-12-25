"use client";

import { type RefObject, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import Asteroids from "./Asteroids";
import Globe, { CAMERA_DISTANCE, CAMERA_FOV } from "./Globe";
import ShootingStars from "./ShootingStars";
import SpaceBackdrop from "./SpaceBackdrop";
import { usePlanetAssets } from "./usePlanetTextures";

const SUN = new THREE.Vector3(-0.5, 0.4, 0.86).normalize();

type Props = {
  slotRef: RefObject<HTMLElement>;
  labelsRef: RefObject<HTMLElement>;
  small: boolean;
  reducedMotion: boolean;
  onReady: () => void;
  onFail: () => void;
  onSelect: (id: string, newTab?: boolean) => void;
};

function Contents({ small, reducedMotion, onReady, onFail, ...globe }: Props) {
  const assets = usePlanetAssets(small, onFail);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!assets) return;
    invalidate();
    const frame = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(frame);
  }, [assets, invalidate, onReady]);

  useEffect(() => {
    // three restores a lost context by itself. Until then the static version is shown.
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onFail);
    canvas.addEventListener("webglcontextrestored", onReady);
    return () => {
      canvas.removeEventListener("webglcontextlost", onFail);
      canvas.removeEventListener("webglcontextrestored", onReady);
    };
  }, [gl, onFail, onReady]);

  if (!assets) return null;
  const animate = !reducedMotion;
  return (
    <>
      <directionalLight position={SUN} intensity={3.2} />
      <ambientLight intensity={0.12} />
      <SpaceBackdrop sky={assets.textures.sky} small={small} animate={animate} />
      <Asteroids small={small} animate={animate} />
      {animate && <ShootingStars />}
      <Globe assets={assets} sun={SUN} animate={animate} {...globe} />
    </>
  );
}

export default function UniverseScene(props: Props) {
  const maxDpr = props.small ? 1.5 : 1.75;
  const [dpr, setDpr] = useState(maxDpr);

  return (
    <Canvas
      flat
      dpr={[1, dpr]}
      frameloop={props.reducedMotion ? "demand" : "always"}
      camera={{ position: [0, 0, CAMERA_DISTANCE], fov: CAMERA_FOV, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr)} flipflops={2} onFallback={() => setDpr(1)} />
      <Contents {...props} />
    </Canvas>
  );
}

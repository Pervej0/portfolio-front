"use client";

import { type RefObject, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import CameraRig, { CAMERA_DISTANCE, CAMERA_FOV } from "./CameraRig";
import Planet from "./Planet";
import ShootingStars from "./ShootingStars";
import SpaceBackdrop from "./SpaceBackdrop";
import { usePlanetTextures } from "./usePlanetTextures";

const SUN = new THREE.Vector3(-0.62, 0.42, 0.72).normalize();

type Props = {
  slotRef: RefObject<HTMLElement>;
  small: boolean;
  reducedMotion: boolean;
  visible: boolean;
  onReady: () => void;
  onFail: () => void;
};

function Contents({ slotRef, small, reducedMotion, onReady, onFail }: Omit<Props, "visible">) {
  const textures = usePlanetTextures(small, onFail);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!textures) return;
    invalidate();
    const frame = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(frame);
  }, [textures, invalidate, onReady]);

  useEffect(() => {
    // three restores a lost context by itself. Until then the poster is shown.
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onFail);
    canvas.addEventListener("webglcontextrestored", onReady);
    return () => {
      canvas.removeEventListener("webglcontextlost", onFail);
      canvas.removeEventListener("webglcontextrestored", onReady);
    };
  }, [gl, onFail, onReady]);

  const animate = !reducedMotion;
  return (
    <>
      <CameraRig slotRef={slotRef} animate={animate} />
      <SpaceBackdrop small={small} animate={animate} />
      {animate && <ShootingStars />}
      {textures && <Planet textures={textures} sun={SUN} animate={animate} />}
    </>
  );
}

export default function UniverseScene({ visible, ...props }: Props) {
  const maxDpr = props.small ? 1.5 : 1.75;
  const [dpr, setDpr] = useState(maxDpr);

  return (
    <Canvas
      flat
      dpr={[1, dpr]}
      frameloop={!visible ? "never" : props.reducedMotion ? "demand" : "always"}
      camera={{ position: [0, 0, CAMERA_DISTANCE], fov: CAMERA_FOV, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      // The canvas never captures scrolling or clicks in this phase.
      style={{ pointerEvents: "none" }}
    >
      {/* Same colour as .universe-hero, so the canvas has no visible edge. */}
      <color attach="background" args={["#03060d"]} />
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr)} flipflops={2} onFallback={() => setDpr(1)} />
      <Contents {...props} />
    </Canvas>
  );
}

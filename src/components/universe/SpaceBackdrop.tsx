"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { starsFragment, starsVertex } from "./shaders";

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Layer = { count: number; seed: number; dust?: boolean };

function buildLayer({ count, seed, dust }: Layer) {
  const rand = seededRandom(seed);
  const position = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const tint = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  const p = new THREE.Vector3();
  const bandAxis = new THREE.Vector3(0.45, 0.85, 0.28).normalize();

  for (let i = 0; i < count; i++) {
    if (dust) {
      p.set((rand() - 0.5) * 9, (rand() - 0.5) * 5, (rand() - 0.5) * 4);
    } else {
      p.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
      // A third of the stars gather toward one plane, like the Milky Way seen edge-on.
      if (i % 3 === 0) p.addScaledVector(bandAxis, -p.dot(bandAxis) * 0.86).normalize();
      p.multiplyScalar(60);
    }
    p.toArray(position, i * 3);
    const bright = rand();
    size[i] = dust ? 1.2 + rand() * 1.4 : 1 + Math.pow(bright, 9) * 2.6 + rand() * 0.5;
    const warmth = rand();
    const level = dust ? 0.5 : 0.34 + Math.pow(bright, 3) * 0.66;
    tint.set([level * (0.8 + warmth * 0.2), level * 0.92, level * (1.05 - warmth * 0.25)], i * 3);
    phase[i] = rand() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geometry.setAttribute("aTint", new THREE.BufferAttribute(tint, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  const material = new THREE.ShaderMaterial({
    vertexShader: starsVertex,
    fragmentShader: starsFragment,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uDrift: { value: dust ? 0.12 : 0 },
      uOpacity: { value: dust ? 0.5 : 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return { geometry, material };
}

export default function SpaceBackdrop({ small, animate }: { small: boolean; animate: boolean }) {
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const layers = useMemo(
    () => [
      buildLayer({ count: small ? 1400 : 3200, seed: 71 }),
      buildLayer({ count: small ? 90 : 200, seed: 313, dust: true }),
    ],
    [small]
  );

  useEffect(
    () => () =>
      layers.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      }),
    [layers]
  );

  useFrame((_, delta) => {
    layers.forEach(({ material }) => {
      material.uniforms.uPixelRatio.value = pixelRatio;
      if (animate) material.uniforms.uTime.value += Math.min(delta, 0.1);
    });
  });

  return (
    <>
      {layers.map(({ geometry, material }, i) => (
        <points key={i} geometry={geometry} material={material} frustumCulled={false} />
      ))}
    </>
  );
}

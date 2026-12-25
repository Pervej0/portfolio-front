"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { skyFragment, skyVertex, starsFragment, starsVertex } from "./shaders";

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const DUST_BOX = new THREE.Vector3(9, 5, 5);
const DUST_STREAM = new THREE.Vector3(-0.11, -0.035, 0.05);

type Layer = { count: number; seed: number; dust?: boolean };

function buildLayer({ count, seed, dust }: Layer) {
  const rand = seededRandom(seed);
  const position = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const tint = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  const p = new THREE.Vector3();
  const bandAxis = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < count; i++) {
    if (dust) {
      p.set((rand() - 0.5) * DUST_BOX.x, (rand() - 0.5) * DUST_BOX.y, (rand() - 0.5) * DUST_BOX.z);
    } else {
      p.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
      // A third of the stars gather along the Milky Way image.
      if (i % 3 === 0) p.addScaledVector(bandAxis, -p.dot(bandAxis) * 0.8).normalize();
      p.multiplyScalar(60);
    }
    p.toArray(position, i * 3);
    const bright = rand();
    size[i] = dust ? 1.3 + rand() * 1.9 : 1 + Math.pow(bright, 9) * 2.6 + rand() * 0.5;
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
      uDrift: { value: dust ? 0.08 : 0 },
      uStream: { value: DUST_STREAM },
      uBox: { value: dust ? DUST_BOX : new THREE.Vector3() },
      uOpacity: { value: dust ? 0.75 : 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return { geometry, material };
}

type Props = { sky: THREE.Texture; small: boolean; animate: boolean };

/** Milky Way, stars and dust. The far sky turns slowly while the dust streams by. */
export default function SpaceBackdrop({ sky, small, animate }: Props) {
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const far = useRef<THREE.Group>(null);
  const [stars, dust] = useMemo(
    () => [
      buildLayer({ count: small ? 2200 : 5200, seed: 71 }),
      buildLayer({ count: small ? 140 : 320, seed: 313, dust: true }),
    ],
    [small]
  );
  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        uniforms: { uSky: { value: sky } },
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [sky]
  );

  useEffect(
    () => () => {
      [stars, dust].forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
    },
    [stars, dust]
  );
  useEffect(() => () => skyMaterial.dispose(), [skyMaterial]);

  useFrame((_, delta) => {
    const step = animate ? Math.min(delta, 0.1) : 0;
    [stars, dust].forEach(({ material }) => {
      material.uniforms.uPixelRatio.value = pixelRatio;
      material.uniforms.uTime.value += step;
    });
    if (far.current) far.current.rotation.y -= step * 0.006;
  });

  return (
    <>
      <group rotation={[0.05, 0, 0.62]}>
        <group ref={far} rotation={[0, 0.9, 0]}>
          <mesh material={skyMaterial} renderOrder={-2}>
            <sphereGeometry args={[70, 48, 24]} />
          </mesh>
          <points geometry={stars.geometry} material={stars.material} frustumCulled={false} renderOrder={-1} />
        </group>
      </group>
      <points geometry={dust.geometry} material={dust.material} frustumCulled={false} />
    </>
  );
}

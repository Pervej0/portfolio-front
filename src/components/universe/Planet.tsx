"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PlanetTextures } from "./usePlanetTextures";
import { atmosphereFragment, atmosphereVertex, planetFragment, planetVertex } from "./shaders";

/** One turn in about 90 seconds. */
const ROTATION_SPEED = (Math.PI * 2) / 90;
/** Turns the Experience landmass (longitude 0) toward the visitor at load. */
const OPENING_ANGLE = -Math.PI / 2 + 0.15;
const AXIAL_TILT = 0.22;

type Props = { textures: PlanetTextures; sun: THREE.Vector3; animate: boolean };

export default function Planet({ textures, sun, animate }: Props) {
  const spin = useRef<THREE.Group>(null);

  const [surface, atmosphere] = useMemo(() => {
    const image = textures.height.image as { width: number; height: number };
    return [
      new THREE.ShaderMaterial({
        vertexShader: planetVertex,
        fragmentShader: planetFragment,
        uniforms: {
          uColor: { value: textures.color },
          uHeight: { value: textures.height },
          uClouds: { value: textures.clouds },
          uLights: { value: textures.lights },
          uSun: { value: sun },
          uTexel: { value: new THREE.Vector2(1 / image.width, 1 / image.height) },
          uCloudShift: { value: 0 },
        },
      }),
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: { uSun: { value: sun } },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ];
  }, [textures, sun]);

  useEffect(
    () => () => {
      surface.dispose();
      atmosphere.dispose();
    },
    [surface, atmosphere]
  );

  useFrame((_, delta) => {
    if (!animate || !spin.current) return;
    // Clamped so the globe does not jump after the tab was in the background.
    const step = Math.min(delta, 0.1);
    spin.current.rotation.y += step * ROTATION_SPEED;
    surface.uniforms.uCloudShift.value = (surface.uniforms.uCloudShift.value - step * 0.0006 + 1) % 1;
  });

  return (
    <>
      <group rotation={[0.1, 0, -AXIAL_TILT]}>
        <group ref={spin} rotation={[0, OPENING_ANGLE, 0]}>
          <mesh material={surface}>
            <sphereGeometry args={[1, 128, 64]} />
          </mesh>
        </group>
      </group>
      <mesh material={atmosphere}>
        <sphereGeometry args={[1.22, 64, 32]} />
      </mesh>
    </>
  );
}

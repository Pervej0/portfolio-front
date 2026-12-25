"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { streakFragment, streakVertex } from "./shaders";

const POOL = 3;
const DURATION = 1.1;
const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Three reused streaks far behind the planet. One crosses the view every few seconds. */
export default function ShootingStars() {
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const streaks = useMemo(
    () =>
      Array.from({ length: POOL }, (_, i) => ({
        wait: 1.5 + i * 4,
        age: -1,
        from: new THREE.Vector3(),
        heading: new THREE.Vector3(),
        material: new THREE.ShaderMaterial({
          vertexShader: streakVertex,
          fragmentShader: streakFragment,
          uniforms: { uOpacity: { value: 0 } },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      })),
    []
  );

  useEffect(() => () => streaks.forEach((s) => s.material.dispose()), [streaks]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1);
    streaks.forEach((s, i) => {
      const mesh = meshes.current[i];
      if (!mesh) return;
      if (s.age < 0) {
        s.wait -= step;
        if (s.wait > 0) return;
        const side = Math.random() < 0.5 ? -1 : 1;
        const angle = side < 0 ? between(-0.6, -0.25) : Math.PI + between(0.25, 0.6);
        s.from.set(side * between(1, 9), between(2.5, 6.5), -13);
        s.heading.set(Math.cos(angle), Math.sin(angle), 0);
        mesh.rotation.z = angle;
        mesh.visible = true;
        s.age = 0;
      }
      s.age += step;
      const t = s.age / DURATION;
      if (t >= 1) {
        s.age = -1;
        s.wait = between(7, 15);
        mesh.visible = false;
        return;
      }
      mesh.position.copy(s.from).addScaledVector(s.heading, t * 9);
      s.material.uniforms.uOpacity.value = Math.sin(Math.PI * t) * 0.8;
    });
  });

  return (
    <>
      {streaks.map((s, i) => (
        <mesh key={i} ref={(m) => void (meshes.current[i] = m)} material={s.material} visible={false}>
          <planeGeometry args={[2.6, 0.035]} />
        </mesh>
      ))}
    </>
  );
}

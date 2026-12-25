"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Small rocks drifting around the globe on a loose, tilted ring. One draw call. */
export default function Asteroids({ small, animate }: { small: boolean; animate: boolean }) {
  const count = small ? 16 : 34;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const time = useRef(0);

  const geometry = useMemo(() => {
    const rock = new THREE.IcosahedronGeometry(1, 2);
    const position = rock.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      // Same direction gives the same bump, so shared corners stay joined.
      const bump = 0.86 + 0.16 * Math.sin(v.x * 4.1 + v.y * 2.7) * Math.cos(v.z * 3.7 + v.x) + 0.05 * Math.sin(v.y * 7.3);
      v.multiplyScalar(bump).toArray(position.array as Float32Array, i * 3);
    }
    rock.computeVertexNormals();
    return rock;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const rocks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (k: number) => THREE.MathUtils.seededRandom(i * 31 + k + 7);
        return {
          angle: r(1) * Math.PI * 2,
          distance: 1.55 + Math.pow(r(2), 1.4) * 1.7,
          height: (r(3) - 0.5) * 0.5,
          speed: 0.02 + r(4) * 0.022,
          size: 0.005 + Math.pow(r(5), 4) * 0.017,
          axis: new THREE.Vector3(r(6) - 0.5, r(7) - 0.5, r(8) - 0.5).normalize(),
          tumble: 0.15 + r(9) * 0.5,
        };
      }),
    [count]
  );
  const helper = useMemo(() => new THREE.Object3D(), []);

  const position = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }, delta) => {
    if (!mesh.current) return;
    if (animate) time.current += Math.min(delta, 0.1);
    const t = time.current;
    rocks.forEach((rock, i) => {
      const a = rock.angle + t * rock.speed;
      helper.position.set(Math.cos(a) * rock.distance, rock.height, Math.sin(a) * rock.distance);
      helper.quaternion.setFromAxisAngle(rock.axis, t * rock.tumble + i);
      // Rocks fade away before the camera could run into one.
      const near = mesh.current!.localToWorld(position.copy(helper.position)).distanceTo(camera.position);
      helper.scale.setScalar(rock.size * THREE.MathUtils.smoothstep(near, 0.5, 1.6));
      helper.updateMatrix();
      mesh.current!.setMatrixAt(i, helper.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group rotation={[0.32, 0, -0.24]}>
      <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color="#7c736b" roughness={1} flatShading />
      </instancedMesh>
    </group>
  );
}

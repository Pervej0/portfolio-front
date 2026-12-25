"use client";

import { type RefObject, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export const CAMERA_DISTANCE = 5;
export const CAMERA_FOV = 32;
/** About 2 degrees of movement at the most. */
const DRIFT = 0.17;

type Props = { slotRef: RefObject<HTMLElement>; animate: boolean };

/**
 * Lines the planet up with an ordinary HTML element, so CSS alone decides where the planet sits
 * at every screen size and the static poster occupies exactly the same place.
 */
export default function CameraRig({ slotRef, animate }: Props) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const canvas = useThree((state) => state.gl.domElement);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const align = () => {
      const box = slot.getBoundingClientRect();
      const frame = canvas.getBoundingClientRect();
      const silhouette = Math.tan(Math.asin(1 / CAMERA_DISTANCE)) / Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
      camera.zoom = box.width / (size.height * silhouette);
      const dx = box.left + box.width / 2 - (frame.left + frame.width / 2);
      const dy = box.top + box.height / 2 - (frame.top + frame.height / 2);
      camera.setViewOffset(size.width, size.height, -dx, -dy, size.width, size.height);
      camera.updateProjectionMatrix();
      invalidate();
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(slot);
    return () => observer.disconnect();
  }, [camera, canvas, invalidate, size, slotRef]);

  useEffect(() => {
    if (!animate || !window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [animate]);

  useFrame((_, delta) => {
    const ease = 1 - Math.exp(-Math.min(delta, 0.1) * 1.8);
    camera.position.x += (pointer.current.x * DRIFT - camera.position.x) * ease;
    camera.position.y += (-pointer.current.y * DRIFT - camera.position.y) * ease;
    camera.position.z = CAMERA_DISTANCE;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

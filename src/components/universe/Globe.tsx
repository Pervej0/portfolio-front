"use client";

import { type RefObject, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { modules } from "@/content/modules";
import { useGlobeStore } from "@/store/useGlobeStore";
import type { PlanetAssets } from "./usePlanetTextures";
import { atmosphereFragment, atmosphereVertex, planetFragment, planetVertex } from "./shaders";

export const CAMERA_DISTANCE = 5;
export const CAMERA_FOV = 32;

/** One turn in about 75 seconds. */
const SPIN = (Math.PI * 2) / 75;
/** Opening view: Experience and Projects side by side, Contact above them. */
const OPENING_LONGITUDE = -36;
const OPENING_PITCH = 0.2;
const MAX_PITCH = 1.4;
/** Scale of the globe on screen: 1 is the size of the CSS slot. */
const ZOOM = { arrive: 0.4, min: 0.65, max: 2.1, travel: 2.3 };
const DRAG_THRESHOLD = 6;

const yawFor = (longitude: number) => -Math.PI / 2 - THREE.MathUtils.degToRad(longitude);
/** Shortest signed turn from one angle to another. */
const turn = (from: number, to: number) => THREE.MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;
/** Camera distance at which the globe appears `scale` times as large as at CAMERA_DISTANCE. */
const distanceFor = (scale: number) => Math.sqrt(1 + (CAMERA_DISTANCE ** 2 - 1) / scale ** 2);
const approach = (rate: number, step: number) => 1 - Math.exp(-rate * step);

type Props = {
  assets: PlanetAssets;
  sun: THREE.Vector3;
  slotRef: RefObject<HTMLElement>;
  labelsRef: RefObject<HTMLElement>;
  animate: boolean;
  onSelect: (id: string, newTab?: boolean) => void;
};

export default function Globe({ assets, sun, slotRef, labelsRef, animate, onSelect }: Props) {
  const { textures, map } = assets;
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const canvas = useThree((s) => s.gl.domElement);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  const drift = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const motion = useRef({
    yaw: yawFor(OPENING_LONGITUDE),
    pitch: OPENING_PITCH,
    speed: SPIN,
    fling: 0,
    dragging: false,
    scale: animate ? ZOOM.arrive : 1,
    zoom: 1,
    radius: 300,
    /** Slot center, measured from the middle of the canvas. */
    slotX: 0,
    slotY: 0,
    /** Where the globe goes while the introduction is open. */
    asideX: 0,
    asideY: 0,
    asideScale: 1,
    aside: 0,
    lookX: 0,
    lookY: 0,
    time: 0,
    pointerX: 0,
    pointerY: 0,
  });

  const [surface, atmosphere] = useMemo(() => {
    const relief = textures.height.image as { width: number; height: number };
    return [
      new THREE.ShaderMaterial({
        vertexShader: planetVertex,
        fragmentShader: planetFragment,
        uniforms: {
          uColor: { value: textures.color },
          uHeight: { value: textures.height },
          uClouds: { value: textures.clouds },
          uLights: { value: textures.lights },
          uModules: { value: textures.modules },
          uCoast: { value: textures.coast },
          uSun: { value: sun },
          uTexel: { value: new THREE.Vector2(1 / relief.width, 1 / relief.height) },
          uCloudShift: { value: 0 },
          uActive: { value: 0 },
          uGlow: { value: 0 },
        },
      }),
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        uniforms: { uSun: { value: sun }, uCenter: { value: new THREE.Vector3() } },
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

  // CSS decides where the planet sits: the camera lines it up with the slot element.
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const align = () => {
      const box = slot.getBoundingClientRect();
      const frame = canvas.getBoundingClientRect();
      const silhouette = Math.tan(Math.asin(1 / CAMERA_DISTANCE)) / Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
      const m = motion.current;
      camera.zoom = box.width / (size.height * silhouette);
      m.radius = box.width / 2;
      m.slotX = box.left + box.width / 2 - (frame.left + frame.width / 2);
      m.slotY = box.top + box.height / 2 - (frame.top + frame.height / 2);

      // The free area beside the introduction, or below it on upright screens.
      const intro = document.getElementById("intro-panel")?.getBoundingClientRect();
      if (intro) {
        const upright = frame.height > frame.width;
        const left = upright ? frame.left : intro.right + 24;
        const top = upright ? intro.bottom + 16 : frame.top;
        const right = frame.right - (upright ? 0 : 72);
        const bottom = frame.bottom - (upright ? 76 : 0);
        m.asideX = (left + right) / 2 - (frame.left + frame.width / 2);
        m.asideY = (top + bottom) / 2 - (frame.top + frame.height / 2);
        m.asideScale = THREE.MathUtils.clamp((Math.min(right - left, bottom - top) / box.width) * 0.94, 0.3, 1);
      }
      invalidate();
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(slot);
    const panel = document.getElementById("intro-panel");
    if (panel) observer.observe(panel);
    return () => observer.disconnect();
  }, [camera, canvas, invalidate, size, slotRef]);

  // Hover, click and drag. One ray against one sphere, then a lookup in the module map.
  useEffect(() => {
    const m = motion.current;
    const store = useGlobeStore.getState;
    const ray = new THREE.Raycaster();
    const sphere = new THREE.Sphere(new THREE.Vector3(), 1);
    const point = new THREE.Vector3();
    let start: { x: number; y: number; id: string | null } | null = null;
    let last = { x: 0, y: 0, t: 0 };
    const touches = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const spread = () => {
      const [a, b] = Array.from(touches.values());
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const zoomBy = (factor: number) => {
      if (store().selected) return;
      m.zoom = THREE.MathUtils.clamp(m.zoom * factor, ZOOM.min, ZOOM.max);
      invalidate();
    };

    const landAt = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
      ray.setFromCamera(ndc, camera);
      drift.current?.getWorldPosition(sphere.center);
      if (!spin.current || !ray.ray.intersectSphere(sphere, point)) return null;
      return map.moduleAt(spin.current.worldToLocal(point));
    };
    const hover = (id: string | null) => {
      store().setHovered(id);
      canvas.style.cursor = id ? "pointer" : "grab";
      invalidate();
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || store().selected) return;
      if (e.pointerType === "touch") {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size === 2) {
          // A second finger turns the gesture into a zoom.
          pinch = spread();
          start = null;
          m.dragging = false;
          m.fling = 0;
          return hover(null);
        }
      }
      start = { x: e.clientX, y: e.clientY, id: landAt(e) };
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
      m.fling = 0;
      canvas.setPointerCapture(e.pointerId);
      if (e.pointerType !== "mouse") hover(start.id);
    };
    const onMove = (e: PointerEvent) => {
      if (store().selected) return;
      if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) {
        const now = spread();
        zoomBy(now / Math.max(pinch, 1));
        pinch = now;
        return;
      }
      if (!start) return e.pointerType === "mouse" ? hover(landAt(e)) : undefined;
      if (!m.dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) < DRAG_THRESHOLD) return;
      m.dragging = true;
      store().setHovered(null);
      store().setFocused(null);
      canvas.style.cursor = "grabbing";
      const now = performance.now();
      const reach = m.radius * m.scale;
      const dYaw = (e.clientX - last.x) / reach;
      m.yaw += dYaw;
      m.pitch = THREE.MathUtils.clamp(m.pitch + (e.clientY - last.y) / reach, -MAX_PITCH, MAX_PITCH);
      m.fling = THREE.MathUtils.clamp((dYaw / Math.max(now - last.t, 8)) * 1000, -4, 4);
      last = { x: e.clientX, y: e.clientY, t: now };
      invalidate();
    };
    const onUp = (e: PointerEvent) => {
      touches.delete(e.pointerId);
      if (!start) return;
      const pressed = start.id;
      const dragged = m.dragging;
      start = null;
      m.dragging = false;
      if (!animate || performance.now() - last.t > 80) m.fling = 0;
      if (!dragged && e.type === "pointerup" && pressed) return onSelect(pressed, e.ctrlKey || e.metaKey);
      hover(e.pointerType === "mouse" ? landAt(e) : null);
    };
    const onLeave = () => !start && hover(null);
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      m.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      m.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Trackpad pinches arrive as ctrl + wheel with small steps. Lines and pages are converted to pixels.
      const pixels = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1);
      zoomBy(Math.exp(-THREE.MathUtils.clamp(pixels, -240, 240) * (e.ctrlKey ? 0.012 : 0.0016)));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "+" || e.key === "=") zoomBy(1.25);
      else if (e.key === "-") zoomBy(0.8);
      else if (e.key === "0") zoomBy(1 / m.zoom);
    };

    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onPointer, { passive: true });
    const unsubscribe = useGlobeStore.subscribe(() => invalidate());
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onPointer);
      unsubscribe();
    };
  }, [animate, camera, canvas, invalidate, map, onSelect]);

  const scratch = useMemo(() => ({ normal: new THREE.Vector3(), world: new THREE.Vector3(), view: new THREE.Vector3() }), []);

  useFrame((_, delta) => {
    if (!drift.current || !tilt.current || !spin.current) return;
    const m = motion.current;
    const { hovered, focused, selected, intro } = useGlobeStore.getState();
    const step = Math.min(delta, 0.1);
    const target = selected ?? focused;
    const center = target && map.centers.get(target);

    if (center) {
      const yaw = Math.atan2(-center.x, center.z);
      const pitch = Math.asin(center.y);
      const ease = animate ? approach(selected ? 5 : 3.5, step) : 1;
      m.yaw += turn(m.yaw, yaw) * ease;
      m.pitch += (pitch - m.pitch) * ease;
      m.speed = 0;
      m.fling = 0;
    } else if (animate && !m.dragging) {
      // Holds still under the pointer, so a land never moves away from a click.
      m.speed += ((hovered ? 0 : SPIN / Math.max(1, m.scale)) - m.speed) * approach(hovered ? 9 : 1.6, step);
      m.fling *= Math.exp(-2.4 * step);
      m.yaw += (m.speed + (hovered ? 0 : m.fling)) * step;
      m.pitch += (OPENING_PITCH - m.pitch) * approach(hovered ? 0 : 0.05, step);
    }

    if (animate) {
      m.time += step;
      // A slow weightless float. It fades out while travelling to a land.
      const float = selected ? 1 - approach(4, step) : 1;
      drift.current.position.set(Math.sin(m.time * 0.23) * 0.035 * float, Math.sin(m.time * 0.31) * 0.028 * float, 0);
      surface.uniforms.uCloudShift.value = (surface.uniforms.uCloudShift.value - step * 0.0008 + 1) % 1;
    }

    // Zoom is a real flight: the camera moves closer, the stars keep their distance.
    const ease = (rate: number) => (animate ? approach(rate, step) : 1);
    m.aside += ((intro && !selected ? 1 : 0) - m.aside) * ease(3.4);
    const wanted = selected && animate ? Math.max(ZOOM.travel, m.zoom) : m.zoom * THREE.MathUtils.lerp(1, m.asideScale, m.aside);
    m.scale += (wanted - m.scale) * ease(selected ? 3.2 : m.time < 2.5 ? 1.9 : 5);
    const distance = distanceFor(m.scale);

    // The view turns freely with the mouse, but never so far that the globe leaves the screen:
    // up close it looks around the globe, from afar the globe moves within the free space.
    const reach = m.radius * m.scale;
    const range = (half: number) => Math.max((half - reach) * 0.34, reach - half * 0.85, 0);
    if (animate && !m.dragging && !(hovered && reach < size.height / 2)) {
      const calm = selected ? 0 : 1 - m.aside * 0.95;
      m.lookX += (-m.pointerX * range(size.width / 2) * calm - m.lookX) * approach(3, step);
      m.lookY += (-m.pointerY * range(size.height / 2) * calm - m.lookY) * approach(3, step);
      camera.position.x += (m.pointerX * 0.075 * distance - camera.position.x) * approach(2.2, step);
      camera.position.y += (-m.pointerY * 0.075 * distance - camera.position.y) * approach(2.2, step);
    }
    camera.position.z = distance;
    camera.lookAt(0, 0, 0);
    const offsetX = THREE.MathUtils.lerp(m.slotX, m.asideX, m.aside) + m.lookX;
    const offsetY = THREE.MathUtils.lerp(m.slotY, m.asideY, m.aside) + m.lookY;
    camera.setViewOffset(size.width, size.height, -offsetX, -offsetY, size.width, size.height);

    tilt.current.rotation.x = m.pitch;
    spin.current.rotation.y = m.yaw;
    drift.current.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    atmosphere.uniforms.uCenter.value.copy(drift.current.position);

    const lit = selected ?? hovered ?? focused;
    if (lit) surface.uniforms.uActive.value = modules.find((x) => x.id === lit)?.mapIndex ?? 0;
    const glow = surface.uniforms.uGlow;
    glow.value += ((lit ? 1 : 0) - glow.value) * (animate ? approach(lit ? 9 : 5, step) : 1);

    // Names are HTML, placed over the middle of each land and hidden on the far side.
    const { normal, world, view } = scratch;
    const labelSize = THREE.MathUtils.clamp(m.scale ** 0.6, 0.78, 1.5);
    labelsRef.current?.querySelectorAll<HTMLElement>("[data-module]").forEach((label) => {
      const c = map.centers.get(label.dataset.module ?? "");
      if (!c || !spin.current) return;
      world.copy(c).applyMatrix4(spin.current.matrixWorld);
      normal.copy(world).sub(drift.current!.position);
      const facing = normal.dot(view.copy(camera.position).sub(world).normalize());
      const opacity = THREE.MathUtils.smoothstep(facing, 0.12, 0.38) * THREE.MathUtils.smoothstep(m.scale, 0.42, 0.62);
      // Near the edge of the globe, the name slides toward the visible part of its land.
      normal.z += 0.34 * (1 - Math.max(0, facing));
      world.copy(normal.normalize()).add(drift.current!.position);
      world.project(camera);
      const x = ((world.x + 1) / 2) * size.width;
      const y = ((1 - world.y) / 2) * size.height;
      label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${((0.72 + 0.28 * Math.min(1, facing * 1.15)) * labelSize).toFixed(3)})`;
      label.style.opacity = opacity.toFixed(3);
    });
  });

  return (
    <group ref={drift}>
      <group ref={tilt}>
        <group ref={spin}>
          <mesh material={surface}>
            <sphereGeometry args={[1, 128, 64]} />
          </mesh>
        </group>
      </group>
      <mesh material={atmosphere}>
        <sphereGeometry args={[1.22, 64, 32]} />
      </mesh>
    </group>
  );
}

import * as THREE from "three";
import { modules } from "@/content/modules";

/** Reads planet-modules.png on the CPU: which module owns a point, and where each land's middle is. */
export type ModuleMap = {
  moduleAt: (localPoint: THREE.Vector3) => string | null;
  centers: Map<string, THREE.Vector3>;
};

const byIndex = new Map(modules.map((m) => [m.mapIndex, m.id]));

export function readModuleMap(image: HTMLImageElement): ModuleMap {
  const { width, height } = image;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("2D canvas is unavailable");
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, width, height).data;
  // mapIndex * 32 on land, + 16 on the water around it.
  const idAt = (x: number, y: number) => {
    const value = pixels[(y * width + x) * 4];
    return value % 32 < 8 || value % 32 > 24 ? (byIndex.get(Math.round(value / 32)) ?? null) : null;
  };

  const centers = new Map<string, THREE.Vector3>();
  const direction = new THREE.Vector3();
  for (let y = 2; y < height; y += 4) {
    const phi = ((y + 0.5) / height) * Math.PI;
    for (let x = 2; x < width; x += 4) {
      const id = idAt(x, y);
      if (!id) continue;
      const theta = ((x + 0.5) / width) * Math.PI * 2;
      direction.set(-Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
      const sum = centers.get(id) ?? centers.set(id, new THREE.Vector3()).get(id)!;
      sum.addScaledVector(direction, Math.sin(phi));
    }
  }
  centers.forEach((c) => c.normalize());

  return {
    centers,
    moduleAt: (p) => {
      const u = (Math.atan2(p.z, -p.x) / (Math.PI * 2) + 1) % 1;
      const v = Math.acos(THREE.MathUtils.clamp(p.y / p.length(), -1, 1)) / Math.PI;
      return idAt(Math.min(width - 1, Math.floor(u * width)), Math.min(height - 1, Math.floor(v * height)));
    },
  };
}

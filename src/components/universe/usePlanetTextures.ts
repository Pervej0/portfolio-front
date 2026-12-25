"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { type ModuleMap, readModuleMap } from "./moduleMap";

export type PlanetTextures = Record<"color" | "height" | "clouds" | "lights" | "modules" | "coast" | "sky", THREE.Texture>;
export type PlanetAssets = { textures: PlanetTextures; map: ModuleMap };

/** Loads the planet images and releases their GPU memory on unmount. */
export function usePlanetAssets(small: boolean, onError: () => void) {
  const [assets, setAssets] = useState<PlanetAssets | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const size = small ? "-sm" : "";
    const load = async (file: string, srgb = false) => {
      const texture = await loader.loadAsync(`/universe/${file}`);
      texture.wrapS = THREE.RepeatWrapping;
      texture.anisotropy = small ? 2 : 8;
      if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    const pending = [
      load(`planet-color${size}.webp`, true),
      load(`planet-height${size}.webp`),
      load("planet-clouds.webp"),
      load("planet-lights.webp"),
      load("planet-modules.png"),
      load("planet-coast.webp"),
      load("sky.webp", true),
    ];
    Promise.all(pending)
      .then(([color, height, clouds, lights, modules, coast, sky]) => {
        if (cancelled) return;
        // Module ids must never be blended with their neighbours.
        modules.minFilter = modules.magFilter = THREE.NearestFilter;
        modules.generateMipmaps = false;
        const map = readModuleMap(modules.image as HTMLImageElement);
        setAssets({ textures: { color, height, clouds, lights, modules, coast, sky }, map });
      })
      .catch(() => {
        if (!cancelled) onError();
      });

    return () => {
      cancelled = true;
      setAssets(null);
      pending.forEach((p) => p.then((t) => t.dispose()).catch(() => undefined));
    };
  }, [small, onError]);

  return assets;
}

"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";

export type PlanetTextures = Record<"color" | "height" | "clouds" | "lights", THREE.Texture>;

/** Loads the planet images and releases their GPU memory on unmount. */
export function usePlanetTextures(small: boolean, onError: () => void) {
  const [textures, setTextures] = useState<PlanetTextures | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const size = small ? "-sm" : "";
    const load = async (name: string, srgb = false) => {
      const texture = await loader.loadAsync(`/universe/${name}.webp`);
      texture.wrapS = THREE.RepeatWrapping;
      texture.anisotropy = small ? 2 : 8;
      if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    const pending = [
      load(`planet-color${size}`, true),
      load(`planet-height${size}`),
      load("planet-clouds"),
      load("planet-lights"),
    ];
    Promise.all(pending)
      .then(([color, height, clouds, lights]) => {
        if (!cancelled) setTextures({ color, height, clouds, lights });
      })
      .catch(() => {
        if (!cancelled) onError();
      });

    return () => {
      cancelled = true;
      setTextures(null);
      pending.forEach((p) => p.then((t) => t.dispose()).catch(() => undefined));
    };
  }, [small, onError]);

  return textures;
}

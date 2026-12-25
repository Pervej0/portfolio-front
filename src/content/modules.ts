import data from "./modules.json";

export type PortfolioModule = {
  id: string;
  /** Position in planet-modules.png: pixel value = mapIndex * 32. */
  mapIndex: number;
  name: string;
  summary: string;
  /** Null until a page or section exists for the module. */
  href: string | null;
  /** Percent of the planet's land, which expresses the module's importance. */
  landShare: number;
  lat: number;
  lon: number;
};

/** Also read by scripts/generate-planet.mjs. Rerun it after changing landShare, lat or lon. */
export const modules: PortfolioModule[] = data;

import data from "./modules.json";

export type PortfolioModule = {
  id: string;
  /** Identifies the land in planet-modules.png. */
  mapIndex: number;
  /** Name written on the land. */
  name: string;
  /** Heading of the module's page. */
  title: string;
  summary: string;
  href: string;
  /** Percent of the planet's land, which expresses the module's importance. */
  landShare: number;
  lat: number;
  lon: number;
};

/**
 * In the order a recruiter reads. Also used by scripts/generate-planet.mjs:
 * rerun it after changing landShare, lat or lon.
 */
export const modules: PortfolioModule[] = data;

export function getModule(id: string): PortfolioModule {
  const found = modules.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
}

import { create } from 'zustand';

export type SectionId = 'ORBIT' | 'SKILLS' | 'EXPERIENCE' | 'PROJECTS' | 'CONTACT';

export interface MarkerData {
  id: SectionId;
  title: string;
  city: string;
  lat: number;
  lon: number;
  position: [number, number, number];
}

interface UniverseStore {
  activeSection: SectionId;
  isZoomed: boolean;
  activeMarker: MarkerData | null;
  activeWorldPosition: [number, number, number] | null;
  selectSection: (marker: MarkerData, worldPos?: [number, number, number]) => void;
  resetToOrbit: () => void;
}

export const useUniverseStore = create<UniverseStore>((set) => ({
  activeSection: 'ORBIT',
  isZoomed: false,
  activeMarker: null,
  activeWorldPosition: null,
  selectSection: (marker, worldPos) =>
    set({
      activeSection: marker.id,
      isZoomed: true,
      activeMarker: marker,
      activeWorldPosition: worldPos || marker.position,
    }),
  resetToOrbit: () =>
    set({
      activeSection: 'ORBIT',
      isZoomed: false,
      activeMarker: null,
      activeWorldPosition: null,
    }),
}));

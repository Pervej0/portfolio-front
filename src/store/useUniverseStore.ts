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
  selectSection: (marker: MarkerData) => void;
  resetToOrbit: () => void;
}

export const useUniverseStore = create<UniverseStore>((set) => ({
  activeSection: 'ORBIT',
  isZoomed: false,
  activeMarker: null,
  selectSection: (marker) =>
    set({
      activeSection: marker.id,
      isZoomed: true,
      activeMarker: marker,
    }),
  resetToOrbit: () =>
    set({
      activeSection: 'ORBIT',
      isZoomed: false,
      activeMarker: null,
    }),
}));

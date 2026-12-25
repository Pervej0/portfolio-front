import { create } from "zustand";

type GlobeStore = {
  /** Land under the pointer, or whose label is hovered. */
  hovered: string | null;
  /** Label with keyboard focus: the globe turns to it. */
  focused: string | null;
  /** Land being travelled to, until the page changes. */
  selected: string | null;
  /** The introduction is open, so the globe moves aside. */
  intro: boolean;
  setHovered: (id: string | null) => void;
  setFocused: (id: string | null) => void;
  setSelected: (id: string | null) => void;
  setIntro: (open: boolean) => void;
};

/** Shared by the 3D scene and the HTML labels. The open page is never stored here: the URL is. */
export const useGlobeStore = create<GlobeStore>((set) => ({
  hovered: null,
  focused: null,
  selected: null,
  intro: false,
  setHovered: (hovered) => set((s) => (s.hovered === hovered ? s : { hovered })),
  setFocused: (focused) => set({ focused }),
  setSelected: (selected) => set({ selected }),
  setIntro: (intro) => set({ intro }),
}));

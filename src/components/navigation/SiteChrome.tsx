"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Hides the header and footer on the index page, where the globe is the whole experience. */
export default function SiteChrome({ children }: { children: ReactNode }) {
  return usePathname() === "/" ? null : <>{children}</>;
}

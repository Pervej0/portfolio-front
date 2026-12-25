import Link from "next/link";
import type { ReactNode } from "react";
import { getModule, modules } from "@/content/modules";

/** Shared frame of the module pages: a close view of the module's land, the content, then the next module. */
export default function ModulePage({ id, children }: { id: string; children: ReactNode }) {
  const current = getModule(id);
  const next = modules[(modules.indexOf(current) + 1) % modules.length];
  return (
    <main className="module-page">
      <div className="module-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/universe/land-${id}.webp`} alt="" className="module-land" />
        <div className="container module-heading">
          <h1>{current.title}</h1>
          <p>{current.summary}</p>
        </div>
      </div>
      <div className="container module-body">{children}</div>
      <nav aria-label="Continue" className="container module-next">
        <Link href="/">Back to the globe</Link>
        <Link href={next.href}>
          Next: <strong>{next.title}</strong>
        </Link>
      </nav>
    </main>
  );
}

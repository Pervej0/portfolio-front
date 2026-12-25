"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Component, type MouseEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { modules } from "@/content/modules";
import { useGlobeStore } from "@/store/useGlobeStore";

const UniverseScene = dynamic(() => import("./UniverseScene"), { ssr: false });

/** Length of the flight to a land before its page opens. */
const TRAVEL_MS = 850;

/** If the 3D code fails to load or crashes, the static version stays and every link still works. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * The index page: a live globe whose lands are the portfolio modules.
 * The labels are ordinary links, so keyboards, screen readers and the static version use the same ones.
 */
export default function UniverseIsland() {
  const router = useRouter();
  const slotRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLUListElement>(null);
  const [quality, setQuality] = useState<"full" | "small" | null>(null);
  const [status, setStatus] = useState<"loading" | "live" | "static">("loading");
  const reducedMotion = useReducedMotion();
  const { hovered, focused, selected, intro, setHovered, setFocused, setSelected, setIntro } = useGlobeStore();

  useEffect(() => {
    // Links from before the redesign.
    if (window.location.hash === "#contact") router.replace("/contact");
    if (supportsWebGL()) setQuality(window.matchMedia("(max-width: 1023px)").matches ? "small" : "full");
    else setStatus("static");
    return () => {
      setHovered(null);
      setFocused(null);
      setSelected(null);
      setIntro(false);
    };
  }, [router, setFocused, setHovered, setIntro, setSelected]);

  useEffect(() => {
    if (!selected) return;
    const href = modules.find((m) => m.id === selected)?.href ?? "/";
    const timer = window.setTimeout(() => router.push(href), reducedMotion ? 0 : TRAVEL_MS);
    return () => window.clearTimeout(timer);
  }, [selected, reducedMotion, router]);

  const onReady = useCallback(() => setStatus("live"), []);
  const onFail = useCallback(() => {
    // The static links have no scene positions.
    labelsRef.current?.querySelectorAll<HTMLElement>("[data-module]").forEach((label) => label.removeAttribute("style"));
    setStatus("static");
  }, []);

  const onSelect = useCallback(
    (id: string, newTab?: boolean) => {
      if (newTab) window.open(modules.find((m) => m.id === id)?.href, "_blank", "noopener");
      else setSelected(id);
    },
    [setSelected]
  );

  const onLabelClick = (event: MouseEvent, id: string) => {
    // New tab, new window and the static version use normal link behaviour.
    if (status !== "live" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setSelected(id);
  };

  return (
    <div className="universe" data-status={status} data-leaving={selected ? "" : undefined} data-intro={intro ? "" : undefined}>
      <div ref={slotRef} className="planet-slot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/universe/planet-poster.webp" alt="" className="planet-poster" />
      </div>
      {quality && (
        <div className="universe-canvas" aria-hidden="true">
          <SceneBoundary onError={onFail}>
            <UniverseScene
              slotRef={slotRef}
              labelsRef={labelsRef}
              small={quality === "small"}
              reducedMotion={reducedMotion}
              onReady={onReady}
              onFail={onFail}
              onSelect={onSelect}
            />
          </SceneBoundary>
        </div>
      )}
      <nav aria-label="Portfolio modules">
        <ul ref={labelsRef} className="land-labels">
          {modules.map(({ id, name, summary, href, landShare }) => (
            <li
              key={id}
              data-module={id}
              data-size={landShare > 20 ? "l" : landShare > 12 ? "m" : "s"}
              data-active={(selected ?? hovered ?? focused) === id ? "" : undefined}
            >
              <Link
                href={href}
                onClick={(event) => onLabelClick(event, id)}
                onFocus={(event) => event.currentTarget.matches(":focus-visible") && setFocused(id)}
                onBlur={() => setFocused(null)}
              >
                <span className="land-name">{name}</span>
                <span className="land-summary">{summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="universe-fade" aria-hidden="true" />
    </div>
  );
}

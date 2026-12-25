"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

const UniverseScene = dynamic(() => import("./UniverseScene"), { ssr: false });

/** If the 3D code fails to load or crashes, the poster stays and the rest of the page is unaffected. */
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

function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** Decorative layer behind the introduction: a static planet, upgraded to the live 3D scene when possible. */
export default function UniverseIsland() {
  const rootRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const [quality, setQuality] = useState<"full" | "small" | null>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const reducedMotion = useMedia("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    // Start after the introduction has painted.
    const start = window.setTimeout(() => {
      if (supportsWebGL()) setQuality(window.matchMedia("(max-width: 1023px)").matches ? "small" : "full");
    }, 60);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (rootRef.current) observer.observe(rootRef.current);
    return () => {
      window.clearTimeout(start);
      observer.disconnect();
    };
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setReady(false), []);

  return (
    <div ref={rootRef} aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div ref={slotRef} className="planet-slot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/universe/planet-poster.webp"
          alt=""
          className={`planet-poster transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}
        />
      </div>
      {quality && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
          <SceneBoundary onError={onFail}>
            <UniverseScene
              slotRef={slotRef}
              small={quality === "small"}
              reducedMotion={reducedMotion}
              visible={visible}
              onReady={onReady}
              onFail={onFail}
            />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}

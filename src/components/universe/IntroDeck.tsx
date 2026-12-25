"use client";

import { useEffect, useRef } from "react";
import { links } from "@/content/links";
import { profile } from "@/content/profile";
import { useGlobeStore } from "@/store/useGlobeStore";
import Spaceship from "./Spaceship";

const FLIGHT_MS = 1150;
const shown = ["github", "leetcode", "hackerrank"];

/**
 * Who this is. A short identity block is always readable; the spaceship opens the full introduction.
 * The ship flies along the text and uncovers it, while the globe moves aside (see Globe.tsx).
 */
export default function IntroDeck() {
  const { intro: open, setIntro } = useGlobeStore();
  const dock = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const ship = useRef<HTMLDivElement>(null);
  const resume = links.find(({ id }) => id === "resume");

  const fly = (opening: boolean) => {
    if (!dock.current || !panel.current || !ship.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = dock.current.getBoundingClientRect();
    const text = panel.current.getBoundingClientRect();
    const x = from.left + from.width / 2;
    const y = from.top + from.height / 2;
    const middle = text.top + text.height / 2;
    const at = (px: number, py: number, scale: number, turn: number) =>
      `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${turn}deg) scale(${scale})`;

    ship.current.getAnimations().forEach((a) => a.cancel());
    ship.current.animate(
      opening
        ? [
            { transform: at(x, y, 1, 0), opacity: 1 },
            { transform: at(text.left, middle + 14, 1.7, -8), opacity: 1, offset: 0.28 },
            { transform: at(text.right, middle - 24, 1.9, -12), opacity: 1, offset: 0.76 },
            { transform: at(text.right + 170, middle - 90, 0.3, -20), opacity: 0 },
          ]
        : [
            { transform: `${at(text.right, middle, 1.2, 0)} scaleX(-1)`, opacity: 0 },
            { transform: `${at(text.left + text.width * 0.6, middle, 1.6, 4)} scaleX(-1)`, opacity: 1, offset: 0.25 },
            { transform: `${at(x, y, 1, 0)} scaleX(-1)`, opacity: 1, offset: 0.92 },
            { transform: at(x, y, 1, 0), opacity: 0 },
          ],
      { duration: opening ? FLIGHT_MS : FLIGHT_MS * 0.7, easing: "ease-in-out" }
    );
  };

  const toggle = (next: boolean) => {
    fly(next);
    setIntro(next);
    if (!next) dock.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div className="intro-deck" data-open={open ? "" : undefined}>
      <div className="identity">
        <h1>{profile.name}</h1>
        <p className="identity-role">{profile.role}</p>
        <p>{profile.company}</p>
        <p>{profile.place}</p>
      </div>

      <button
        ref={dock}
        type="button"
        className="ship-dock"
        aria-expanded={open}
        aria-controls="intro-panel"
        aria-label={open ? "Close introduction" : "Open introduction"}
        onClick={() => toggle(!open)}
      >
        <Spaceship className="ship" />
        <span className="ship-tip" aria-hidden="true">
          {open ? "Close" : "Meet Pervej"}
        </span>
      </button>

      <section ref={panel} id="intro-panel" className="intro-panel" aria-label="Introduction">
        <h2>{profile.name}</h2>
        <p className="intro-role">{profile.role}</p>
        <p className="intro-place">
          {profile.company}, {profile.place}
        </p>
        <p className="intro-text">{profile.intro}</p>
        <div className="intro-links">
          {resume && (
            <a className="intro-button" href={resume.href} target="_blank" rel="noopener noreferrer">
              {resume.text}
            </a>
          )}
          {links
            .filter(({ id }) => shown.includes(id))
            .map(({ id, label, href }) => (
              <a key={id} className="intro-link" href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ))}
        </div>
      </section>

      <div ref={ship} className="ship-flight" aria-hidden="true">
        <Spaceship className="ship" />
      </div>
    </div>
  );
}

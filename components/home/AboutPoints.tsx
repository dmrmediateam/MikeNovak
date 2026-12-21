"use client";

import { useEffect, useRef, useState } from "react";

/* ==========================================================================
   "Why Mike" points as a slow, self-advancing list: the active point opens
   (grid-rows height animation, no measuring) while a navy line fills beside
   it, then hands off to the next. Hover or focus takes over and pauses the
   cycle; it only starts once the band is on screen. Every point's text stays
   in the DOM for search engines and screen readers.
   ========================================================================== */

const CYCLE_MS = 6500;

export default function AboutPoints({ points }: { points: { heading: string; text: string }[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [running, setRunning] = useState(false);
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running || paused || points.length < 2) return;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % points.length), CYCLE_MS);
    return () => window.clearTimeout(t);
  }, [active, running, paused, points.length]);

  return (
    <ul
      ref={ref}
      className={`ap${running && !paused ? " is-running" : ""}`}
      onPointerLeave={() => setPaused(false)}
      style={{ ["--ap-ms" as string]: `${CYCLE_MS}ms` }}
    >
      {points.map((p, i) => {
        const on = i === active;
        return (
          <li key={p.heading} className={`ap__item${on ? " is-active" : ""}`}>
            <span className="ap__rail" aria-hidden="true">
              <span className="ap__fill" key={on ? `on-${active}` : "off"} />
            </span>
            <button
              type="button"
              className="ap__head"
              aria-expanded={on}
              onPointerEnter={() => {
                setPaused(true);
                setActive(i);
              }}
              onFocus={() => {
                setPaused(true);
                setActive(i);
              }}
              onClick={() => setActive(i)}
            >
              {p.heading}
            </button>
            <div className="ap__body">
              <p>{p.text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

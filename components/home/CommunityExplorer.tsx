"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { communityTagLabels, type Community, type CommunityTag } from "@/content/communities";
import { MAP_VIEWBOX, communitySearchHref, mapRegions, type MapRegion } from "@/content/lwr-map";
import { FL_CITIES, FL_COUNTIES, FL_LWR, FL_VIEWBOX } from "@/content/florida-map";

/* ==========================================================================
   "Our Areas of Expertise": the Lakewood Ranch map beside a grid of Mike's
   ten communities.
   Every village from Mike's old map is drawn as context; his ten priority
   communities are solid Coldwell Banker Blue and clickable. Hovering a
   community on the map or in the list lifts it in Piano Black and updates
   the preview. The filter tabs (golf, gated, lakefront, new construction)
   fade out the communities that do not match. On touch screens the first
   tap selects a community and the preview's link opens it.
   ========================================================================== */

type Filter = CommunityTag | "all";
const FILTERS: Filter[] = ["all", "golf", "gated", "lakefront", "new-construction"];

/* Uppercase Coldwell Sans with letter-spacing runs about 0.74em per character */
const CHAR_EM = 0.74;

/** Pick one or two lines and the largest size that fits the region's measured width and height */
function fitLabel(region: MapRegion, featured: boolean) {
  const max = featured ? 50 : 30;
  const min = featured ? 30 : 17;
  const words = region.name.split(" ");
  const options: string[][] = [[region.name]];
  for (let i = 1; i < words.length; i++) options.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  let best = { lines: [region.name], size: 0 };
  for (const lines of options) {
    const longest = Math.max(...lines.map((l) => l.length));
    const byWidth = (region.w * 0.88) / (longest * CHAR_EM);
    const byHeight = (region.r * 1.7) / (lines.length * 1.12);
    const size = Math.min(max, byWidth, byHeight);
    // prefer one line unless two lines buy real room
    if (size > best.size * (lines.length > 1 ? 1.12 : 1)) best = { lines, size };
  }
  return { lines: best.lines, size: Math.round(best.size), fits: best.size >= min };
}

function RegionLabel({ region, featured }: { region: MapRegion; featured: boolean }) {
  const { lines, size: fitted, fits } = fitLabel(region, featured);
  // Featured labels never hide; context labels that cannot fit appear on hover
  const size = featured ? Math.max(fitted, 30) : fits ? fitted : 22;
  const lineHeight = size * 1.12;
  const top = region.y - ((lines.length - 1) * lineHeight) / 2 + size * 0.36;
  return (
    <text
      className={`lmap__label${featured ? " lmap__label--featured" : ""}${!fits && !featured ? " lmap__label--tiny" : ""}`}
      x={region.x}
      y={top}
      fontSize={size}
      aria-hidden="true"
    >
      {lines.map((line, i) => (
        <tspan key={line} x={region.x} dy={i === 0 ? 0 : lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  );
}


/* ---------- Zoom: Lakewood Ranch out to the whole state ----------
   One value t runs from 0 (the community map) to 1 (all of Florida). The
   state map scales down from 14x around Lakewood Ranch while the community
   map shrinks into the Lakewood Ranch dot, so zooming reads as one camera
   pulling back. Buttons ease to the next step; trackpad pinch (ctrl+wheel)
   and two-finger touch pinch drive t directly. Plain scrolling is left alone. */
const FL_ZOOM = 14;
const FX = (FL_LWR[0] / 1670) * 100;
const FY = (FL_LWR[1] / 2405) * 100;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const x = clamp01((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};

function useMapZoom() {
  const [t, setT] = useState(0);
  const tRef = useRef(0);
  const raf = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);

  const set = (v: number) => {
    tRef.current = clamp01(v);
    setT(tRef.current);
  };
  const animateTo = (target: number) => {
    cancelAnimationFrame(raf.current);
    const from = tRef.current;
    const to = clamp01(target);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 1 : 900 * Math.max(0.35, Math.abs(to - from));
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      set(from + (to - from) * e);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const step = (dir: 1 | -1) => {
    const stops = [0, 0.5, 1];
    const cur = tRef.current;
    const next = dir > 0 ? stops.find((s) => s > cur + 0.01) ?? 1 : [...stops].reverse().find((s) => s < cur - 0.01) ?? 0;
    animateTo(next);
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    // Trackpad pinch arrives as ctrl+wheel; ordinary wheel scrolling passes through
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      cancelAnimationFrame(raf.current);
      set(tRef.current + e.deltaY * 0.01);
    };
    const pts = new Map<number, { x: number; y: number }>();
    let base = 0;
    let baseT = 0;
    const dist = () => {
      const [a, b] = [...pts.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        base = dist();
        baseT = tRef.current;
        cancelAnimationFrame(raf.current);
      }
    };
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && base > 0) {
        // fingers together = zoom out; a full pinch covers the whole range
        set(baseT + Math.log(base / dist()) / Math.log(FL_ZOOM) * 2.2);
      }
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pts.size < 2 && base > 0) {
        base = 0;
        // settle on the nearer end so the map never rests half-faded
        const v = tRef.current;
        if (v > 0.02 && v < 0.98) animateTo(v < 0.5 ? 0 : 1);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const cam = Math.pow(FL_ZOOM, 1 - t); // state map scale
  const lwrStyle: React.CSSProperties = {
    transform: `translate(${t * (FX - 50)}%, ${t * (FY - 50)}%) scale(${cam / FL_ZOOM})`,
    opacity: 1 - smooth(0.18, 0.5, t),
    pointerEvents: t < 0.4 ? undefined : "none",
  };
  const flStyle: React.CSSProperties = {
    transformOrigin: `${FX}% ${FY}%`,
    transform: `scale(${cam})`,
    opacity: smooth(0.12, 0.45, t),
    pointerEvents: t > 0.4 ? "auto" : "none",
  };
  return { t, out: t > 0.4, step, animateTo, stageRef, lwrStyle, flStyle };
}

export default function CommunityExplorer({
  communities,
  eyebrow = "Lakewood Ranch Communities",
  title = "Our Areas of Expertise",
  lede,
  shortlistHref = "/connect",
  morePages = [],
}: {
  communities: Community[];
  /** Every other community with its own page: map key, page slug, name */
  morePages?: { key: string; slug: string; name: string }[];
  eyebrow?: string;
  title?: string;
  lede?: string;
  shortlistHref?: string;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const pageByKey = useMemo(() => new Map(morePages.map((p) => [p.key, p])), [morePages]);
  const index = useMemo(
    () =>
      [...communities.map((c) => ({ slug: c.slug, name: c.name, mike: true })), ...morePages.map((p) => ({ slug: p.slug, name: p.name, mike: false }))]
        .sort((a, b) => a.name.replace(/^The /, "").localeCompare(b.name.replace(/^The /, ""))),
    [communities, morePages],
  );
  const [hovered, setHovered] = useState<string | null>(null);
  const zoom = useMapZoom();
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const bySlug = useMemo(() => new Map(communities.map((c) => [c.slug, c])), [communities]);
  const matches = (c: Community | undefined) => !!c && (filter === "all" || c.tags.includes(filter));
  const visible = useMemo(
    () => (filter === "all" ? communities : communities.filter((c) => c.tags.includes(filter))),
    [communities, filter],
  );
  const available = useMemo(
    () => FILTERS.filter((f) => f === "all" || communities.some((c) => c.tags.includes(f))),
    [communities],
  );

  // Featured regions draw last so a lifted region never slips under a neighbour
  const ordered = useMemo(() => {
    const ctx = mapRegions.filter((r) => !r.slug || !bySlug.has(r.slug));
    const feat = mapRegions.filter((r) => r.slug && bySlug.has(r.slug));
    return { ctx, feat };
  }, [bySlug]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Touch: first tap on a region highlights its card, second tap opens it
  const onRegionClick = (e: MouseEvent, slug: string) => {
    if (typeof window !== "undefined" && !window.matchMedia("(hover: hover)").matches && slug !== hovered) {
      e.preventDefault();
      setHovered(slug);
      document.getElementById(`cx-card-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  return (
    <section
      ref={rootRef}
      className={`cx solid-section${inView ? " is-in" : ""}${hovered ? " has-hover" : ""}`}
      id="communities"
      aria-labelledby="cx-title"
    >
      <div className="lp-container">
        <header className="cx__head reveal">
          <h2 className="cx__title" id="cx-title">{title}</h2>
          {lede && <p className="cx__lede">{lede}</p>}
        </header>

        <div className="cx__tabs reveal" data-delay="100" role="group" aria-label="Filter communities">
          {available.map((f) => (
            <button
              key={f}
              type="button"
              className="cx__tab"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : communityTagLabels[f]}
            </button>
          ))}
        </div>

        <div className="lmap">
          {/* ---------- The map ---------- */}
          <figure className={`lmap__figure${zoom.out ? " is-out" : ""}`}>
            <div className="lmap__stage" ref={zoom.stageRef}>
            <svg
              className="lmap__svg lmap__layer-lwr"
              style={zoom.lwrStyle}
              aria-hidden={zoom.out || undefined}
              viewBox={MAP_VIEWBOX}
              role="group"
              aria-label={`Map of ${eyebrow}. Mike's communities are highlighted; every community links to homes for sale.`}
            >
              <defs>
                <filter id="lmap-lift" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#000" floodOpacity="0.3" />
                </filter>
              </defs>

              {ordered.ctx.map((r, i) => (
                <a
                  key={r.key}
                  href={pageByKey.get(r.key) ? `/${pageByKey.get(r.key)!.slug}` : communitySearchHref(r.name)}
                  className="lmap__region lmap__region--context"
                  style={{ "--i": i } as React.CSSProperties}
                  aria-label={pageByKey.get(r.key) ? `${r.name} community guide` : `Search homes in ${r.name}`}
                >
                  <title>{r.name}</title>
                  <path d={r.d} className="lmap__shape" />
                  <RegionLabel region={r} featured={false} />
                </a>
              ))}

              {ordered.feat.map((r, i) => {
                const c = bySlug.get(r.slug!)!;
                const dim = !matches(c);
                return (
                  <a
                    key={r.key}
                    href={`/${c.slug}`}
                    className={`lmap__region lmap__region--featured${hovered === c.slug ? " is-active" : ""}${dim ? " is-dim" : ""}`}
                    style={{ "--i": i + 8 } as React.CSSProperties}
                    aria-label={`${c.name}: ${c.tagline}`}
                    tabIndex={dim ? -1 : 0}
                    onMouseEnter={() => !dim && setHovered(c.slug)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(c.slug)}
                    onBlur={() => setHovered(null)}
                    onClick={(e) => onRegionClick(e, c.slug)}
                  >
                    <path d={r.d} className="lmap__shape" />
                    <RegionLabel region={r} featured />
                  </a>
                );
              })}

              <g className="lmap__compass" transform="translate(1540 2310)" aria-hidden="true">
                <path d="M0 -58 L16 0 L0 -12 L-16 0 Z" />
                <text y="34">N</text>
              </g>
            </svg>

            {/* Zoomed out: where Lakewood Ranch sits in Florida */}
            <svg
              className="lmap__fl"
              viewBox={FL_VIEWBOX}
              role="img"
              aria-label="Map of Florida showing Lakewood Ranch in Manatee and Sarasota counties, between Tampa and Sarasota"
              style={zoom.flStyle}
              aria-hidden={!zoom.out || undefined}
            >
              <g className="lmap__fl-land">
                {FL_COUNTIES.map((c) => (
                  <path key={c.id} d={c.d} className={c.name ? "is-home" : undefined} />
                ))}
              </g>
              <text className="lmap__fl-sea" x="560" y="1420">Gulf of Mexico</text>
              <text className="lmap__fl-sea" x="1560" y="900">Atlantic</text>
              {FL_CITIES.filter((c) => c.name !== "Sarasota" && c.name !== "Tampa").map((c) => (
                <g key={c.name} className="lmap__fl-city">
                  <circle cx={c.x} cy={c.y} r="9" />
                  <text x={c.x} y={c.y - 22}>{c.name}</text>
                </g>
              ))}
              {FL_CITIES.filter((c) => c.name === "Tampa").map((c) => (
                <g key={c.name} className="lmap__fl-city is-left">
                  <circle cx={c.x} cy={c.y} r="9" />
                  <text x={c.x - 24} y={c.y + 11}>{c.name}</text>
                </g>
              ))}
              <a
                href="#communities"
                className="lmap__fl-home"
                tabIndex={zoom.out ? 0 : -1}
                aria-label="Zoom back in to Lakewood Ranch"
                onClick={(e) => {
                  e.preventDefault();
                  zoom.animateTo(0);
                }}
              >
                <circle className="lmap__fl-pulse" cx={FL_LWR[0]} cy={FL_LWR[1]} r="26" />
                <circle cx={FL_LWR[0]} cy={FL_LWR[1]} r="16" />
                <text x={FL_LWR[0] + 34} y={FL_LWR[1] + 10}>Lakewood Ranch</text>
              </a>
            </svg>
            <div className="lmap__zoom" role="group" aria-label="Map zoom">
              <button type="button" aria-label="Zoom in" title="Zoom in" disabled={zoom.t <= 0.001} onClick={() => zoom.step(-1)}>+</button>
              <button type="button" aria-label="Zoom out to see Florida" title="Zoom out" disabled={zoom.t >= 0.999} onClick={() => zoom.step(1)}>&minus;</button>
            </div>
            </div>
            <figcaption className="lmap__legend">
              <span><i className="lmap__key lmap__key--featured" /> Mike&apos;s communities</span>
              <span><i className="lmap__key" /> More Lakewood Ranch communities</span>
            </figcaption>
          </figure>

          {/* ---------- Community cards ---------- */}
          <ul className="lmap__cards" key={filter}>
            {visible.map((c, i) => (
              <li key={c.slug} style={{ animationDelay: `${i * 40}ms` }}>
                <a
                  id={`cx-card-${c.slug}`}
                  href={`/${c.slug}`}
                  className={`lmap__card${hovered === c.slug ? " is-active" : ""}`}
                  onMouseEnter={() => setHovered(c.slug)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(c.slug)}
                  onBlur={() => setHovered(null)}
                >
                  <span className="lmap__card-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.image} alt="" loading="lazy" />
                  </span>
                  <span className="lmap__card-name">{c.name}</span>
                  <span className="lmap__card-line">{c.tagline}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {morePages.length > 0 && (
          <div className="cx__index reveal">
            <h3 className="cx__index-title">Every Lakewood Ranch community</h3>
            <ul className="cx__index-list">
              {index.map((c) => (
                <li key={c.slug}>
                  <a href={`/${c.slug}`} className={c.mike ? "is-mike" : undefined}>{c.name}</a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="cx__foot reveal">
          Not sure which neighborhood fits? <a href={shortlistHref}>Ask Mike for a short list</a>
        </p>
      </div>
    </section>
  );
}

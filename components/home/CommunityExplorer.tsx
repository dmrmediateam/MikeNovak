"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { communityTagLabels, type Community, type CommunityTag } from "@/content/communities";
import { MAP_VIEWBOX, mapRegions, type MapRegion } from "@/content/lwr-map";

/* ==========================================================================
   "Our Areas of Expertise": interactive Lakewood Ranch map.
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

export default function CommunityExplorer({
  communities,
  eyebrow = "Lakewood Ranch Communities",
  title = "Our Areas of Expertise",
  lede,
  shortlistHref = "/connect",
}: {
  communities: Community[];
  eyebrow?: string;
  title?: string;
  lede?: string;
  shortlistHref?: string;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [activeSlug, setActiveSlug] = useState(communities[0]?.slug);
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
  const active = visible.find((c) => c.slug === activeSlug) ?? visible[0];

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

  // Touch: first tap on a region selects it, the preview link navigates
  const onRegionClick = (e: MouseEvent, slug: string) => {
    if (typeof window !== "undefined" && !window.matchMedia("(hover: hover)").matches && slug !== active?.slug) {
      e.preventDefault();
      setActiveSlug(slug);
      document.getElementById("lmap-preview")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  return (
    <section
      ref={rootRef}
      className={`cx solid-section${inView ? " is-in" : ""}`}
      id="communities"
      aria-labelledby="cx-title"
    >
      <div className="lp-container">
        <header className="cx__head reveal">
          <span className="cx__eyebrow">{eyebrow}</span>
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
              {f === "all" ? "All Communities" : communityTagLabels[f]}
            </button>
          ))}
        </div>

        <div className="lmap">
          {/* ---------- Names + preview ---------- */}
          <div className="lmap__side">
            <ul className="lmap__list" key={filter}>
              {visible.map((c, i) => (
                <li key={c.slug} style={{ animationDelay: `${i * 35}ms` }}>
                  <a
                    href={`/${c.slug}`}
                    className={`lmap__name${c.slug === active?.slug ? " is-active" : ""}`}
                    onMouseEnter={() => setActiveSlug(c.slug)}
                    onFocus={() => setActiveSlug(c.slug)}
                  >
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>

            {active && (
              <div className="lmap__preview" id="lmap-preview" aria-live="polite">
                <div className="lmap__photo">
                  {visible.map((c) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={c.slug}
                      src={c.image}
                      alt=""
                      loading="lazy"
                      className={c.slug === active.slug ? "is-active" : undefined}
                    />
                  ))}
                </div>
                <div className="lmap__preview-body" key={active.slug}>
                  <span className="lmap__preview-tags">
                    {active.tags.map((t) => communityTagLabels[t]).join(" · ")}
                  </span>
                  <strong className="lmap__preview-name">{active.name}</strong>
                  <span className="lmap__preview-line">{active.tagline}</span>
                  <span className="lmap__preview-links">
                    <a href={`/${active.slug}`}>Explore the community</a>
                    <a href="/listings">Homes for sale</a>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ---------- The map ---------- */}
          <figure className="lmap__figure">
            <svg
              className="lmap__svg"
              viewBox={MAP_VIEWBOX}
              role="group"
              aria-label="Map of Lakewood Ranch communities. Mike's featured communities are highlighted."
            >
              <defs>
                <filter id="lmap-lift" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#000" floodOpacity="0.32" />
                </filter>
                <pattern id="lmap-grid" width="56" height="56" patternUnits="userSpaceOnUse">
                  <path d="M56 0H0V56" fill="none" className="lmap__gridline" />
                </pattern>
              </defs>

              <rect x="0" y="0" width="1670" height="2405" fill="url(#lmap-grid)" className="lmap__paper" />

              {ordered.ctx.map((r, i) => (
                <g
                  key={r.key}
                  className="lmap__region lmap__region--context"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <title>{r.name}</title>
                  <path d={r.d} className="lmap__shape" />
                  <RegionLabel region={r} featured={false} />
                </g>
              ))}

              {ordered.feat.map((r, i) => {
                const c = bySlug.get(r.slug!)!;
                const isActive = c.slug === active?.slug;
                const dim = !matches(c);
                return (
                  <a
                    key={r.key}
                    href={`/${c.slug}`}
                    className={`lmap__region lmap__region--featured${isActive ? " is-active" : ""}${dim ? " is-dim" : ""}`}
                    style={{ "--i": i + 8, transformOrigin: `${r.x}px ${r.y}px` } as React.CSSProperties}
                    aria-label={`${c.name}: ${c.tagline}`}
                    tabIndex={dim ? -1 : 0}
                    onMouseEnter={() => !dim && setActiveSlug(c.slug)}
                    onFocus={() => setActiveSlug(c.slug)}
                    onClick={(e) => onRegionClick(e, c.slug)}
                  >
                    <path d={r.d} className="lmap__shape" />
                    <RegionLabel region={r} featured />
                  </a>
                );
              })}

              {/* Compass */}
              <g className="lmap__compass" transform="translate(1540 2310)" aria-hidden="true">
                <path d="M0 -58 L16 0 L0 -12 L-16 0 Z" />
                <text y="34">N</text>
              </g>
            </svg>
            <figcaption className="lmap__legend">
              <span><i className="lmap__key lmap__key--featured" /> Mike&apos;s communities</span>
              <span><i className="lmap__key" /> Other Lakewood Ranch villages</span>
              <span className="lmap__note">Map not to scale</span>
            </figcaption>
          </figure>
        </div>

        <p className="cx__foot reveal">
          Not sure which neighborhood fits? <a href={shortlistHref}>Ask Mike for a short list</a>
        </p>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { communityTagLabels, type Community, type CommunityTag } from "@/content/communities";
import { MAP_VIEWBOX, communitySearchHref, mapRegions, type MapRegion } from "@/content/lwr-map";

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
          <figure className="lmap__figure">
            <svg
              className="lmap__svg"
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

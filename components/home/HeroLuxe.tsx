"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { SiteContent } from "@/content/site";
import type { Community } from "@/content/communities";
import { resolveCommunity } from "@/lib/communityMls";

const PRICES: { label: string; min?: number; max?: number }[] = [
  { label: "Any price" },
  { label: "Under $600K", max: 600000 },
  { label: "$600K – $1M", min: 600000, max: 1000000 },
  { label: "$1M – $2M", min: 1000000, max: 2000000 },
  { label: "$2M+", min: 2000000 },
];

const QUICK = ["Country Club East", "The Lake Club", "Esplanade at Azario", "Wild Blue at Waterside"];

/* ==========================================================================
   Homepage hero: full-height aerial film, one centered headline
   ("Find your dream home in / Lakewood Ranch, Florida") and a search box.
   Nothing else competes with it.

   Poster first: the still frame is plain server HTML (fast LCP); the video is
   attached after the page has loaded and fades in on its first frame. Visitors
   on Save-Data or reduced motion keep the still.
   ========================================================================== */

export default function HeroLuxe({
  content,
  communities = [],
  moreCommunities = [],
}: {
  content: SiteContent;
  communities?: Community[];
  /** Every other Lakewood Ranch community on the map, searched by subdivision */
  moreCommunities?: string[];
}) {
  const { hero } = content;
  const [showVideo, setShowVideo] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [price, setPrice] = useState(0);
  const [priceOpen, setPriceOpen] = useState(false);
  const boxRef = useRef<HTMLFormElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!hero.video) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || /(^|-)(2g|3g)$/.test(conn?.effectiveType ?? "")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const start = () => {
      timer = window.setTimeout(() => setShowVideo(true), 400);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, [hero.video]);

  // Community names go to the subdivision filter (the server expands them to
  // every MLS subdivision record), ZIPs to postalCode, the rest to address.
  const go = (q: string) => {
    q = q.trim();
    const params = new URLSearchParams();
    if (q) {
      const community =
        resolveCommunity(q) ??
        resolveCommunity([...communities.map((c) => c.name), ...moreCommunities].find((n) => n.toLowerCase().includes(q.toLowerCase())));
      if (/^\d{5}$/.test(q)) params.set("postalCode", q);
      else if (community) params.set("subdivision", community.name);
      else if (/\d/.test(q)) params.set("address", q);
      else params.set("city", q);
    }
    const band = PRICES[price];
    if (band.min) params.set("minPrice", String(band.min));
    if (band.max) params.set("maxPrice", String(band.max));
    const qs = params.toString();
    window.location.href = qs ? `/listings?${qs}` : "/listings";
  };

  // Suggestions: matching communities, plus a "search for what you typed" row
  type Option = { key: string; label: string; meta: string; value: string; kind: "query" | "community" };
  const options = useMemo<Option[]>(() => {
    const q = query.trim().toLowerCase();
    const matches = communities
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.tagline.toLowerCase().includes(q))
      .map<Option>((c) => ({ key: c.slug, label: c.name, meta: c.tagline, value: c.name, kind: "community" }));
    // The rest of the Ranch only appears once the visitor types
    const more = q
      ? moreCommunities
          .filter((n) => n.toLowerCase().includes(q))
          .map<Option>((n) => ({ key: `more-${n}`, label: n, meta: "Lakewood Ranch community", value: n, kind: "community" }))
      : [];
    const all = [...matches, ...more];
    const exact = all.some((m) => m.label.toLowerCase() === q);
    const typed: Option[] = q && !exact
      ? [{
          key: "__q",
          label: query.trim(),
          meta: /^\d{5}$/.test(q) ? "Homes in this ZIP code" : "Search by address or keyword",
          value: query.trim(),
          kind: "query",
        }]
      : [];
    return [...typed, ...all];
  }, [communities, moreCommunities, query]);

  useEffect(() => {
    if (!open && !priceOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setPriceOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, priceOpen]);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    if (open && active >= 0 && options[active]) go(options[active].value);
    else go(query);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (options.length ? (i + 1) % options.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (options.length ? (i <= 0 ? options.length - 1 : i - 1) : -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  };

  const highlight = (text: string) => {
    const q = query.trim();
    const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
    if (i < 0) return text;
    return (
      <>
        {text.slice(0, i)}
        <mark>{text.slice(i, i + q.length)}</mark>
        {text.slice(i + q.length)}
      </>
    );
  };

  const expanded = open && options.length > 0;

  return (
    <section className="video-section hx" aria-label="Welcome">
      <div className="hx__media" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hx__poster" src={hero.image} alt="" fetchPriority="high" decoding="async" />
        {hero.video && showVideo && (
          <video
            className={`hx__video${playing ? " is-playing" : ""}`}
            loop
            muted
            autoPlay
            playsInline
            preload="auto"
            onPlaying={() => setPlaying(true)}
          >
            {hero.video.webm && <source src={hero.video.webm} type="video/webm" />}
            {hero.video.mp4 && <source src={hero.video.mp4} type="video/mp4" />}
          </video>
        )}
      </div>
      <div className="hx__shade" aria-hidden="true" />

      <div className="hx__inner">
        <h1 className="hx__title">
          <span className="hx__title-lead">{hero.preTitle}</span>
          <span className="hx__title-place">{hero.title}</span>
        </h1>

        <form
          ref={boxRef}
          className={`hx__search${expanded ? " is-open" : ""}`}
          role="search"
          onSubmit={onSearch}
        >
          <label htmlFor="hx-q" className="hx__sr">Search homes</label>
          <input
            id="hx-q"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onFocus={() => {
              setOpen(true);
              setPriceOpen(false);
            }}
            onKeyDown={onKeyDown}
            placeholder={content.searchBar.placeholder}
            autoComplete="off"
            role="combobox"
            aria-expanded={expanded}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
          />
          <div className="hx__price">
            <button
              type="button"
              className="hx__price-btn"
              aria-haspopup="listbox"
              aria-expanded={priceOpen}
              onClick={() => {
                setPriceOpen((v) => !v);
                setOpen(false);
              }}
              onKeyDown={(e) => e.key === "Escape" && setPriceOpen(false)}
            >
              <span>{PRICES[price].label}</span>
              <svg viewBox="0 0 12 8" width="11" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
            </button>
            {priceOpen && (
              <ul className="hx__price-menu" role="listbox" aria-label="Price range">
                {PRICES.map((p, i) => (
                  <li
                    key={p.label}
                    role="option"
                    aria-selected={i === price}
                    className={i === price ? "is-selected" : undefined}
                    tabIndex={0}
                    onClick={() => {
                      setPrice(i);
                      setPriceOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setPrice(i);
                        setPriceOpen(false);
                      } else if (e.key === "Escape") setPriceOpen(false);
                    }}
                  >
                    {p.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="submit" className="hx__go">Search</button>

          {expanded && (
            <div className="hx__suggest">
              {!query.trim() && <p className="hx__suggest-head">Mike&apos;s communities</p>}
              <ul id={listId} role="listbox" aria-label="Search suggestions">
                {options.map((o, i) => (
                  <li
                    key={o.key}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    className={`hx__opt hx__opt--${o.kind}${i === active ? " is-active" : ""}`}
                    onPointerEnter={() => setActive(i)}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setQuery(o.value);
                      setOpen(false);
                      go(o.value);
                    }}
                  >
                    <span className="hx__opt-icon" aria-hidden="true">
                      {o.kind === "query" ? (
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <circle cx="11" cy="11" r="6.5" />
                          <path d="M16 16l4.5 4.5" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
                          <circle cx="12" cy="10" r="2.3" />
                        </svg>
                      )}
                    </span>
                    <span className="hx__opt-text">
                      <span className="hx__opt-label">{o.kind === "query" ? <>Search &ldquo;{o.label}&rdquo;</> : highlight(o.label)}</span>
                      <span className="hx__opt-meta">{o.meta}</span>
                    </span>
                    <span className="hx__opt-go" aria-hidden="true">&rarr;</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>

        <nav className="hx__quick" aria-label="Popular searches">
          <span className="hx__quick-label">Popular</span>
          {QUICK.map((name) => (
            <a key={name} href={`/listings?subdivision=${encodeURIComponent(name)}`}>
              {name.replace(/ at Waterside$/, "")}
            </a>
          ))}
          <a href="/listings?sort=newest">Newest listings</a>
        </nav>
      </div>
    </section>
  );
}

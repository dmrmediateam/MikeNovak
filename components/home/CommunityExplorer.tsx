"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { communityTagLabels, type Community, type CommunityTag } from "@/content/communities";

/* ==========================================================================
   Community Explorer: replaces the old "Our Areas of Expertise" bullet list.
   Desktop: a numbered list on the left drives a large sticky stage on the
   right (crossfading photo, summary, facts, links). Phones: a swipeable
   card rail. Filter chips match what Mike's best buyers ask for first
   (golf, gated, lakefront, new construction).
   ========================================================================== */

type Filter = CommunityTag | "all";
const FILTERS: Filter[] = ["all", "golf", "gated", "lakefront", "new-construction"];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

export default function CommunityExplorer({
  communities,
  eyebrow = "Explore Lakewood Ranch communities",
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
  const railRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(
    () => (filter === "all" ? communities : communities.filter((c) => c.tags.includes(filter))),
    [communities, filter],
  );
  const counts = useMemo(() => {
    const out: Record<string, number> = { all: communities.length };
    for (const c of communities) for (const t of c.tags) out[t] = (out[t] ?? 0) + 1;
    return out;
  }, [communities]);

  // Keep the stage on a community that is still in the filtered set
  const active = visible.find((c) => c.slug === activeSlug) ?? visible[0];
  const activeIndex = active ? visible.indexOf(active) : -1;

  // A new filter scrolls the phone rail back to its first card
  useEffect(() => {
    railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  }, [filter]);

  return (
    <section className="cx solid-section" id="communities" aria-labelledby="cx-title">
      <div className="lp-container">
        <header className="cx__head">
          <div className="cx__intro reveal">
            <span className="cx__eyebrow">{eyebrow}</span>
            <h2 className="cx__title" id="cx-title">{title}</h2>
            {lede && <p className="cx__lede">{lede}</p>}
          </div>
          <div className="cx__filters reveal" data-delay="100" role="group" aria-label="Filter communities">
            {FILTERS.filter((f) => counts[f]).map((f) => (
              <button
                key={f}
                type="button"
                className="cx__chip"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All" : communityTagLabels[f]}
                <span className="cx__chip-count">{counts[f]}</span>
              </button>
            ))}
          </div>
        </header>

        {/* ---------- Desktop: list + stage ---------- */}
        <div className="cx__body">
          <ol className="cx__list" key={filter}>
            {visible.map((c, i) => {
              const isActive = c.slug === active?.slug;
              return (
                <li key={c.slug} className="cx__row" style={{ animationDelay: `${i * 40}ms` }}>
                  <button
                    type="button"
                    className={`cx__item${isActive ? " is-active" : ""}`}
                    aria-controls="cx-stage"
                    aria-current={isActive ? "true" : undefined}
                    onMouseEnter={() => setActiveSlug(c.slug)}
                    onFocus={() => setActiveSlug(c.slug)}
                    onClick={() => setActiveSlug(c.slug)}
                  >
                    <span className="cx__num">{String(communities.indexOf(c) + 1).padStart(2, "0")}</span>
                    <span className="cx__item-text">
                      <span className="cx__name">{c.name}</span>
                      <span className="cx__tagline">{c.tagline}</span>
                    </span>
                    <span className="cx__item-arrow"><ArrowIcon /></span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="cx__stage" id="cx-stage">
            <div className="cx__frame">
              {communities.map((c, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={c.slug}
                  src={c.image}
                  alt=""
                  loading={i === 0 ? "eager" : "lazy"}
                  className={`cx__img${c.slug === active?.slug ? " is-active" : ""}`}
                />
              ))}
              <div className="cx__veil" />
              {active && (
                <span className="cx__counter" aria-hidden="true">
                  {String(activeIndex + 1).padStart(2, "0")}
                  <span> / {String(visible.length).padStart(2, "0")}</span>
                </span>
              )}
            </div>

            {active && (
              <div className="cx__card" key={active.slug} aria-live="polite">
                <div className="cx__tags">
                  {active.tags.map((t) => (
                    <span key={t} className="cx__tag">{communityTagLabels[t]}</span>
                  ))}
                </div>
                <h3 className="cx__card-title">{active.name}</h3>
                <p className="cx__summary">{active.summary}</p>
                <ul className="cx__facts">
                  {active.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <div className="cx__actions">
                  <a className="cb-btn" href={`/${active.slug}`}>
                    Explore {active.name}
                  </a>
                  <a className="cb-link" href="/listings">
                    See homes for sale <ArrowIcon />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ---------- Phones: swipeable cards ---------- */}
        <div className="cx__rail" ref={railRef} key={`rail-${filter}`}>
          {visible.map((c) => (
            <a key={c.slug} className="cx__rcard" href={`/${c.slug}`}>
              <span className="cx__rmedia">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt="" loading="lazy" />
              </span>
              <span className="cx__rbody">
                <span className="cx__tags">
                  {c.tags.map((t) => (
                    <span key={t} className="cx__tag">{communityTagLabels[t]}</span>
                  ))}
                </span>
                <span className="cx__rname">{c.name}</span>
                <span className="cx__rtag">{c.tagline}</span>
                <span className="cb-link">Explore <ArrowIcon /></span>
              </span>
            </a>
          ))}
        </div>

        <div className="cx__foot reveal">
          <p>
            Not sure which one fits? Tell me what matters most (golf, schools, budget, new or resale) and I will send you a
            short list.
          </p>
          <a className="cb-btn cb-btn--secondary" href={shortlistHref}>Get my short list</a>
        </div>
      </div>
    </section>
  );
}

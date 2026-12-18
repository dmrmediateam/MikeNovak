"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { communityTagLabels, type Community, type CommunityTag } from "@/content/communities";

/* ==========================================================================
   Community Explorer: replaces the old "Our Areas of Expertise" bullet list.
   Editorial, Luxury Presence-style: quiet text tabs, a plain list of names,
   and one large photograph that changes as you move down the list, with
   the name set over the image. Phones get a swipeable row of image tiles.
   ========================================================================== */

type Filter = CommunityTag | "all";
const FILTERS: Filter[] = ["all", "golf", "gated", "lakefront", "new-construction"];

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
  const railRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(
    () => (filter === "all" ? communities : communities.filter((c) => c.tags.includes(filter))),
    [communities, filter],
  );
  const available = useMemo(
    () => FILTERS.filter((f) => f === "all" || communities.some((c) => c.tags.includes(f))),
    [communities],
  );

  // Keep the photograph on a community that is still in the filtered set
  const active = visible.find((c) => c.slug === activeSlug) ?? visible[0];

  useEffect(() => {
    railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  }, [filter]);

  return (
    <section className="cx solid-section" id="communities" aria-labelledby="cx-title">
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

        {/* ---------- Desktop: names + one large photograph ---------- */}
        <div className="cx__body">
          <ul className="cx__list" key={filter}>
            {visible.map((c, i) => (
              <li key={c.slug} className="cx__row" style={{ animationDelay: `${i * 35}ms` }}>
                <a
                  href={`/${c.slug}`}
                  className={`cx__name${c.slug === active?.slug ? " is-active" : ""}`}
                  onMouseEnter={() => setActiveSlug(c.slug)}
                  onFocus={() => setActiveSlug(c.slug)}
                >
                  {c.name}
                </a>
              </li>
            ))}
          </ul>

          <a className="cx__stage" href={active ? `/${active.slug}` : "#"} aria-label={active ? `Explore ${active.name}` : undefined}>
            {communities.map((c, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={c.slug}
                src={c.heroImage && !c.heroImage.startsWith("/video") ? c.heroImage : c.image}
                alt=""
                loading={i === 0 ? "eager" : "lazy"}
                className={`cx__img${c.slug === active?.slug ? " is-active" : ""}`}
              />
            ))}
            <span className="cx__shade" aria-hidden="true" />
            {active && (
              <span className="cx__caption" key={active.slug}>
                <span className="cx__caption-name">{active.name}</span>
                <span className="cx__caption-line">{active.tagline}</span>
                <span className="cx__explore">Explore the community</span>
              </span>
            )}
          </a>
        </div>

        {/* ---------- Phones: swipeable image tiles ---------- */}
        <div className="cx__rail" ref={railRef} key={`rail-${filter}`}>
          {visible.map((c) => (
            <a key={c.slug} className="cx__tile" href={`/${c.slug}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt="" loading="lazy" />
              <span className="cx__shade" aria-hidden="true" />
              <span className="cx__caption">
                <span className="cx__caption-name">{c.name}</span>
                <span className="cx__explore">Explore</span>
              </span>
            </a>
          ))}
        </div>

        <p className="cx__foot reveal">
          Not sure which neighborhood fits? <a href={shortlistHref}>Ask Mike for a short list</a>
        </p>
      </div>
    </section>
  );
}

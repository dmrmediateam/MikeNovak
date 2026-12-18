"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SiteContent } from "@/content/site";
import type { Community } from "@/content/communities";

/* ==========================================================================
   Homepage hero: full-height aerial film, editorial headline set low and
   left, a real search box, the agent card, and a quiet strip of Mike's
   communities along the bottom edge.

   Poster first: the still frame is plain server HTML (fast LCP); the video is
   attached after the page has loaded and fades in on its first frame. Visitors
   on Save-Data or reduced motion keep the still.
   ========================================================================== */

export default function HeroLuxe({
  content,
  communities = [],
}: {
  content: SiteContent;
  communities?: Community[];
}) {
  const { hero } = content;
  const [showVideo, setShowVideo] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [query, setQuery] = useState("");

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

  // Community names go to the subdivision filter, ZIPs to postalCode, the rest to address
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      window.location.href = "/listings";
      return;
    }
    const community = communities.find((c) => c.name.toLowerCase().includes(q.toLowerCase()));
    const params = new URLSearchParams();
    if (/^\d{5}$/.test(q)) params.set("postalCode", q);
    else if (community) params.set("subdivision", community.name.replace(/ at Waterside$/, ""));
    else params.set("address", q);
    window.location.href = `/listings?${params.toString()}`;
  };

  const phone = content.contact?.phone;
  const [line1, line2] = hero.title.includes(",") ? hero.title.split(/,\s*/) : [hero.title, ""];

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

      <div className="hx__inner lp-container">
        <div className="hx__copy">
          <p className="hx__eyebrow">{hero.preTitle}</p>
          <h1 className="hx__title">
            {line1}
            {line2 && (
              <>
                ,<br />
                <span>{line2}</span>
              </>
            )}
          </h1>
          {hero.lede && <p className="hx__lede">{hero.lede}</p>}

          <form className="hx__search" role="search" onSubmit={onSearch}>
            <label htmlFor="hx-q" className="hx__sr">Search homes</label>
            <svg className="hx__search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
            <input
              id="hx-q"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={content.searchBar.placeholder}
              autoComplete="off"
              list="hx-communities"
            />
            <datalist id="hx-communities">
              {communities.map((c) => (
                <option key={c.slug} value={c.name} />
              ))}
            </datalist>
            <button type="submit">Search<span className="hx__btn-more"> homes</span></button>
          </form>

          <div className="hx__links">
            <a href="/sell">What&apos;s my home worth?</a>
            <a href="#communities">Explore neighborhoods</a>
          </div>
        </div>

        <aside className="hx__agent" aria-label="Your agent">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={content.about.image} alt="" />
          <div>
            <strong>{content.brand.name}</strong>
            <span>{content.brand.tagline}</span>
            {phone && (
              <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>Call or text {phone}</a>
            )}
          </div>
        </aside>
      </div>

      {communities.length > 0 && (
        <nav className="hx__strip" aria-label="Featured communities">
          <div className="hx__strip-track">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {communities.map((c) => (
                  <li key={c.slug}>
                    <a href={`/${c.slug}`} tabIndex={copy === 1 ? -1 : undefined}>{c.name}</a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </nav>
      )}
    </section>
  );
}

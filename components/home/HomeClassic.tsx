import type { CSSProperties } from "react";
import SiteChrome from "@/components/SiteChrome";
import ListingsGrid from "@/components/ListingsGrid";
import CommunityExplorer from "@/components/home/CommunityExplorer";
import type { GalleryCard, Listing, SiteContent } from "@/content/site";

/* ==========================================================================
   Home variant "classic": the original LP-derived design. Centered serif
   hero, floating search card, editorial cards, stats band, overlay areas,
   circular about portrait, fixed-background CTA.
   ========================================================================== */

export default function HomeClassic({
  content,
  liveListings,
}: {
  content: SiteContent;
  /** Listings fetched from IDX Broker at request time; overrides config fallback */
  liveListings?: Listing[] | null;
}) {
  const featuredListings = liveListings ?? content.featured?.listings ?? [];
  return (
    <SiteChrome content={content} animateIn>
      {/* ============ HERO (fullscreen video or image) ============ */}
      <section className="video-section">
        <div className="video-wrapper">
          {content.hero.video ? (
            <video poster={content.hero.image} loop muted autoPlay playsInline>
              {content.hero.video.webm && <source src={content.hero.video.webm} type="video/webm" />}
              {content.hero.video.mp4 && <source src={content.hero.video.mp4} type="video/mp4" />}
            </video>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={content.hero.image} alt="" />
          )}
        </div>
        <div className="overlay-component"></div>
        <div className="middle-content-wrapper">
          <div className="text-section">
            <h5 className="pre-title">{content.hero.preTitle}</h5>
            <h1 className="lp-h1">{content.hero.title}</h1>
          </div>
        </div>
      </section>

      {/* ============ STICKY SEARCH BAR ============ */}
      <section className="search-bar-section" id="search-bar">
        <div className="search-bar">
          <div className="search-input-container">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <input type="text" placeholder={content.searchBar.placeholder} className="search-input" />
          </div>
          <a href={content.searchBar.ctaHref} className="contact-section">
            <span className="link-label">{content.searchBar.ctaLabel}</span>
            <span className="icon-style" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12h15" /><path d="M13 6l6 6-6 6" /></svg>
            </span>
          </a>
        </div>
      </section>

      {/* ============ SERVICES GALLERY ============ */}
      <GallerySection cards={content.services} columns={3} />

      {/* ============ LIVING: Piano Black editorial band (intro + proof stats) ============ */}
      <section className="living" aria-labelledby="living-title">
        <div className="living__grid lp-container">
          {content.intro.image && (
            <figure className="living__media reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={content.intro.image} alt="" loading="lazy" />
            </figure>
          )}
          <div className="living__text">
            {content.intro.eyebrow && <span className="living__eyebrow reveal">{content.intro.eyebrow}</span>}
            <h2 className="living__title reveal" id="living-title">{content.intro.title}</h2>
            <div className="living__copy reveal" data-delay="100">
              {content.intro.paragraphs.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>
            <a href={content.intro.ctaHref} className="living__link reveal" data-delay="200">
              {content.intro.ctaLabel}
            </a>
          </div>
        </div>
        {content.stats && (
          <div className="living__stats lp-container reveal">
            {content.stats.map((stat) => (
              <div className="living__stat" key={stat.label}>
                <span className="living__stat-value">{stat.value}</span>
                <span className="living__stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ============ FEATURED PROPERTIES (client's own listings) ============ */}
      {content.featured && featuredListings.length > 0 && (
        <section className="solid-section">
          <div className="featured-band lp-vertical-paddings">
            <div className="lp-container">
              <div className="featured-band__head reveal">
                {content.featured.subtitle && <span className="featured-band__kicker">{content.featured.subtitle}</span>}
                <h2 className="lp-h2">{content.featured.title}</h2>
              </div>
              <ListingsGrid listings={featuredListings.slice(0, 3)} />
            </div>
          </div>
        </section>
      )}

      {/* ============ AREAS: Community Explorer when configured, else overlay cards ============ */}
      {content.communities?.length ? (
        <CommunityExplorer
          communities={content.communities}
          eyebrow={content.communitiesSection?.eyebrow}
          title={content.communitiesSection?.title}
          lede={content.communitiesSection?.lede}
        />
      ) : (
        <GallerySection cards={content.areas} columns={2} variant="overlay" />
      )}

      {/* ============ ABOUT — circular portrait, text flows around it ============ */}
      <section className="solid-section" id="about">
        <div className="about-flow lp-vertical-paddings">
          <div className="lp-container">
            <div className="about-flow__body reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={content.about.image}
                alt={content.about.title}
                className={content.about.imageStyle === "photo" ? "about-flow__photo" : "about-flow__portrait"}
              />
              <h2 className="lp-h2">{content.about.title}</h2>
              <div className="lp-text--subtitle">
                <h5>{content.about.subtitle}</h5>
                {content.about.blocks.map((block, i) => (
                  <div key={i}>
                    {block.heading && <p><strong>{block.heading}</strong></p>}
                    <p>{block.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CTA (parallax) ============ */}
      <section
        className="image-section parallax-enabled"
        id="cta-parallax"
        style={{
          "--sectionBackground": `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('${content.cta.image}')`,
        } as CSSProperties}
      >
        <div className="work-with-us">
          <div className="container">
            <h2 className="reveal">{content.cta.title}</h2>
            <div className="description reveal" data-delay="100">{content.cta.description}</div>
            <div className="btn-container reveal" data-delay="200">
              <a href={content.cta.buttonHref} className="btn btn--primary-light">{content.cta.buttonLabel}</a>
            </div>
          </div>
        </div>
      </section>

    </SiteChrome>
  );
}

function GallerySection({
  cards,
  columns,
  variant = "editorial",
}: {
  cards: GalleryCard[];
  columns: 2 | 3;
  variant?: "editorial" | "overlay";
}) {
  return (
    <section className="solid-section">
      <div className="gallery-component">
        <div className="lp-container">
          <div className={`gallery-row cols-${columns}`}>
            {cards.map((card, i) => (
              <div className="gallery-col reveal" key={card.title} data-delay={i % columns === 0 ? undefined : (i % columns) * 100}>
                {variant === "overlay" ? (
                  <a className="gallery-card gallery-card--overlay gallery-card--short" href={card.href}>
                    <div className="gallery-card__preview">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={card.image} alt="" loading="lazy" />
                    </div>
                    <div className="gallery-card__veil"></div>
                    <div className="gallery-card__panel">
                      <h3 className="gallery-card__panel-title">{card.title}</h3>
                      {card.description && <p className="gallery-card__panel-desc">{card.description}</p>}
                    </div>
                  </a>
                ) : (
                  <a className={`gallery-card${columns === 2 ? " gallery-card--short" : ""}`} href={card.href}>
                    <div className="gallery-card__preview">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={card.image} alt="" loading="lazy" />
                    </div>
                    <div className="gallery-card__label">
                      <div className="gallery-card__text">
                        {card.preTitle && <span className="gallery-card__pre">{card.preTitle}</span>}
                        <h3 className="gallery-card__title">{card.title}</h3>
                        {card.cta && <span className="gallery-card__cta">{card.cta}</span>}
                      </div>
                    </div>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


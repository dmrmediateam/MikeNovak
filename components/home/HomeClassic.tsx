import type { CSSProperties } from "react";
import SiteChrome from "@/components/SiteChrome";
import ListingsGrid from "@/components/ListingsGrid";
import CommunityExplorer from "@/components/home/CommunityExplorer";
import HeroLuxe from "@/components/home/HeroLuxe";
import HomeReviews from "@/components/home/HomeReviews";
import AboutPoints from "@/components/home/AboutPoints";
import LwrDecal from "@/components/home/LwrDecal";
import PortraitOrbit from "@/components/home/PortraitOrbit";
import { mapRegions } from "@/content/lwr-map";
import { moreCommunities } from "@/content/communities-more";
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
      {/* ============ HERO ============ */}
      <HeroLuxe
        content={content}
        communities={content.communities}
        moreCommunities={mapRegions.filter((r) => !r.slug).map((r) => r.name).sort((a, b) => a.localeCompare(b))}
      />

      {/* ============ MEET MIKE: white editorial band, right under the hero ============ */}
      <section className="living" id="about" aria-labelledby="about-title">
        <LwrDecal className="lwr-decal--about" />
        <div className="living__grid lp-container">
          <div className="living__media">
            <PortraitOrbit name={content.brand.name} ring="Lakewood Ranch · Coldwell Banker Realty · Global Luxury" />
          </div>
          <div className="living__text">
            <p className="living__sub reveal">{content.about.subtitle}</p>
            <h2 className="living__title reveal" id="about-title">{content.about.title}</h2>
            {content.about.blocks
              .filter((b) => !b.heading)
              .map((block, i) => (
                <p key={i} className="living__lead reveal" data-delay="100">{block.text}</p>
              ))}
            {content.stats && (
              <dl className="living__stats reveal" data-delay="150">
                {content.stats.map((stat) => (
                  <div className="living__stat" key={stat.label}>
                    <dt className="living__stat-value">{stat.value}</dt>
                    <dd className="living__stat-label">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="reveal" data-delay="200">
              <AboutPoints
                points={content.about.blocks
                  .filter((b) => b.heading)
                  .map((b) => ({ heading: b.heading as string, text: b.text }))}
              />
            </div>
            <div className="living__actions reveal" data-delay="250">
              <a href={content.cta.buttonHref} className="living__btn">{content.cta.buttonLabel}</a>
              {content.contact?.phone && (
                <a href={`tel:${content.contact.phone.replace(/[^0-9+]/g, "")}`} className="living__phone">
                  <span>Call or text</span> {content.contact.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============ SERVICES GALLERY ============ */}
      <ServicePanels cards={content.services} />

      {/* ============ FEATURED PROPERTIES (client's own listings) ============ */}
      {content.featured && featuredListings.length > 0 && (
        <section className="solid-section has-decal">
          <LwrDecal className="lwr-decal--featured" />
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

      {/* ============ CLIENT REVIEWS (Elfsight widget) ============ */}
      {content.homeReviews && (
        <HomeReviews
          appId={content.homeReviews.elfsightAppId}
          eyebrow={content.homeReviews.eyebrow}
          title={content.homeReviews.title}
          moreHref={content.homeReviews.moreHref}
        />
      )}

      {/* ============ AREAS: Community Explorer when configured, else overlay cards ============ */}
      {content.communities?.length ? (
        <CommunityExplorer
          communities={content.communities}
          morePages={moreCommunities.map((c) => ({
            key: c.legacySlugs.find((k) => mapRegions.some((r) => r.key === k)) ?? c.slug,
            slug: c.slug,
            name: c.name,
          }))}
          eyebrow={content.communitiesSection?.eyebrow}
          title={content.communitiesSection?.title}
          lede={content.communitiesSection?.lede}
        />
      ) : (
        <GallerySection cards={content.areas} columns={2} variant="overlay" />
      )}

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

/* Buy / Sell / Search: three tall photo panels; the hovered one widens and
   reveals its line of copy (always shown on touch / narrow screens). */
function ServicePanels({ cards }: { cards: GalleryCard[] }) {
  return (
    <section className="solid-section sp" aria-labelledby="sp-title">
      <div className="lp-container">
        <div className="sp__head reveal">
          <h2 className="sp__title" id="sp-title">How can Mike help?</h2>
          <p className="sp__lede">Buying, selling or just browsing, start here.</p>
        </div>
        <div className="sp__row reveal" data-delay="100">
          {cards.map((card) => (
            <a className="sp__panel" href={card.href} key={card.title}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="sp__img" src={card.image} alt="" loading="lazy" />
              <span className="sp__shade" aria-hidden="true" />
              <span className="sp__body">
                {card.preTitle && <span className="sp__pre">{card.preTitle}</span>}
                <span className="sp__name">{card.title}</span>
                {card.description && (
                  <span className="sp__desc">
                    <span>{card.description}</span>
                  </span>
                )}
                {card.cta && (
                  <span className="sp__cta">
                    {card.cta}
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M4 12h15M13 6l6 6-6 6" />
                    </svg>
                  </span>
                )}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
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


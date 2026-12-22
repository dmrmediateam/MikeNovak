import SiteChrome from "@/components/SiteChrome";
import ContactForm from "@/components/leads/ContactForm";
import ListingsGrid from "@/components/ListingsGrid";
import ListingsSearchPlaceholder from "@/components/ListingsSearchPlaceholder";
import RecentClosings from "@/components/RecentClosings";
import ValuationWizard from "@/components/ValuationWizard";
import CommunityHomes from "@/components/CommunityHomes";
import LegacyBody, { Rich } from "@/components/legacy/LegacyBody";
import { legacyPosts, legacyTestimonials, type LegacyBlock, type LegacyPage } from "@/lib/legacy";
import type { Listing, SiteContent, SubPage } from "@/content/site";
import type { ListingSummary } from "@/lib/idx/types";

type Slot = Extract<LegacyBlock, { k: "slot" }>;

/* Hero photography for pages that had none of their own in the new design */
const HERO: Record<string, string> = {
  "mike-novak": "/photos/mike-novak-lifestyle.jpg",
  testimonials: "/photos/lakeside-pavilion.jpg",
  resources: "/photos/aerial-lakewood-ranch.jpg",
  "moving-to-lakewood-ranch-guide": "/photos/aerial-lakewood-ranch.jpg",
  "free-upsizing-guide": "/photos/home-dusk.jpg",
  "how-to-upsize-into-a-new-home": "/photos/home-dusk.jpg",
  "top-strategies-buyers-can-learn-from-real-estate-investors": "/photos/clubhouse-aerial.jpg",
  "unlocking-maximum-value-from-your-home-sale": "/photos/home-exterior.jpg",
  "vip-home-search": "/photos/resort-pool.jpg",
  "perfect-home-finder": "/photos/lake-dock.jpg",
  "nosey-neighbor": "/photos/home-exterior.jpg",
  "whats-my-home-worth": "/video/hero-poster.jpg",
};

function formatDate(iso: string) {
  if (!iso) return "";
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function LegacyPageView({
  content,
  legacy,
  page,
  liveListings,
  communityHomes = null,
  idxEnabled = false,
}: {
  content: SiteContent;
  legacy: LegacyPage;
  /** The matching page in site.pages, when the new site already had one */
  page?: SubPage;
  liveListings?: Listing[] | null;
  communityHomes?: { listings: ListingSummary[]; total: number } | null;
  idxEnabled?: boolean;
}) {
  const listings = liveListings ?? content.featured?.listings ?? [];
  const consent = content.footer.newsletter.consent;
  const heroImage = page?.heroImage ?? HERO[legacy.slug] ?? "/video/hero-poster.jpg";
  const isPost = legacy.kind === "post";
  const wizardHero = legacy.slug === "whats-my-home-worth";

  const renderSlot = (s: Slot) => {
    switch (s.slot) {
      case "listings":
        return (
          <CommunityHomes
            name={page?.title ?? legacy.title}
            homes={communityHomes}
            kicker={s.kicker ?? "Homes for sale"}
            title={s.heading}
            intro={s.intro}
          />
        );
      case "featured":
        return listings.length > 0 ? (
          <section className="solid-section">
            <div className="featured-band lp-vertical-paddings">
              <div className="lp-container">
                <div className="featured-band__head reveal">
                  {s.kicker && <span className="featured-band__kicker">{s.kicker}</span>}
                  <h2 className="lp-h2">{s.heading}</h2>
                  {s.intro && <p className="lg-slot-intro">{s.intro}</p>}
                </div>
                <ListingsGrid listings={listings.filter((l) => !/sold|closed/i.test(l.status ?? ""))} />
              </div>
            </div>
          </section>
        ) : null;
      case "sold":
        return (
          <RecentClosings
            listings={listings.filter((l) => /sold|closed/i.test(l.status ?? ""))}
            kicker={s.kicker}
            heading={s.heading}
            intro={s.intro}
          />
        );
      case "search":
        return (
          <section className="solid-section">
            <div className="search-band lp-vertical-paddings">
              <div className="lp-container reveal">
                {s.kicker && <span className="featured-band__kicker">{s.kicker}</span>}
                <h2 className="lp-h2 search-band__title">{s.heading}</h2>
                <ListingsSearchPlaceholder listings={listings} compact />
              </div>
            </div>
          </section>
        );
      case "testimonials":
        return <Testimonials kicker={s.kicker} heading={s.heading} intro={s.intro} limit={6} />;
      case "form":
      case "guide":
        return (
          <section className="lg-band lg-band--form">
            <div className="lp-container lg-band__inner lg-band__inner--split">
              <div className="lg-band__text reveal">
                {s.kicker && <p className="lg-kicker"><Rich text={s.kicker} /></p>}
                <h2 className="lg-h2"><Rich text={s.heading ?? ""} /></h2>
                {s.intro && <p><Rich text={s.intro} /></p>}
              </div>
              <div className="lg-band__media reveal">
                <ContactForm consent={consent} />
              </div>
            </div>
          </section>
        );
      case "valuation":
        return null;
    }
  };

  return (
    <SiteChrome content={content}>
      {isPost ? (
        <header className="lg-post-head">
          <div className="lp-container lg-post-head__inner">
            <a className="lg-post-head__back" href="/blog">Blog</a>
            <h1 className="lg-post-head__title">{legacy.title}</h1>
            {legacy.published && <p className="lg-post-head__meta">{formatDate(legacy.published)} · {content.footer.agentName}</p>}
          </div>
          {legacy.cover && (
            <div className="lp-container lg-post-head__cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={legacy.cover} alt="" />
            </div>
          )}
        </header>
      ) : wizardHero ? (
        <ValuationWizard
          image={heroImage}
          title={legacy.title}
          preTitle={legacy.heroSub ?? undefined}
          consent={consent}
          areaNames={content.areas.map((a) => a.title)}
          idxEnabled={idxEnabled}
        />
      ) : (
        <section className="video-section video-section--banner">
          <div className="video-wrapper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroImage} alt="" />
          </div>
          <div className="overlay-component"></div>
          <div className="middle-content-wrapper">
            <div className="text-section">
              {page?.preTitle && legacy.kind === "community" && <h5 className="pre-title">{page.preTitle}</h5>}
              <h1 className="lp-h1">{legacy.title}</h1>
              {legacy.heroSub && <p className="lg-hero-sub">{legacy.heroSub}</p>}
            </div>
          </div>
        </section>
      )}

      {isPost ? (
        <section className="lg-band">
          <div className="lp-container">
            <LegacyBody blocks={legacy.blocks} mode="article" renderSlot={renderSlot} />
          </div>
        </section>
      ) : (
        <LegacyBody blocks={legacy.blocks} mode="bands" renderSlot={renderSlot} />
      )}

      {legacy.slug === "testimonials" && <Testimonials />}

      {isPost && <MorePosts current={legacy.slug} />}

      <section className="lg-band lg-band--cta">
        <div className="lp-container lg-cta">
          <a href={page?.cta?.href ?? "/connect"} className="lp-btn lp-btn--outline">
            {page?.cta?.label ?? "Let's Talk"}
          </a>
        </div>
      </section>
    </SiteChrome>
  );
}

/** Zillow reviews carried over from the old testimonials page */
function Testimonials({ kicker, heading, intro, limit }: { kicker?: string; heading?: string; intro?: string; limit?: number }) {
  const items = limit ? legacyTestimonials.slice(0, limit) : legacyTestimonials;
  if (items.length === 0) return null;
  return (
    <section className="lg-band lg-band--gray lg-reviews">
      <div className="lp-container">
        {(kicker || heading) && (
          <div className="lg-reviews__head reveal">
            {kicker && <p className="lg-kicker">{kicker}</p>}
            {heading && <h2 className="lg-h2">{heading}</h2>}
            {intro && <p>{intro}</p>}
          </div>
        )}
        <div className="lg-reviews__grid">
          {items.map((t, i) => (
            <figure key={i} className="lg-review reveal">
              <p className="lg-review__rating">{t.rating}</p>
              <blockquote>
                {t.text.split("\n\n").map((para, j) => <p key={j}>{para}</p>)}
              </blockquote>
              <figcaption>
                <span>{t.meta}</span>
                {t.tags.length > 0 && <span className="lg-review__tags">{t.tags.join(" · ")}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
        {limit && legacyTestimonials.length > limit && (
          <p className="lg-reviews__more"><a href="/testimonials">Read all {legacyTestimonials.length} reviews</a></p>
        )}
      </div>
    </section>
  );
}

function MorePosts({ current }: { current: string }) {
  const posts = legacyPosts().filter((p) => p.slug !== current).slice(0, 3);
  return (
    <section className="lg-band lg-band--gray">
      <div className="lp-container">
        <h2 className="lg-h2">More from the blog</h2>
        <div className="blog-grid">
          {posts.map((p) => (
            <a className="blog-card" href={`/${p.slug}`} key={p.slug}>
              <div className="blog-card__media">
                {p.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover} alt="" loading="lazy" />
                ) : (
                  <div className="blog-card__nophoto" aria-hidden="true" />
                )}
              </div>
              <div className="blog-card__body">
                <h3 className="blog-card__title">{p.title}</h3>
                {p.published && <span className="blog-card__meta">{formatDate(p.published)}</span>}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

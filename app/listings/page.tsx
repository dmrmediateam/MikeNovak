import type { Metadata } from "next";
import { Suspense } from "react";
import SiteChrome from "@/components/SiteChrome";
import ListingsBrowser from "@/components/idx/ListingsBrowser";
import ListingLeadGate from "@/components/idx/ListingLeadGate";
import ListingsSearchPlaceholder from "@/components/ListingsSearchPlaceholder";
import { site } from "@/content/site";
import { filtersFromParams } from "@/lib/idx/filterParams";
import { searchListings } from "@/lib/idx/search";
import { idxConfigured } from "@/lib/idx/config";
import { getPropertyTypes } from "@/lib/idx/propertyTypeIndex";

export const revalidate = 300;

type Params = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function toUrlSearchParams(params: Record<string, string | string[] | undefined>): URLSearchParams {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") searchParams.set(key, value);
    else if (Array.isArray(value) && value[0]) searchParams.set(key, value[0]);
  }
  return searchParams;
}

const areaNames = site.areas.slice(0, 4).map((a) => a.title).join(", ");

export async function generateMetadata({ searchParams }: Params): Promise<Metadata> {
  const params = await searchParams;
  const hasFilters = Object.keys(params).length > 0;
  const base: Metadata = {
    title: `${site.landing?.serviceArea ? `${site.landing.serviceArea} ` : ""}MLS Listings – ${site.brand.name}`,
    description: `Search every active MLS listing${areaNames ? ` across ${areaNames}` : ""} with ${site.brand.name}: filter by price, beds, baths, and neighborhood.`,
    // Every filter permutation canonicalises to the clean page, or Google
    // indexes thousands of near-duplicates of the same grid.
    alternates: { canonical: "/listings" },
  };
  // Filtered permutations stay crawlable but out of the index
  if (hasFilters) return { ...base, robots: { index: false, follow: true } };
  return base;
}

export default async function ListingsPage({ searchParams }: Params) {
  const params = await searchParams;
  const initialFilters = filtersFromParams(toUrlSearchParams(params));

  if (!idxConfigured()) {
    // Pre-IDX placeholder: native search UI over the agent's own portfolio
    const one = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : "");
    return (
      <SiteChrome content={site}>
        <SearchHero
          community={one("subdivision")}
          sub={`Browse homes ${site.footer.agentName.split(" ")[0]} has represented. Full MLS search across Lakewood Ranch is coming soon.`}
        />
        <section className="solid-section sx-body">
          <div className="lp-container adv-search-wrap">
            <ListingsSearchPlaceholder
              listings={site.featured?.listings ?? []}
              initial={{
                city: one("subdivision") || one("city") || one("address") || one("postalCode"), minPrice: one("minPrice"), maxPrice: one("maxPrice"),
                propertyTypes: one("propertyTypes"), minBeds: one("minBeds"),
                minBaths: one("minBaths"), minSqFt: one("minSqFt"), status: one("status"),
              }}
            />
          </div>
        </section>
      </SiteChrome>
    );
  }

  const [initialResponse, propertyTypeOptions] = await Promise.all([
    searchListings(initialFilters).catch(() => null),
    getPropertyTypes().catch(() => undefined),
  ]);

  return (
    <SiteChrome content={site}>
      <SearchHero
        community=""
        chips={false}
        sub="Every active listing across Lakewood Ranch, Sarasota and Bradenton, updated from Stellar MLS."
      />
      <section className="solid-section sx-body">
        <div className="lp-container lp-vertical-paddings" style={{ paddingTop: 0 }}>
          <Suspense>
            <ListingsBrowser initialFilters={initialFilters} initialResponse={initialResponse} propertyTypeOptions={propertyTypeOptions} />
          </Suspense>
        </div>
      </section>
      {/* Carried here so a heart on a result card has something to ask with.
          autoOpen is off: the view counter belongs to detail pages. */}
      {site.listingGate?.enabled && (
        <ListingLeadGate
          address=""
          mlsNumber=""
          consent={site.footer.newsletter.consent}
          heading={site.listingGate.heading}
          subheading={site.listingGate.subheading}
          dismissible={site.listingGate.dismissible}
          autoOpen={false}
        />
      )}
    </SiteChrome>
  );
}

/* Page header: aerial band with the search panel overlapping its lower edge,
   plus quick links to Mike's communities. A community param retitles it. */
function SearchHero({ community, sub, chips = true }: { community: string; sub: string; chips?: boolean }) {
  const featured = chips ? site.communities ?? [] : [];
  return (
    <section className="sx-hero" aria-labelledby="sx-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="sx-hero__img" src="/photos/clubhouse-aerial.jpg" alt="" fetchPriority="high" />
      <div className="sx-hero__shade" aria-hidden="true" />
      <div className="lp-container sx-hero__inner">
        <p className="sx-hero__kicker">{community ? "Lakewood Ranch community" : "Lakewood Ranch, Florida"}</p>
        <h1 className="sx-hero__title" id="sx-title">
          {community ? <>Homes for sale in {community}</> : <>Lakewood Ranch homes for sale</>}
        </h1>
        <p className="sx-hero__sub">{sub}</p>
        {featured.length > 0 && (
          <nav className="sx-hero__chips" aria-label="Search by community">
            {featured.map((c) => {
              const active = community && c.name.toLowerCase() === community.toLowerCase();
              return (
                <a
                  key={c.slug}
                  href={`/listings?subdivision=${encodeURIComponent(c.name)}`}
                  className={`sx-chip${active ? " is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {c.name}
                </a>
              );
            })}
            <a href="/#communities" className="sx-chip sx-chip--all">All communities</a>
          </nav>
        )}
      </div>
    </section>
  );
}

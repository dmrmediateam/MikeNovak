import IdxListingCard from "@/components/idx/IdxListingCard";
import type { ListingSummary } from "@/lib/idx/types";

/* ==========================================================================
   Community page band: that community's live MLS listings, newest first,
   with a count, quick price links and a hand-off to the full search. With no
   active listings (or before IDX is connected) it turns into an alert ask,
   so the page never shows an empty grid.
   ========================================================================== */

const PRICE_LINKS: { label: string; params: Record<string, string> }[] = [
  { label: "Under $600K", params: { maxPrice: "600000" } },
  { label: "$600K – $1M", params: { minPrice: "600000", maxPrice: "1000000" } },
  { label: "$1M – $2M", params: { minPrice: "1000000", maxPrice: "2000000" } },
  { label: "$2M+", params: { minPrice: "2000000" } },
];

export default function CommunityHomes({
  name,
  homes,
  kicker = "Homes for sale",
  title,
  intro,
}: {
  name: string;
  homes: { listings: ListingSummary[]; total: number } | null;
  /** Overrides carried over from the old community page */
  kicker?: string;
  title?: string;
  intro?: string;
}) {
  const href = (extra: Record<string, string> = {}) =>
    `/listings?${new URLSearchParams({ subdivision: name, ...extra }).toString()}`;
  const total = homes?.total ?? 0;
  const has = !!homes && homes.listings.length > 0;

  return (
    <section className="solid-section ch" aria-labelledby="ch-title">
      <div className="lp-container ch__inner">
        <div className="ch__head reveal">
          <div>
            <p className="ch__kicker">{kicker}</p>
            <h2 className="ch__title" id="ch-title">
              {title ?? `${name} homes for sale`}
            </h2>
            {intro && <p className="ch__intro">{intro}</p>}
            <p className="ch__meta">
              {has
                ? `${total.toLocaleString()} active ${total === 1 ? "listing" : "listings"} · updated from Stellar MLS`
                : homes
                  ? `No ${name} homes are on the market this minute.`
                  : `Search every ${name} listing, updated from Stellar MLS.`}
            </p>
          </div>
          <div className="ch__actions">
            <a className="ch__btn" href={has || !homes ? href() : "/connect"}>
              {has
                ? `View all ${total.toLocaleString()} ${total === 1 ? "home" : "homes"}`
                : homes
                  ? "Get new-listing alerts"
                  : `Search ${name} homes`}
            </a>
          </div>
        </div>

        <nav className="ch__prices reveal" aria-label={`Search ${name} by price`}>
          {PRICE_LINKS.map((p) => (
            <a key={p.label} href={href(p.params)} className="sx-chip">
              {p.label}
            </a>
          ))}
          <a href={href({ status: "sold" })} className="sx-chip">Recently sold</a>
        </nav>

        {has ? (
          <div className="listings-grid ch__grid">
            {homes!.listings.map((l) => (
              <IdxListingCard listing={l} key={`${l.idxId}-${l.listingId}`} />
            ))}
          </div>
        ) : homes ? (
          <div className="ch__empty reveal">
            <p>
              Homes in {name} often sell before they reach the portals. Tell Mike what you are looking for and
              he will send new listings the day they come up, including ones that never hit the open market.
            </p>
            <div className="ch__empty-actions">
              <a className="ch__btn" href="/connect">Ask Mike about {name}</a>
              <a className="ch__link" href="/listings">Search all Lakewood Ranch homes</a>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

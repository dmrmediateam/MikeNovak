import type { SiteContent } from "@/content/site";

/**
 * Logo lockup: the brokerage/team logo (when set) beside the agent logo.
 * RULE: the brokerage/team logo always renders LARGER than the agent logo.
 * Sizes live in globals.css + landing.css (.brand-lockup); never size
 * .brand-lockup__brokerage at or below .brand-lockup__agent.
 *
 * tone "both" renders light + dark copies for the header (CSS swaps them on
 * scroll); "light"/"dark" render one copy for a fixed background.
 */
export default function BrandLogos({
  brand,
  tone,
}: {
  brand: SiteContent["brand"];
  tone: "both" | "light" | "dark";
}) {
  if (!brand.logo) return null;
  const tones = tone === "both" ? (["light", "dark"] as const) : [tone];
  const swap = (t: "light" | "dark") => (tone === "both" ? ` logo-img--${t}` : "");

  return (
    <span className={`brand-lockup${brand.brokerageLogo ? " brand-lockup--co" : ""}`}>
      {brand.brokerageLogo && (
        <>
          {tones.map((t) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={`brokerage-${t}`} src={brand.brokerageLogo![t]} alt={brand.brokerageLogo!.alt ?? brand.tagline} className={`brand-lockup__brokerage${swap(t)}`} />
          ))}
          <span className="brand-lockup__rule" aria-hidden="true" />
        </>
      )}
      {tones.map((t) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={`agent-${t}`} src={brand.logo![t]} alt={brand.name} className={`brand-lockup__agent${swap(t)}`} />
      ))}
    </span>
  );
}

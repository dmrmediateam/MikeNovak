import Script from "next/script";

/* ==========================================================================
   Client reviews band on the homepage, directly above "Our Areas of
   Expertise". The reviews themselves come from an Elfsight All-in-One
   Reviews widget: its layout, colors and which reviews show are set in the
   Elfsight dashboard; this section supplies the heading and the space
   around it. Configure with `homeReviews` in content/site.ts.
   ========================================================================== */

export default function HomeReviews({
  appId,
  eyebrow = "Client Reviews",
  title,
  moreHref,
  moreLabel = "Read all reviews",
}: {
  appId: string;
  eyebrow?: string;
  title: string;
  /** Page with every review; adds a link under the widget */
  moreHref?: string;
  moreLabel?: string;
}) {
  return (
    <section className="home-reviews" aria-labelledby="home-reviews-title">
      <div className="lp-container">
        <header className="home-reviews__head reveal">
          <p className="cx__eyebrow">{eyebrow}</p>
          <h2 className="cx__title" id="home-reviews-title">{title}</h2>
        </header>
        <div className="home-reviews__widget">
          <div className={`elfsight-app-${appId}`} data-elfsight-app-lazy></div>
        </div>
        {moreHref && (
          <p className="home-reviews__more">
            <a href={moreHref} className="lp-btn lp-btn--outline">{moreLabel}</a>
          </p>
        )}
      </div>
      <Script src="https://elfsightcdn.com/platform.js" strategy="lazyOnload" />
    </section>
  );
}

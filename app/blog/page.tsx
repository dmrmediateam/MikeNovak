import type { Metadata } from "next";
import SiteChrome from "@/components/SiteChrome";
import { site } from "@/content/site";
import { blogImageUrl, getPosts } from "@/lib/blog";
import { legacyPosts } from "@/lib/legacy";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `Market Insights & Blog – ${site.brand.name}`,
  description: `Buyer and seller guidance, market updates, and neighborhood insight from ${site.footer.agentName}.`,
  alternates: { canonical: "/blog" },
};

const CATEGORY_LABELS: Record<string, string> = {
  "buyer-tips": "Buyer Tips",
  "seller-tips": "Seller Tips",
  "market-updates": "Market Updates",
  neighborhoods: "Neighborhoods",
  lifestyle: "Lifestyle",
};

function formatDate(iso?: string): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogIndexPage() {
  const sanityPosts = await getPosts();
  // Sanity posts first, then every post carried over from the old site
  const posts = [
    ...sanityPosts.map((p) => ({ ...p, href: `/blog/${p.slug}`, img: p.coverImage ? blogImageUrl(p.coverImage, 900) : null })),
    ...legacyPosts().map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.metaDescription,
      publishedAt: p.published,
      author: undefined as string | undefined,
      category: undefined as string | undefined,
      coverImage: undefined as { alt?: string } | undefined,
      href: `/${p.slug}`,
      img: p.cover,
    })),
  ];

  return (
    <SiteChrome content={site}>
      <section className="idx-page-head">
        <div className="lp-container">
          <span className="idx-page-head__eyebrow">Market Insights</span>
          <h1>Notes from the Market</h1>
          <p className="idx-page-head__sub">
            Buyer and seller guidance, market updates, and neighborhood insight from {site.footer.agentName}.
          </p>
        </div>
      </section>

      <section className="solid-section">
        <div className="lp-container lp-vertical-paddings blog-index">
          {posts.length === 0 ? (
            <div className="blog-empty reveal">
              <h2 className="lp-h2">Stories Coming Soon</h2>
              <p>
                We are preparing market updates and neighborhood guides. In the meantime,{" "}
                <a href="/connect">reach out directly</a> with any question about the market.
              </p>
            </div>
          ) : (
            <div className="blog-grid">
              {posts.map((post, i) => {
                const img = post.img;
                return (
                  <a className="blog-card reveal" data-delay={(i % 3) * 100 || undefined} href={post.href} key={post.slug}>
                    <div className="blog-card__media">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt={post.coverImage?.alt ?? post.title} loading={i < 3 ? "eager" : "lazy"} />
                      ) : (
                        <div className="blog-card__nophoto" aria-hidden="true" />
                      )}
                    </div>
                    <div className="blog-card__body">
                      {post.category && <span className="blog-card__category">{CATEGORY_LABELS[post.category] ?? post.category}</span>}
                      <h2 className="blog-card__title">{post.title}</h2>
                      {post.excerpt && <p className="blog-card__excerpt">{post.excerpt}</p>}
                      <span className="blog-card__meta">
                        {[formatDate(post.publishedAt), post.author ?? site.footer.agentName].filter(Boolean).join(" · ")}
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </SiteChrome>
  );
}

import type { Metadata } from "next";
import SiteChrome from "@/components/SiteChrome";
import PostGrid from "@/components/blog/PostGrid";
import PostTags from "@/components/blog/PostTags";
import { site } from "@/content/site";
import { allPostCards, tagCounts } from "@/lib/posts";

export const revalidate = 300;

/* Title, description and heading copy carried over from the old site's /blog/ */
export const metadata: Metadata = {
  title: "Real Estate Insights & Tips | Mike Novak’s Blog",
  description:
    "Stay informed with Mike Novak’s real estate blog. Get expert advice and tips on buying, selling, and investing in properties.",
  alternates: { canonical: "/blog" },
};

export default async function BlogIndexPage() {
  const posts = await allPostCards();
  const tags = tagCounts(posts).slice(0, 12);

  return (
    <SiteChrome content={site}>
      <section className="idx-page-head">
        <div className="lp-container">
          <span className="idx-page-head__eyebrow">Blog</span>
          <h1>Local news &amp; advice</h1>
          <p className="idx-page-head__sub">Stay Informed, Stay Inspired: Explore My Real Estate Blog</p>
          <p className="blog-head__cta">
            <a href="/connect" className="lp-btn lp-btn--outline">Work with me</a>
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
            <>
              <PostGrid posts={posts} />
              <PostTags tags={tags} label="Popular tags" />
            </>
          )}
        </div>
      </section>
    </SiteChrome>
  );
}

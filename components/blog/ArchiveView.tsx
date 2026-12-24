import SiteChrome from "@/components/SiteChrome";
import PostGrid from "@/components/blog/PostGrid";
import { site } from "@/content/site";
import type { PostCard } from "@/lib/posts";

/** A tag or author archive: the old site's "Tag: …" / "Author: …" pages in the new design */
export default function ArchiveView({ kind, name, posts }: { kind: "Tag" | "Author"; name: string; posts: PostCard[] }) {
  return (
    <SiteChrome content={site}>
      <section className="idx-page-head">
        <div className="lp-container">
          <a className="idx-page-head__eyebrow" href="/blog">Blog</a>
          <h1>{kind}: {name}</h1>
          <p className="idx-page-head__sub">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </p>
        </div>
      </section>
      <section className="solid-section">
        <div className="lp-container lp-vertical-paddings blog-index">
          <PostGrid posts={posts} />
          <p className="blog-archive__back">
            <a href="/blog">All posts</a>
          </p>
        </div>
      </section>
    </SiteChrome>
  );
}

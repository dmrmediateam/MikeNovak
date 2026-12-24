import type { PostCard } from "@/lib/posts";

/** Dates stored without a time ("2026-11-27") are read at noon so they never slip a day */
export function formatPostDate(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00` : iso);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

/** The card grid shared by the blog index and the tag and author archives */
export default function PostGrid({ posts, headingLevel = "h2" }: { posts: PostCard[]; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <div className="blog-grid">
      {posts.map((post, i) => (
        <a className="blog-card reveal" data-delay={(i % 3) * 100 || undefined} href={post.href} key={post.href}>
          <div className="blog-card__media">
            {post.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.img} alt={post.alt ?? post.title} loading={i < 3 ? "eager" : "lazy"} />
            ) : (
              <div className="blog-card__nophoto" aria-hidden="true" />
            )}
          </div>
          <div className="blog-card__body">
            {post.categories.length > 0 && <span className="blog-card__category">{post.categories.join(", ")}</span>}
            <Heading className="blog-card__title">{post.title}</Heading>
            {post.excerpt && <p className="blog-card__excerpt">{post.excerpt}</p>}
            <span className="blog-card__meta">
              {[formatPostDate(post.publishedAt), post.author].filter(Boolean).join(" · ")}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}

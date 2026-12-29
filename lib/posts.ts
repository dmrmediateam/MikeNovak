import "server-only";
import { site } from "@/content/site";
import { blogImageUrl, getPosts, tagSlug } from "@/lib/blog";
import { categoryName, legacyAuthor, legacyPosts, legacyTags, legacyTerms, type Term } from "@/lib/legacy";

/* ==========================================================================
   One list of every blog post, whatever its source: posts written in Sanity
   and the example post kept from the old site, all at /blog/<slug>. The blog
   index and the tag and author archives all read from here.
   ========================================================================== */

export interface PostCard {
  slug: string;
  href: string;
  title: string;
  excerpt?: string;
  img: string | null;
  alt?: string;
  publishedAt?: string;
  author: string;
  categories: string[];
  tags: Term[];
}

export const CATEGORY_LABELS: Record<string, string> = {
  "buyer-tips": "Buyer Tips",
  "seller-tips": "Seller Tips",
  "market-updates": "Market Updates",
  neighborhoods: "Neighborhoods",
  lifestyle: "Lifestyle",
};

/** Category labels for a Sanity post: its categories, else the older single category */
export function postCategories(p: { categories?: string[]; category?: string }): string[] {
  if (p.categories?.length) return p.categories.map(categoryName);
  return p.category ? [CATEGORY_LABELS[p.category] ?? p.category] : [];
}

/** Tag names keep the spelling the old blog used when the slug matches one of its tags */
const legacyTagBySlug = new Map(legacyTags.map((t) => [t.slug, t]));

export function toTerms(names: string[] | undefined): Term[] {
  const seen = new Set<string>();
  const out: Term[] = [];
  for (const name of names ?? []) {
    const slug = tagSlug(name);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push(legacyTagBySlug.get(slug) ?? { slug, name });
  }
  return out;
}

/** The address of the author archive (the old site's /author/<slug>/) */
export const authorHref = `/author/${legacyAuthor.slug}`;

/** Every post, newest first. Sanity wins when a post exists in both places. */
export async function allPostCards(): Promise<PostCard[]> {
  const agent = site.footer.agentName;
  const sanityPosts = await getPosts();
  const inSanity = new Set(sanityPosts.map((p) => p.slug));
  const cards: PostCard[] = [
    ...sanityPosts.map((p) => ({
      slug: p.slug,
      href: `/blog/${p.slug}`,
      title: p.title,
      excerpt: p.excerpt,
      img: p.coverImage ? blogImageUrl(p.coverImage, 900) : null,
      alt: (p.coverImage as { alt?: string } | undefined)?.alt,
      publishedAt: p.publishedAt,
      author: p.author ?? agent,
      categories: postCategories(p),
      tags: toTerms(p.tags),
    })),
    ...legacyPosts().filter((p) => !inSanity.has(p.slug)).map((p) => {
      const terms = legacyTerms(p.slug);
      return {
        slug: p.slug,
        href: `/blog/${p.slug}`,
        title: p.title,
        excerpt: p.metaDescription,
        img: p.cover,
        publishedAt: p.published,
        author: agent,
        categories: terms.categories.map((c) => c.name),
        tags: terms.tags,
      };
    }),
  ];
  return cards.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}

/** Every tag in use, with the number of posts filed under it */
export function tagCounts(cards: PostCard[]): (Term & { count: number })[] {
  const counts = new Map<string, Term & { count: number }>();
  for (const card of cards) {
    for (const tag of card.tags) {
      const entry = counts.get(tag.slug) ?? { ...tag, count: 0 };
      entry.count++;
      counts.set(tag.slug, entry);
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

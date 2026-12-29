import "server-only";
import manifest from "@/content/legacy/_manifest.json";
import testimonialsData from "@/content/legacy/_testimonials.json";
import taxonomyData from "@/content/legacy/_taxonomy.json";

/* ==========================================================================
   Copy carried over word for word from Mike's previous site
   (lakewoodranchlifestyle.com): every community page, the core pages and the
   blog. content/legacy/<slug>.json is generated from the live pages; only the
   layout is new. Server-only, so none of it ships in client bundles.
   ========================================================================== */

export type LegacyKind = "community" | "core" | "post";

export type LegacyBlock =
  | { k: "kicker" | "p" | "quote"; text: string }
  | { k: "h2" | "h3" | "h4"; text: string }
  | { k: "ul" | "ol"; items: string[] }
  | { k: "img"; src: string; alt: string }
  | { k: "gallery"; images: { src: string; alt: string }[] }
  | { k: "map"; src: string }
  | { k: "video"; src: string; file?: boolean }
  | { k: "steps"; items: { n: string; title: string; text: string[] }[] }
  | { k: "faq"; items: { q: string; a: LegacyBlock[] }[] }
  | {
      k: "slot";
      slot: "listings" | "featured" | "sold" | "search" | "testimonials" | "form" | "guide" | "valuation";
      kicker?: string;
      heading?: string;
      intro?: string;
    };

export interface LegacyEntry {
  slug: string;
  kind: LegacyKind;
  title: string;
  heroSub: string | null;
  metaTitle: string;
  metaDescription: string;
  cover: string | null;
  published: string;
}

export interface LegacyPage extends LegacyEntry {
  oldUrl: string;
  modified: string;
  blocks: LegacyBlock[];
}

export interface Testimonial {
  rating: string;
  meta: string;
  tags: string[];
  text: string;
}

export const legacyManifest = manifest as LegacyEntry[];
export const legacyTestimonials = testimonialsData as Testimonial[];

const bySlug = new Map(legacyManifest.map((m) => [m.slug, m]));

export function legacyEntry(slug: string): LegacyEntry | undefined {
  return bySlug.get(slug);
}

export async function getLegacyPage(slug: string): Promise<LegacyPage | null> {
  if (!bySlug.has(slug)) return null;
  const mod = await import(`@/content/legacy/${slug}.json`);
  return (mod.default ?? mod) as LegacyPage;
}

/** Old blog posts, newest first */
export function legacyPosts(): LegacyEntry[] {
  return legacyManifest
    .filter((m) => m.kind === "post")
    .sort((a, b) => (b.published || "").localeCompare(a.published || ""));
}

/* ---- Tags, categories and the author archive from the old blog ---- */

export interface Term {
  slug: string;
  name: string;
}

const taxonomy = taxonomyData as {
  author: Term;
  tags: Term[];
  categories: Term[];
  posts: Record<string, { categories: string[]; tags: string[] }>;
};

/** The old site's single author; its slug is the old /author/<slug>/ URL */
export const legacyAuthor = taxonomy.author;
export const legacyTags = taxonomy.tags;

const tagBySlug = new Map(taxonomy.tags.map((t) => [t.slug, t]));
const categoryBySlug = new Map(taxonomy.categories.map((c) => [c.slug, c]));

/** Display name of a blog category slug (the old blog's categories) */
export function categoryName(slug: string): string {
  return categoryBySlug.get(slug)?.name ?? slug;
}

/** Categories and tags an old post was filed under */
export function legacyTerms(slug: string): { categories: Term[]; tags: Term[] } {
  const terms = taxonomy.posts[slug];
  if (!terms) return { categories: [], tags: [] };
  return {
    categories: terms.categories.flatMap((c) => categoryBySlug.get(c) ?? []),
    tags: terms.tags.flatMap((t) => tagBySlug.get(t) ?? []),
  };
}

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ArchiveView from "@/components/blog/ArchiveView";
import { site } from "@/content/site";
import { legacyTags } from "@/lib/legacy";
import { allPostCards, tagCounts } from "@/lib/posts";

/* The old site's /tag/<slug>/ archives, at the same addresses. A tag added
   to a post in Sanity gets its page here too. */

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return tagCounts(await allPostCards()).map((tag) => ({ slug: tag.slug }));
}

async function load(slug: string) {
  const posts = (await allPostCards()).filter((p) => p.tags.some((t) => t.slug === slug));
  const tag = posts[0]?.tags.find((t) => t.slug === slug);
  return tag ? { tag, posts } : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const archive = await load(slug);
  if (!archive) return { title: `Blog – ${site.brand.name}`, robots: { index: false } };
  return {
    title: `${archive.tag.name} Archives – ${site.brand.name}`,
    alternates: { canonical: `/tag/${slug}` },
  };
}

export default async function TagPage({ params }: Params) {
  const { slug } = await params;
  const archive = await load(slug);
  if (!archive) {
    // A tag from the old blog with no posts under it right now
    if (legacyTags.some((t) => t.slug === slug)) redirect("/blog");
    notFound();
  }
  return <ArchiveView kind="Tag" name={archive.tag.name} posts={archive.posts} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArchiveView from "@/components/blog/ArchiveView";
import { site } from "@/content/site";
import { legacyAuthor } from "@/lib/legacy";
import { allPostCards } from "@/lib/posts";

/* The old site's one author archive, at the same address. It lists every
   post by the agent: the carried-over posts and any written in Sanity. */

export const revalidate = 300;
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [{ slug: legacyAuthor.slug }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${legacyAuthor.name}, Author at ${site.brand.name}`,
    alternates: { canonical: `/author/${slug}` },
  };
}

export default async function AuthorPage({ params }: Params) {
  const { slug } = await params;
  if (slug !== legacyAuthor.slug) notFound();
  const posts = (await allPostCards()).filter((p) => p.author === site.footer.agentName);
  return <ArchiveView kind="Author" name={legacyAuthor.name} posts={posts} />;
}

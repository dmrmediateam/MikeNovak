import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SubPageView from "@/components/SubPageView";
import { getFeaturedListings, mergeFeatured } from "@/lib/idxbroker";
import { idxConfigured } from "@/lib/idx/config";
import { getCommunityListings } from "@/lib/idx/search";
import { site } from "@/content/site";

export function generateStaticParams() {
  // /listings is the native IDX search route; the config's "listings" page
  // remains available in client-slug scopes only
  return site.pages.filter((page) => page.slug !== "listings").map((page) => ({ slug: page.slug }));
}

export const dynamicParams = false;

// Community pages carry live MLS listings; rebuild them every 30 minutes
export const revalidate = 1800;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = site.pages.find((p) => p.slug === slug);
  return {
    title: page ? `${page.title} – ${site.brand.name}` : site.meta.title,
    description: page?.intro?.[0] ?? site.meta.description,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = site.pages.find((p) => p.slug === slug);
  if (!page) notFound();
  const liveListings =
    page.type === "listings" || page.showListings
      ? mergeFeatured(await getFeaturedListings(), site.featured?.listings)
      : null;
  const communityHomes =
    page.community && idxConfigured()
      ? await getCommunityListings(page.community, 6).catch(() => null)
      : null;
  return (
    <SubPageView
      idxEnabled={idxConfigured()}
      liveListings={liveListings}
      communityHomes={communityHomes}
      content={site}
      page={page}
    />
  );
}

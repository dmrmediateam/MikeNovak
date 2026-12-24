import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SubPageView from "@/components/SubPageView";
import LegacyPageView from "@/components/legacy/LegacyPageView";
import { getFeaturedListings, mergeFeatured } from "@/lib/idxbroker";
import { idxConfigured } from "@/lib/idx/config";
import { getCommunityListings } from "@/lib/idx/search";
import { getLegacyPage, legacyEntry, legacyManifest } from "@/lib/legacy";
import { site } from "@/content/site";

export function generateStaticParams() {
  // /listings is the native IDX search route; the config's "listings" page
  // remains available in client-slug scopes only
  const slugs = new Set(site.pages.filter((page) => page.slug !== "listings").map((page) => page.slug));
  // Every page carried over from the old site keeps its URL. Posts moved to
  // /blog/<slug> (redirected in next.config.mjs).
  for (const m of legacyManifest) if (m.kind !== "post") slugs.add(m.slug);
  return [...slugs].map((slug) => ({ slug }));
}

export const dynamicParams = false;

// Community pages carry live MLS listings; rebuild them every 30 minutes
export const revalidate = 1800;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const legacy = legacyEntry(slug);
  if (legacy) {
    const title = legacy.metaTitle.replace(/\s*[-|–]\s*Mike Novak$/, "");
    return {
      title: `${title} – ${site.brand.name}`,
      description: legacy.metaDescription || undefined,
      alternates: { canonical: `/${slug}` },
      openGraph: legacy.cover ? { images: [legacy.cover] } : undefined,
    };
  }
  const page = site.pages.find((p) => p.slug === slug);
  return {
    title: page ? `${page.title} – ${site.brand.name}` : site.meta.title,
    description: page?.intro?.[0] ?? site.meta.description,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = site.pages.find((p) => p.slug === slug);
  const legacy = await getLegacyPage(slug);
  if (!page && !legacy) notFound();

  const community = page?.community ?? (legacy?.kind === "community" ? slug : undefined);
  const wantsListings =
    page?.type === "listings" ||
    page?.showListings ||
    !!legacy?.blocks.some((b) => b.k === "slot" && (b.slot === "featured" || b.slot === "sold" || b.slot === "search"));
  const liveListings = wantsListings ? mergeFeatured(await getFeaturedListings(), site.featured?.listings) : null;
  const communityHomes =
    community && idxConfigured() ? await getCommunityListings(community, 6).catch(() => null) : null;

  if (legacy) {
    return (
      <LegacyPageView
        content={site}
        legacy={legacy}
        page={page}
        liveListings={liveListings}
        communityHomes={communityHomes}
        idxEnabled={idxConfigured()}
      />
    );
  }
  return (
    <SubPageView
      idxEnabled={idxConfigured()}
      liveListings={liveListings}
      communityHomes={communityHomes}
      content={site}
      page={page!}
    />
  );
}

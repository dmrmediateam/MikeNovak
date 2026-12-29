import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { legalDocs } from "@/lib/legal";
import { getPostSlugs } from "@/lib/blog";
import { legacyManifest } from "@/lib/legacy";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = site.meta.siteUrl ?? "https://example.com";
  const now = new Date();
  const postSlugs = await getPostSlugs();
  return [
    { url: siteUrl, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/listings`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    ...site.pages
      .filter((page) => page.slug !== "listings")
      .map((page) => ({
        url: `${siteUrl}/${page.slug}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    // pages carried over from the old site (communities are already in site.pages);
    // the example post kept from the old blog is at /blog/<slug>
    ...legacyManifest
      .filter((m) => !site.pages.some((p) => p.slug === m.slug) && !(m.kind === "post" && postSlugs.includes(m.slug)))
      .map((m) => ({
        url: m.kind === "post" ? `${siteUrl}/blog/${m.slug}` : `${siteUrl}/${m.slug}`,
        lastModified: m.published ? new Date(m.published) : now,
        changeFrequency: "monthly" as const,
        priority: m.kind === "post" ? 0.6 : 0.7,
      })),
    { url: `${siteUrl}/blog`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.6 },
    ...postSlugs.map((slug) => ({
      url: `${siteUrl}/blog/${slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...legalDocs(site).map((doc) => ({
      url: `${siteUrl}/legal/${doc.slug}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}

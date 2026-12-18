import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import SiteChrome from "@/components/SiteChrome";
import { site } from "@/content/site";
import { blogImageUrl, getPost, getPostSlugs } from "@/lib/blog";

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

const siteUrl = site.meta.siteUrl ?? "https://example.com";

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: `Blog – ${site.brand.name}`, robots: { index: false } };
  const title = post.seo?.metaTitle ?? `${post.title} – ${site.brand.name}`;
  const description = post.seo?.metaDescription ?? post.excerpt ?? site.meta.description;
  const url = `${siteUrl}/blog/${slug}`;
  const image = post.coverImage ? blogImageUrl(post.coverImage, 1200) : null;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", ...(image ? { images: [{ url: image }] } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(image ? { images: [image] } : {}) },
  };
}

function formatDate(iso?: string): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

/* Body images render through the Sanity image CDN at a sane width */
const components: PortableTextComponents = {
  types: {
    image: ({ value }) => {
      const url = blogImageUrl(value, 1400);
      if (!url) return null;
      // eslint-disable-next-line @next/next/no-img-element
      return <img className="blog-post__image" src={url} alt={value.alt ?? ""} loading="lazy" />;
    },
  },
};

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const author = post.author ?? site.footer.agentName;
  const cover = post.coverImage ? blogImageUrl(post.coverImage, 1800) : null;
  const url = `${siteUrl}/blog/${slug}`;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url,
    ...(cover ? { image: [cover] } : {}),
    datePublished: post.publishedAt,
    author: { "@type": "Person", name: author },
    publisher: { "@type": "Organization", name: site.brand.name, url: siteUrl },
    mainEntityOfPage: url,
  };

  return (
    <SiteChrome content={site}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <article className="solid-section blog-post">
        <header className="blog-post__head lp-container">
          <a className="blog-post__back" href="/blog">Back to all stories</a>
          <h1 className="blog-post__title">{post.title}</h1>
          <p className="blog-post__meta">
            {[formatDate(post.publishedAt), author].filter(Boolean).join(" · ")}
          </p>
        </header>
        {cover && (
          <div className="blog-post__cover lp-container">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt={post.coverImage?.alt ?? post.title} />
          </div>
        )}
        <div className="blog-post__body lp-container">
          <PortableText value={post.body as never} components={components} />
        </div>
        <footer className="blog-post__cta lp-container">
          <p>
            Questions about the market? <a href="/connect">Talk to {site.footer.agentName.split(" ")[0]} directly</a>.
          </p>
        </footer>
      </article>
    </SiteChrome>
  );
}

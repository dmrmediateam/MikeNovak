import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import ArticleView from "@/components/blog/ArticleView";
import LegacyBody from "@/components/legacy/LegacyBody";
import { site } from "@/content/site";
import oldPostSlugs from "@/content/legacy/_old-post-slugs.json";
import { buildToc, countWords, readMinutes, type TocItem } from "@/lib/article";
import { blogImageUrl, getPost, getPostSlugs, type Post } from "@/lib/blog";
import { getLegacyPage, legacyPosts, legacyTerms, type LegacyBlock, type LegacyPage } from "@/lib/legacy";
import { allPostCards, authorHref, postCategories, toTerms } from "@/lib/posts";

/* ==========================================================================
   /blog/<slug>: one post, laid out by the template in
   components/blog/ArticleView.tsx.

   A post comes from Sanity. Until a post exists there, the example post kept
   from the old site (content/legacy, kind "post") renders through the same
   template, so the layout can be seen with real copy. Addresses of the old
   site's other posts land on the blog index until they are written in Sanity
   under the same slug.
   ========================================================================== */

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };

const siteUrl = site.meta.siteUrl ?? "https://example.com";

export async function generateStaticParams() {
  const slugs = new Set([...(await getPostSlugs()), ...legacyPosts().map((p) => p.slug)]);
  return [...slugs].map((slug) => ({ slug }));
}

type Loaded = { kind: "sanity"; post: Post } | { kind: "legacy"; post: LegacyPage } | null;

async function load(slug: string): Promise<Loaded> {
  const post = await getPost(slug);
  if (post) return { kind: "sanity", post };
  if (legacyPosts().some((p) => p.slug === slug)) {
    const legacy = await getLegacyPage(slug);
    if (legacy) return { kind: "legacy", post: legacy };
  }
  return null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await load(slug);
  if (!loaded) return { title: `Blog – ${site.brand.name}`, robots: { index: false } };
  const url = `${siteUrl}/blog/${slug}`;
  let title: string;
  let description: string;
  let image: string | null;
  if (loaded.kind === "sanity") {
    const { post } = loaded;
    title = post.seo?.metaTitle ?? `${post.title} – ${site.brand.name}`;
    description = post.seo?.metaDescription ?? post.excerpt ?? site.meta.description;
    image = post.coverImage ? blogImageUrl(post.coverImage, 1200) : null;
  } else {
    const { post } = loaded;
    title = `${post.metaTitle.replace(/\s*[-|–]\s*Mike Novak$/, "")} – ${site.brand.name}`;
    description = post.metaDescription || site.meta.description;
    image = post.cover;
  }
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", ...(image ? { images: [{ url: image }] } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(image ? { images: [image] } : {}) },
  };
}

/* ---- Sanity body: portable text ---- */

/** Any YouTube link (watch, youtu.be, shorts or embed) as an embed address */
function youtubeEmbed(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

type SanityImg = { alt?: string; asset?: unknown };
type FaqValue = { items?: { _key: string; question: string; answer?: unknown[] }[] };

type PtBlock = { _type?: string; _key?: string; style?: string; children?: { text?: string }[] };

function ptText(block: PtBlock): string {
  return (block.children ?? []).map((c) => c.text ?? "").join("");
}

function sanityBody(post: Post): { toc: TocItem[]; words: number; body: React.ReactNode } {
  const blocks = (post.body ?? []) as PtBlock[];
  const headings = blocks.filter((b) => b._type === "block" && b.style === "h2");
  const toc = buildToc(headings.map(ptText));
  const idByKey = new Map(headings.map((b, i) => [b._key, toc[i].id]));
  const words = blocks.reduce((n, b) => n + (b._type === "block" ? countWords(ptText(b)) : 0), 0);
  const answerComponents: PortableTextComponents = {
    marks: {
      link: ({ children, value }) => {
        const href: string = value?.href ?? "#";
        const external = /^https?:\/\//.test(href);
        return (
          <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {children}
          </a>
        );
      },
    },
  };
  const components: PortableTextComponents = {
    block: {
      // Section headings carry the anchors "In this article" links to
      h2: ({ children, value }) => <h2 id={idByKey.get(value._key)}>{children}</h2>,
      kicker: ({ children }) => <p className="lg-kicker">{children}</p>,
    },
    marks: {
      link: ({ children, value }) => {
        const href: string = value?.href ?? "#";
        const external = /^https?:\/\//.test(href);
        return (
          <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {children}
          </a>
        );
      },
    },
    types: {
      gallery: ({ value }) => {
        const images = ((value?.images ?? []) as SanityImg[]).flatMap((img) => {
          const src = blogImageUrl(img as never, 1400);
          return src ? [{ src, alt: img.alt ?? "" }] : [];
        });
        if (!images.length) return null;
        return (
          <div className={`lg-gallery${images.length === 2 ? " lg-gallery--two" : ""}`}>
            {images.map((img, i) => (
              <a key={i} href={img.src} className="lg-gallery__item" target="_blank" rel="noopener">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} loading="lazy" />
              </a>
            ))}
          </div>
        );
      },
      youtube: ({ value }) => {
        const src = youtubeEmbed(value?.url ?? "");
        if (!src) return null;
        return (
          <div className="lg-video">
            <iframe
              src={src}
              title="Video"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        );
      },
      faq: ({ value }) => (
        <div className="lg-faq">
          {((value as FaqValue)?.items ?? []).map((item) => (
            <details key={item._key} className="lg-faq__item">
              <summary>
                <span>{item.question}</span>
                <i aria-hidden="true" />
              </summary>
              <div className="lg-faq__a">
                <PortableText value={(item.answer ?? []) as never} components={answerComponents} />
              </div>
            </details>
          ))}
        </div>
      ),
      // Body images render through the Sanity image CDN at a sane width
      image: ({ value }) => {
        const url = blogImageUrl(value, 1400);
        if (!url) return null;
        return (
          <figure className="blog-post__figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="blog-post__image" src={url} alt={value.alt ?? ""} loading="lazy" />
            {value.caption && <figcaption>{value.caption}</figcaption>}
          </figure>
        );
      },
    },
  };
  return {
    toc,
    words,
    body: (
      <div className="blog-post__body">
        <PortableText value={post.body as never} components={components} />
      </div>
    ),
  };
}

/* ---- Example post: blocks carried over from the old site ---- */

function legacyWords(blocks: LegacyBlock[]): number {
  let n = 0;
  for (const b of blocks) {
    if ("text" in b) n += countWords(b.text);
    else if (b.k === "ul" || b.k === "ol") n += b.items.reduce((s, t) => s + countWords(t), 0);
    else if (b.k === "faq") n += b.items.reduce((s, item) => s + countWords(item.q) + legacyWords(item.a), 0);
  }
  return n;
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const loaded = await load(slug);
  if (!loaded) {
    // An old post that has not been rewritten in Sanity yet
    if ((oldPostSlugs as string[]).includes(slug)) redirect("/blog");
    notFound();
  }

  const url = `${siteUrl}/blog/${slug}`;
  const more = (await allPostCards()).filter((p) => p.href !== `/blog/${slug}`).slice(0, 3);
  const agent = site.footer.agentName;

  let view: {
    title: string;
    summary?: string;
    cover: { src: string; alt?: string } | null;
    publishedAt?: string;
    author: string;
    categories: string[];
    tags: ReturnType<typeof toTerms>;
    toc: TocItem[];
    words: number;
    body: React.ReactNode;
  };

  if (loaded.kind === "sanity") {
    const { post } = loaded;
    const coverUrl = post.coverImage ? blogImageUrl(post.coverImage, 1800) : null;
    view = {
      title: post.title,
      summary: post.excerpt,
      cover: coverUrl ? { src: coverUrl, alt: (post.coverImage as { alt?: string } | undefined)?.alt } : null,
      publishedAt: post.publishedAt,
      author: post.author ?? agent,
      categories: postCategories(post),
      tags: toTerms(post.tags),
      ...sanityBody(post),
    };
  } else {
    const { post } = loaded;
    const terms = legacyTerms(post.slug);
    const toc = buildToc(post.blocks.flatMap((b) => (b.k === "h2" ? [b.text] : [])));
    view = {
      title: post.title,
      summary: post.metaDescription || undefined,
      cover: post.cover ? { src: post.cover } : null,
      publishedAt: post.published || undefined,
      author: agent,
      categories: terms.categories.map((c) => c.name),
      tags: terms.tags,
      toc,
      words: legacyWords(post.blocks),
      body: <LegacyBody blocks={post.blocks} mode="article" headingIds={toc.map((t) => t.id)} renderSlot={() => null} />,
    };
  }

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: view.title,
    description: view.summary,
    url,
    ...(view.cover ? { image: [view.cover.src.startsWith("/") ? `${siteUrl}${view.cover.src}` : view.cover.src] } : {}),
    datePublished: view.publishedAt,
    author: { "@type": "Person", name: view.author },
    publisher: { "@type": "Organization", name: site.brand.name, url: siteUrl },
    mainEntityOfPage: url,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <ArticleView
        content={site}
        url={url}
        title={view.title}
        summary={view.summary}
        cover={view.cover}
        publishedAt={view.publishedAt}
        author={view.author}
        authorHref={view.author === agent ? authorHref : undefined}
        categories={view.categories}
        tags={view.tags}
        toc={view.toc}
        minutes={readMinutes(view.words)}
        more={more}
      >
        {view.body}
      </ArticleView>
    </>
  );
}

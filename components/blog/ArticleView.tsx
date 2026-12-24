import type { ReactNode } from "react";
import SiteChrome from "@/components/SiteChrome";
import PostGrid, { formatPostDate } from "@/components/blog/PostGrid";
import PostTags from "@/components/blog/PostTags";
import ShareLinks from "@/components/blog/ShareLinks";
import type { SiteContent } from "@/content/site";
import type { TocItem } from "@/lib/article";
import type { Term } from "@/lib/legacy";
import type { PostCard } from "@/lib/posts";

/* ==========================================================================
   The blog post template: every post at /blog/<slug> is laid out here,
   whatever wrote its body (Sanity, or a post carried over from the old site).

     header   Blog / category trail, title, summary, byline with share links
     cover    wide photograph
     body     one reading column, with a sticky side rail on wide screens:
              "In this article" (one entry per section heading) and a
              contact card
     footer   tags, about the author, more posts

   A post supplies its own words and pictures; everything around them comes
   from here and from content/site.ts.
   ========================================================================== */

export interface ArticleProps {
  content: SiteContent;
  /** Canonical address, used by the share links */
  url: string;
  title: string;
  /** One or two sentences under the title */
  summary?: string;
  cover?: { src: string; alt?: string } | null;
  publishedAt?: string;
  author: string;
  /** Links the byline to the author archive */
  authorHref?: string;
  categories: string[];
  tags: Term[];
  toc: TocItem[];
  minutes: number;
  /** Other posts for the "More from the blog" row */
  more: PostCard[];
  /** The post body */
  children: ReactNode;
}

function Toc({ toc }: { toc: TocItem[] }) {
  return (
    <ol>
      {toc.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`}>{item.text}</a>
        </li>
      ))}
    </ol>
  );
}

export default function ArticleView({
  content,
  url,
  title,
  summary,
  cover,
  publishedAt,
  author,
  authorHref,
  categories,
  tags,
  toc,
  minutes,
  more,
  children,
}: ArticleProps) {
  const date = formatPostDate(publishedAt);
  const firstName = content.footer.agentName.split(" ")[0];
  const byAgent = author === content.footer.agentName;
  const portrait = byAgent ? content.about.image : null;
  const phone = content.contact?.phone;
  const showToc = toc.length >= 3;

  return (
    <SiteChrome content={content}>
      <article className="art">
        <header className="art-head lp-container">
          <nav className="art-trail" aria-label="Breadcrumb">
            <a href="/blog">Blog</a>
            {categories.map((category) => (
              <span key={category}>{category}</span>
            ))}
          </nav>
          <h1 className="art-title">{title}</h1>
          {summary && <p className="art-summary">{summary}</p>}
          <div className="art-byline">
            {portrait && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="art-byline__photo" src={portrait} alt="" />
            )}
            <div className="art-byline__text">
              <span className="art-byline__name">
                By {authorHref ? <a href={authorHref}>{author}</a> : author}
              </span>
              <span className="art-byline__meta">
                {date && <time dateTime={publishedAt}>{date}</time>}
                {date && " · "}
                {minutes} min read
              </span>
            </div>
            <ShareLinks url={url} title={title} />
          </div>
        </header>

        {cover && (
          <figure className="art-cover lp-container">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover.src} alt={cover.alt ?? ""} />
          </figure>
        )}

        <div className={`art-layout lp-container${cover ? "" : " art-layout--nocover"}`}>
          <div className="art-main">
            {showToc && (
              <details className="art-toc art-toc--inline">
                <summary>In this article</summary>
                <Toc toc={toc} />
              </details>
            )}

            <div className="art-body">{children}</div>

            <footer className="art-foot">
              <PostTags tags={tags} label="Filed under" />
              <div className="art-author">
                {portrait && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="art-author__photo" src={portrait} alt={author} loading="lazy" />
                )}
                <div>
                  <p className="art-author__label">Written by</p>
                  <p className="art-author__name">{author}</p>
                  {byAgent && (
                    <p className="art-author__role">
                      {content.footer.brokerage}
                      {content.legal?.licenseState ? ` · ${content.legal.licenseState}` : ""}
                    </p>
                  )}
                  {byAgent && (
                    <p className="art-author__links">
                      <a href="/mike-novak">About {firstName}</a>
                      {authorHref && <a href={authorHref}>All posts</a>}
                    </p>
                  )}
                </div>
              </div>
            </footer>
          </div>

          <aside className="art-rail">
            <div className="art-rail__stick">
              {showToc && (
                <nav className="art-toc" aria-label="In this article">
                  <p className="art-toc__label">In this article</p>
                  <Toc toc={toc} />
                </nav>
              )}
              <div className="art-card">
                <p className="art-card__label">Work with {firstName}</p>
                <p className="art-card__title">Questions about buying or selling in Lakewood Ranch?</p>
                <a className="art-card__btn" href="/connect">Let&rsquo;s Talk</a>
                {phone && (
                  <a className="art-card__phone" href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
                    or call {phone}
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      </article>

      {more.length > 0 && (
        <section className="lg-band lg-band--gray">
          <div className="lp-container">
            <h2 className="lg-h2">More from the blog</h2>
            <PostGrid posts={more} headingLevel="h3" />
          </div>
        </section>
      )}
    </SiteChrome>
  );
}

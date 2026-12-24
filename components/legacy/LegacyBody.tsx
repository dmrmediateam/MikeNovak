import { Fragment, type ReactNode } from "react";
import type { LegacyBlock } from "@/lib/legacy";

/* ==========================================================================
   Renders copy carried over from Mike's previous site, in order and word for
   word, in the new design. "bands" splits the page into sections at each h2
   (community + core pages); "article" keeps one reading column (blog posts).
   Old widgets arrive as slot blocks and render through renderSlot.
   ========================================================================== */

type Slot = Extract<LegacyBlock, { k: "slot" }>;
type Section = { kicker?: string; heading?: string; blocks: LegacyBlock[]; media?: LegacyBlock };

/** [label](href), **bold**, _italic_ and line breaks -> React */
export function Rich({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {inline(line)}
        </Fragment>
      ))}
    </>
  );
}

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const rx = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|(?<![A-Za-z0-9])_([^_]+)_(?![A-Za-z0-9])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = rx.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) {
      const href = m[2];
      const external = /^https?:\/\//.test(href);
      out.push(
        <a key={n++} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {inline(m[1])}
        </a>,
      );
    } else if (m[3]) out.push(<strong key={n++}>{inline(m[3])}</strong>);
    else if (m[4]) out.push(<em key={n++}>{m[4]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Block({ b, renderSlot }: { b: LegacyBlock; renderSlot: (s: Slot) => ReactNode }) {
  switch (b.k) {
    case "kicker":
      return <p className="lg-kicker"><Rich text={b.text} /></p>;
    case "p":
      return <p><Rich text={b.text} /></p>;
    case "quote":
      return <blockquote><Rich text={b.text} /></blockquote>;
    case "h2":
      return <h2 className="lg-h2"><Rich text={b.text} /></h2>;
    case "h3":
      return <h3 className="lg-h3"><Rich text={b.text} /></h3>;
    case "h4":
      return <h4 className="lg-h4"><Rich text={b.text} /></h4>;
    case "ul":
      return <ul className="lg-list">{b.items.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>;
    case "ol":
      return <ol className="lg-list lg-list--ol">{b.items.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ol>;
    case "img":
      return (
        <figure className="lg-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.src} alt={b.alt} loading="lazy" />
        </figure>
      );
    case "gallery":
      return (
        <div className={`lg-gallery${b.images.length === 2 ? " lg-gallery--two" : ""}`}>
          {b.images.map((img, i) => (
            <a key={i} href={img.src} className="lg-gallery__item" target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} loading="lazy" />
            </a>
          ))}
        </div>
      );
    case "map":
      return (
        <div className="lg-map">
          <iframe src={b.src} title="Community map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      );
    case "video":
      return b.file ? (
        <div className="lg-video">
          <video src={b.src} controls playsInline preload="metadata" />
        </div>
      ) : (
        <div className="lg-video">
          <iframe
            src={b.src}
            title="Video"
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    case "steps":
      return (
        <ol className="lg-steps">
          {b.items.map((s) => (
            <li key={s.n} className="lg-step">
              <span className="lg-step__n">{s.n}</span>
              {s.title && <h3 className="lg-step__title"><Rich text={s.title} /></h3>}
              {s.text.map((t, i) => <p key={i}><Rich text={t} /></p>)}
            </li>
          ))}
        </ol>
      );
    case "faq":
      return (
        <div className="lg-faq">
          {b.items.map((item, i) => (
            <details key={i} className="lg-faq__item">
              <summary>
                <span><Rich text={item.q} /></span>
                <i aria-hidden="true" />
              </summary>
              <div className="lg-faq__a">
                {item.a.map((ab, j) => <Block key={j} b={ab} renderSlot={renderSlot} />)}
              </div>
            </details>
          ))}
        </div>
      );
    case "slot":
      return <>{renderSlot(b)}</>;
  }
}

/** Group blocks into sections at each h2 (a kicker right before it rides along) */
function toSections(blocks: LegacyBlock[]): Section[] {
  const sections: Section[] = [];
  let cur: Section = { blocks: [] };
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.k === "slot") {
      if (cur.blocks.length || cur.heading) sections.push(cur);
      sections.push({ blocks: [b] });
      cur = { blocks: [] };
      continue;
    }
    const startsSection = b.k === "h2" || (b.k === "kicker" && blocks[i + 1]?.k === "h2");
    if (startsSection) {
      if (cur.blocks.length || cur.heading) sections.push(cur);
      cur = { blocks: [] };
      if (b.k === "kicker") {
        cur.kicker = b.text;
        i++;
        cur.heading = (blocks[i] as { text: string }).text;
      } else cur.heading = b.text;
      continue;
    }
    cur.blocks.push(b);
  }
  if (cur.blocks.length || cur.heading) sections.push(cur);

  // A section that is only a picture (or ends on one) lends it to the next text section
  const out: Section[] = [];
  let pending: LegacyBlock | undefined;
  for (const s of sections) {
    const onlyImage = !s.heading && s.blocks.length === 1 && s.blocks[0].k === "img";
    if (onlyImage) {
      pending = s.blocks[0];
      continue;
    }
    const tail = s.blocks[s.blocks.length - 1];
    let lend: LegacyBlock | undefined;
    if (s.heading && s.blocks.length > 1 && tail?.k === "img" && s.blocks.some((x) => x.k === "steps")) {
      lend = tail;
      s.blocks = s.blocks.slice(0, -1);
    }
    const isSlot = s.blocks[0]?.k === "slot";
    const hasMedia = s.blocks.some((x) => x.k === "img" || x.k === "gallery" || x.k === "map" || x.k === "video" || x.k === "steps" || x.k === "faq");
    if (pending && !isSlot && !hasMedia) {
      s.media = pending;
      pending = undefined;
    } else if (pending) {
      out.push({ blocks: [pending] });
      pending = undefined;
    }
    out.push(s);
    if (lend) pending = lend;
  }
  if (pending) out.push({ blocks: [pending] });
  return out;
}

export default function LegacyBody({
  blocks,
  mode,
  renderSlot,
  headingIds,
}: {
  blocks: LegacyBlock[];
  mode: "bands" | "article";
  renderSlot: (s: Slot) => ReactNode;
  /** Article mode: an id for each h2, in order, so a table of contents can link to them */
  headingIds?: string[];
}) {
  if (mode === "article") {
    let h2 = 0;
    return (
      <div className="lg-article">
        {blocks.map((b, i) =>
          b.k === "h2" ? (
            <h2 key={i} id={headingIds?.[h2++]} className="lg-h2"><Rich text={b.text} /></h2>
          ) : (
            <Block key={i} b={b} renderSlot={renderSlot} />
          ),
        )}
      </div>
    );
  }

  const sections = toSections(blocks);
  let band = 0;
  return (
    <>
      {sections.map((s, i) => {
        if (s.blocks.length === 1 && s.blocks[0].k === "slot") {
          return <Fragment key={i}>{renderSlot(s.blocks[0])}</Fragment>;
        }
        const tone = band++ % 2 === 0 ? "" : " lg-band--gray";
        const hasMap = s.blocks.some((b) => b.k === "map");
        const wide = s.blocks.some((b) => b.k === "steps" || b.k === "gallery" || b.k === "faq");
        const map = hasMap ? s.blocks.find((b) => b.k === "map") : undefined;
        const rest = hasMap ? s.blocks.filter((b) => b.k !== "map") : s.blocks;
        const split = !!s.media || hasMap;
        return (
          <section key={i} className={`lg-band${tone}`}>
            <div className={`lp-container lg-band__inner${split ? " lg-band__inner--split" : ""}${wide ? " lg-band__inner--wide" : ""}`}>
              {s.media && (
                <div className="lg-band__media reveal">
                  <Block b={s.media} renderSlot={renderSlot} />
                </div>
              )}
              <div className="lg-band__text reveal">
                {s.kicker && <p className="lg-kicker"><Rich text={s.kicker} /></p>}
                {s.heading && <h2 className="lg-h2"><Rich text={s.heading} /></h2>}
                {rest.map((b, j) => (
                  <Block key={j} b={b} renderSlot={renderSlot} />
                ))}
              </div>
              {map && (
                <div className="lg-band__media lg-band__media--map reveal">
                  <Block b={map} renderSlot={renderSlot} />
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}

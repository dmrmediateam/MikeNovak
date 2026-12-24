/* Small helpers shared by the blog post template (components/blog/ArticleView)
   and the two kinds of body it lays out: Sanity portable text and the blocks
   of a post carried over from the old site. */

export interface TocItem {
  id: string;
  text: string;
}

/** Markdown-ish inline marks ([label](href), **bold**, _italic_) -> plain words */
export function plainText(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(?<![A-Za-z0-9])_([^_]+)_(?![A-Za-z0-9])/g, "$1")
    .trim();
}

/** "What Is Wild Blue?" -> "what-is-wild-blue": the anchor of a section heading */
export function headingId(text: string): string {
  return (
    plainText(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "section"
  );
}

/** Section headings -> "In this article" entries, with ids kept unique */
export function buildToc(headings: string[]): TocItem[] {
  const seen = new Map<string, number>();
  return headings.map((heading) => {
    const base = headingId(heading);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return { id: n ? `${base}-${n + 1}` : base, text: plainText(heading) };
  });
}

/** Reading time at 225 words a minute, never less than one */
export function readMinutes(words: number): number {
  return Math.max(1, Math.round(words / 225));
}

export function countWords(text: string): number {
  return (plainText(text).match(/\S+/g) ?? []).length;
}

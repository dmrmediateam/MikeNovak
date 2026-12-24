import type { Term } from "@/lib/legacy";

/** The tags a post is filed under, each linking to its archive */
export default function PostTags({ tags, label = "Tags" }: { tags: Term[]; label?: string }) {
  if (tags.length === 0) return null;
  return (
    <nav className="post-tags" aria-label={label}>
      <span className="post-tags__label">{label}</span>
      <ul>
        {tags.map((tag) => (
          <li key={tag.slug}>
            <a href={`/tag/${tag.slug}`}>{tag.name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

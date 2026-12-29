import 'server-only'
import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url/lib/types/types'
import { SANITY_DATASET, SANITY_PROJECT_ID } from '@/sanity/dmr-client'

/* ==========================================================================
   Blog reads. The dataset is PRIVATE (it also holds lead activity), so
   every read is server-side and authenticated with SANITY_API_TOKEN; no
   Sanity client ever ships to the browser from here.

   Unconfigured (placeholder project id or no token), everything returns
   empty: /blog renders its coming-soon state and the site still builds,
   exactly like the IDX integration before a key exists.
   ========================================================================== */

export interface PostSummary {
  title: string
  slug: string
  excerpt?: string
  category?: string
  /** Category slugs (the old blog's categories) */
  categories?: string[]
  author?: string
  tags?: string[]
  publishedAt?: string
  coverImage?: SanityImageSource & { alt?: string }
}

export interface Post extends PostSummary {
  body: unknown[]
  seo?: { metaTitle?: string; metaDescription?: string }
}

const PROJECT_ID_OK = /^[a-z0-9][a-z0-9-]*$/.test(SANITY_PROJECT_ID ?? '')

export function blogConfigured(): boolean {
  return PROJECT_ID_OK && Boolean(process.env.SANITY_API_TOKEN)
}

const client = PROJECT_ID_OK
  ? createClient({
      projectId: SANITY_PROJECT_ID,
      dataset: SANITY_DATASET,
      apiVersion: '2025-01-01',
      token: process.env.SANITY_API_TOKEN,
      useCdn: false,
      perspective: 'published',
    })
  : null

const builder = client ? imageUrlBuilder(client) : null

export function blogImageUrl(source: SanityImageSource, width: number): string | null {
  if (!builder) return null
  return builder.image(source).width(width).fit('max').auto('format').url()
}

const SUMMARY_FIELDS = `
  title,
  "slug": slug.current,
  excerpt,
  category,
  categories,
  author,
  tags,
  publishedAt,
  coverImage
`

export async function getPosts(limit = 500): Promise<PostSummary[]> {
  if (!client || !blogConfigured()) return []
  try {
    return await client.fetch(
      `*[_type == "post" && defined(slug.current)] | order(publishedAt desc)[0...$limit]{${SUMMARY_FIELDS}}`,
      { limit },
      { next: { revalidate: 300 } },
    )
  } catch (err) {
    console.warn('[blog] list fetch failed', err)
    return []
  }
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!client || !blogConfigured()) return null
  try {
    return await client.fetch(
      `*[_type == "post" && slug.current == $slug][0]{${SUMMARY_FIELDS}, body, seo}`,
      { slug },
      { next: { revalidate: 300 } },
    )
  } catch (err) {
    console.warn('[blog] post fetch failed', err)
    return null
  }
}

export async function getPostSlugs(): Promise<string[]> {
  if (!client || !blogConfigured()) return []
  try {
    return await client.fetch(`*[_type == "post" && defined(slug.current)].slug.current`)
  } catch {
    return []
  }
}

/** "Lakewood Ranch Real Estate" -> "lakewood-ranch-real-estate": the /tag/<slug> address of a tag */
export function tagSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

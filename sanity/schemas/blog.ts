import { defineField, defineType } from 'sanity'

/* ==========================================================================
   Blog content types. Posts are written in the Studio's Content workspace
   and rendered by /blog and /blog/[slug] (lib/blog.ts does the reads).
   The dataset is PRIVATE (it also holds lead activity), so the site reads
   it server-side with SANITY_API_TOKEN; posts are public only through the
   rendered pages.
   ========================================================================== */

export const postType = defineType({
  name: 'post',
  title: 'Blog Post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'excerpt',
      type: 'text',
      rows: 3,
      description: 'One or two sentences; shows on the blog index and as the default meta description.',
      validation: (r) => r.max(200),
    }),
    defineField({
      name: 'coverImage',
      type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', type: 'string', title: 'Alt text' })],
    }),
    defineField({
      name: 'category',
      type: 'string',
      options: {
        list: [
          { title: 'Buyer Tips', value: 'buyer-tips' },
          { title: 'Seller Tips', value: 'seller-tips' },
          { title: 'Market Updates', value: 'market-updates' },
          { title: 'Neighborhoods', value: 'neighborhoods' },
          { title: 'Lifestyle', value: 'lifestyle' },
        ],
      },
    }),
    defineField({
      name: 'tags',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: 'Each tag gets its own page at /tag/<tag>, alongside the tags from the old blog.',
    }),
    defineField({
      name: 'author',
      type: 'string',
      description: 'Defaults to the agent when left empty.',
    }),
    defineField({ name: 'publishedAt', type: 'datetime', initialValue: () => new Date().toISOString() }),
    defineField({
      name: 'body',
      type: 'array',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', type: 'string', title: 'Alt text' })],
        },
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'seo',
      type: 'object',
      title: 'SEO overrides',
      fields: [
        defineField({ name: 'metaTitle', type: 'string', description: 'Defaults to the post title.' }),
        defineField({ name: 'metaDescription', type: 'text', rows: 2, description: 'Defaults to the excerpt.' }),
      ],
      options: { collapsed: true, collapsible: true },
    }),
  ],
  orderings: [
    {
      title: 'Newest first',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'category', media: 'coverImage' },
  },
})

export const blogSchemaTypes = [postType]

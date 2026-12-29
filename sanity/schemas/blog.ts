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
      title: 'Category (single, older field)',
      type: 'string',
      hidden: ({ document }) => !document?.category,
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
      name: 'categories',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'Buying', value: 'buying' },
          { title: 'Selling', value: 'selling' },
          { title: 'Renting', value: 'renting' },
          { title: 'Gated', value: 'gated' },
          { title: 'Gated Community', value: 'gated-community' },
          { title: 'Lakewood Ranch Communities', value: 'lakewood-ranch-communities' },
          { title: 'Lakewood Ranch Real Estate', value: 'lakewood-ranch-real-estate' },
        ],
      },
      description: 'The blog categories the post is filed under (the same ones the old site used).',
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
        {
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Heading 2', value: 'h2' },
            { title: 'Heading 3', value: 'h3' },
            { title: 'Heading 4', value: 'h4' },
            { title: 'Quote', value: 'blockquote' },
            { title: 'Kicker (small label above a heading)', value: 'kicker' },
          ],
        },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', type: 'string', title: 'Alt text' })],
        },
        { type: 'gallery' },
        { type: 'youtube' },
        { type: 'faq' },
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


/* ---- Body blocks carried over from the old blog ---- */

export const galleryType = defineType({
  name: 'gallery',
  title: 'Photo gallery',
  type: 'object',
  fields: [
    defineField({
      name: 'images',
      type: 'array',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', type: 'string', title: 'Alt text' })],
        },
      ],
      validation: (r) => r.min(1),
    }),
  ],
  preview: {
    select: { images: 'images' },
    prepare: ({ images }) => ({ title: `Gallery · ${images?.length ?? 0} photos`, media: images?.[0] }),
  },
})

export const youtubeType = defineType({
  name: 'youtube',
  title: 'YouTube video',
  type: 'object',
  fields: [
    defineField({
      name: 'url',
      type: 'url',
      description: 'The YouTube link (watch, share or embed link all work).',
      validation: (r) => r.required(),
    }),
  ],
  preview: { select: { title: 'url' }, prepare: ({ title }) => ({ title: 'YouTube video', subtitle: title }) },
})

export const faqType = defineType({
  name: 'faq',
  title: 'FAQ accordion',
  type: 'object',
  fields: [
    defineField({
      name: 'items',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'faqItem',
          fields: [
            defineField({ name: 'question', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'answer', type: 'array', of: [{ type: 'block' }] }),
          ],
          preview: { select: { title: 'question' } },
        },
      ],
    }),
  ],
  preview: {
    select: { items: 'items' },
    prepare: ({ items }) => ({ title: `FAQ · ${items?.length ?? 0} questions` }),
  },
})

export const blogSchemaTypes = [postType, galleryType, youtubeType, faqType]

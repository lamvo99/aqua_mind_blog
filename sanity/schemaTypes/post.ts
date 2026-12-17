import { defineType, defineField } from 'sanity'
import { isValidSlugValue, suggestSlug } from '../../lib/slug'

export default defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule: any) => Rule.required() }),
    defineField({
      name: 'slug', title: 'Slug', type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule: any) =>
        Rule.required().custom((value: any) => {
          const current = value?.current
          if (!current) return true
          if (isValidSlugValue(current)) return true
          return `Invalid slug: use lowercase letters, numbers and single hyphens (suggested: "${suggestSlug(current)}").`
        }),
    }),
    defineField({ name: 'excerpt', title: 'Excerpt', type: 'text', rows: 3 }),
    defineField({
      name: 'quickAnswer',
      title: 'Quick answer',
      description: '2–4 short paragraphs shown above the article. Answer the search query first; details follow below.',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'faqs',
      title: 'FAQs',
      description: 'Question/answer pairs rendered after the article as visible expandable Q&A (no FAQPage structured data).',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'question', title: 'Question', type: 'string' },
            { name: 'answer', title: 'Answer', type: 'text', rows: 3 },
          ],
        },
      ],
    }),
    defineField({ name: 'publishedAt', title: 'Published at', type: 'datetime', initialValue: () => new Date().toISOString() }),
    defineField({ name: 'updatedAt', title: 'Updated at', type: 'datetime' }),
    defineField({ name: 'status', title: 'Status', type: 'string', options: { list: [{ title: 'Draft', value: 'draft' }, { title: 'Published', value: 'published' }] }, initialValue: 'draft' }),
    defineField({ name: 'author', title: 'Author', type: 'reference', to: [{ type: 'author' }] }),
    defineField({ name: 'categories', title: 'Categories', type: 'array', of: [{ type: 'reference', to: [{ type: 'category' }] }] }),
    defineField({
      name: 'mainImage', title: 'Main Image', type: 'image', options: { hotspot: true },
    }),
    defineField({
      name: 'body', title: 'Body', type: 'array',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            { name: 'alt', title: 'Alternative text', type: 'string', description: 'Describe the image for screen readers and search engines.' },
            { name: 'caption', title: 'Caption', type: 'string' },
          ],
        },
        { type: 'code' },
        { type: 'table' },
      ],
    }),
    defineField({
      name: 'references',
      title: 'References',
      description: 'Verified sources cited in this article (title, publisher, specific URL, accessed date). Only add URLs that were fetched and actually support the claim.',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Title', type: 'string', validation: (Rule: any) => Rule.required() },
            { name: 'publisher', title: 'Publisher / author', type: 'string' },
            { name: 'url', title: 'URL', type: 'url', validation: (Rule: any) => Rule.required() },
            { name: 'accessedAt', title: 'Accessed at', type: 'date' },
          ],
          preview: {
            select: { title: 'title', subtitle: 'publisher' },
          },
        },
      ],
    }),
    defineField({ name: 'tags', title: 'Tags', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'isFeatured', title: 'Is Featured?', type: 'boolean', initialValue: false }),
    defineField({ name: 'relatedPosts', title: 'Related Posts', type: 'array', of: [{ type: 'reference', to: [{ type: 'post' }] }] }),
    defineField({
      name: 'seo', title: 'SEO', type: 'object',
      fields: [
        { name: 'metaTitle', title: 'Meta Title', type: 'string' },
        { name: 'metaDescription', title: 'Meta Description', type: 'text', rows: 2 },
        { name: 'ogImage', title: 'OG Image', type: 'image' },
      ],
    }),
  ],
  preview: {
    select: { title: 'title', author: 'author.name', media: 'mainImage' },
    prepare(selection: any) {
      const { author } = selection
      return { ...selection, subtitle: author && `by ${author}` }
    },
  },
})

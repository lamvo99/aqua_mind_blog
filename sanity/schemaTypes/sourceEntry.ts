import { defineType, defineField } from 'sanity'

export const sourceEntry = defineType({
  name: 'sourceEntry',
  title: 'Source',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (Rule: any) => Rule.required() }),
    defineField({ name: 'publisher', title: 'Publisher / organisation', type: 'string' }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      validation: (Rule: any) => Rule.required().uri({ scheme: ['http', 'https'], allowRelative: false }),
    }),
    defineField({ name: 'accessedAt', title: 'Accessed at', type: 'date' }),
    defineField({
      name: 'supports',
      title: 'What this source supports',
      type: 'string',
      description: 'Short honest scope note, e.g. "Scientific name / taxonomy" or "General background reference".',
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'publisher' } },
})

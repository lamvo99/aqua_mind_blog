import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'contentRequest',
  title: 'Content Request',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Requested topic', type: 'string', validation: (Rule: any) => Rule.required() }),
    defineField({
      name: 'requestType',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          { title: 'Fish', value: 'fish' },
          { title: 'Plant', value: 'plant' },
          { title: 'Coral', value: 'coral' },
          { title: 'Invertebrate', value: 'invertebrate' },
          { title: 'Equipment', value: 'equipment' },
          { title: 'Problem / disease', value: 'problem' },
          { title: 'Tool / calculator', value: 'tool' },
          { title: 'Article', value: 'article' },
          { title: 'Other', value: 'other' },
        ],
      },
      initialValue: 'other',
    }),
    defineField({ name: 'details', title: 'Details', type: 'text', rows: 4 }),
    defineField({ name: 'email', title: 'Email (optional)', type: 'string' }),
    defineField({ name: 'page', title: 'Page', type: 'string', description: 'Where the request was submitted.' }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'New', value: 'new' },
          { title: 'Reviewing', value: 'reviewing' },
          { title: 'Planned', value: 'planned' },
          { title: 'Added', value: 'added' },
          { title: 'Declined', value: 'declined' },
        ],
      },
      initialValue: 'new',
    }),
    defineField({ name: 'source', title: 'Source', type: 'string', initialValue: 'website' }),
    defineField({ name: 'createdAt', title: 'Created at', type: 'datetime', initialValue: () => new Date().toISOString() }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'requestType', status: 'status' },
    prepare: ({ title, subtitle, status }: { title?: string; subtitle?: string; status?: string }) => ({
      title: title || 'Untitled request',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})

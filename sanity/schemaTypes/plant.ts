import { defineType, defineField } from 'sanity'
import { isValidSlugValue, suggestSlug } from '../../lib/slug'

export default defineType({
  name: 'plant',
  title: 'Aquatic Plant',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (Rule: any) => Rule.required() }),
    defineField({ name: 'scientificName', title: 'Scientific Name', type: 'string' }),
    defineField({
      name: 'slug', title: 'Slug', type: 'slug',
      options: { source: 'name', maxLength: 96 },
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
      name: 'seo', title: 'SEO', type: 'object',
      fields: [
        { name: 'metaTitle', title: 'Meta Title', type: 'string' },
        { name: 'metaDescription', title: 'Meta Description', type: 'text', rows: 2 },
      ],
    }),
    defineField({
      name: 'localNames', title: 'Local / Trade Names', type: 'array',
      description: 'Verified Vietnamese, regional, or aquarium trade names for discovery.',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'aliases', title: 'Search Aliases', type: 'array',
      description: 'Alternate common names, accepted search synonyms, or common spelling variants.',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'group', title: 'Plant Group', type: 'string',
      description: 'Botanical or hobbyist grouping.',
      options: {
        list: [
          'Stem', 'Rosette', 'Rhizome', 'Bulb', 'Moss', 'Fern',
          'Floating', 'Epiphyte', 'Carpet', 'Succulent', 'Other',
        ],
      },
    }),
    defineField({ name: 'publishedAt', title: 'Published at', type: 'datetime' }),
    defineField({
      name: 'light', title: 'Light Requirement', type: 'string',
      options: { list: ['Low', 'Low-Medium', 'Medium', 'Medium-High', 'High'] },
    }),
    defineField({
      name: 'co2', title: 'CO₂ Requirement', type: 'string',
      options: { list: ['None', 'Low', 'Medium', 'High'] },
    }),
    defineField({
      name: 'growth', title: 'Growth Rate', type: 'string',
      options: { list: ['Slow', 'Medium', 'Fast'] },
    }),
    defineField({
      name: 'difficulty', title: 'Difficulty', type: 'string',
      options: { list: ['Beginner', 'Intermediate', 'Advanced'] },
    }),
    defineField({
      name: 'placement', title: 'Placement', type: 'string',
      options: { list: ['Foreground', 'Midground', 'Background', 'Floating', 'Epiphyte'] },
    }),
    defineField({
      name: 'tempMinC', title: 'Min Temperature (°C)', type: 'number',
      validation: (Rule: any) => Rule.min(0).max(40),
    }),
    defineField({
      name: 'tempMaxC', title: 'Max Temperature (°C)', type: 'number',
      validation: (Rule: any) => Rule.min(0).max(40),
    }),
    defineField({
      name: 'phMin', title: 'Min pH', type: 'number',
      validation: (Rule: any) => Rule.min(3).max(11),
    }),
    defineField({
      name: 'phMax', title: 'Max pH', type: 'number',
      validation: (Rule: any) => Rule.min(3).max(11),
    }),
    defineField({ name: 'propagation', title: 'Propagation', type: 'text', rows: 2 }),
    defineField({
      name: 'aquariumStyle', title: 'Aquarium Style', type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'Community', value: 'Community' },
          { title: 'Planted', value: 'Planted' },
          { title: 'Low-Tech', value: 'Low-Tech' },
          { title: 'High-Tech / CO2', value: 'High-Tech / CO2' },
          { title: 'Aquascaping', value: 'Aquascaping' },
          { title: 'Blackwater', value: 'Blackwater' },
          { title: 'Biotope', value: 'Biotope' },
          { title: 'Amazon / South American', value: 'Amazon / South American' },
          { title: 'Shrimp', value: 'Shrimp' },
        ],
      },
    }),
    defineField({
      name: 'region', title: 'Region', type: 'string',
      options: {
        list: [
          { title: 'South America', value: 'South America' },
          { title: 'Amazon Basin', value: 'Amazon Basin' },
          { title: 'Central America', value: 'Central America' },
          { title: 'North America', value: 'North America' },
          { title: 'Southeast Asia', value: 'Southeast Asia' },
          { title: 'South Asia', value: 'South Asia' },
          { title: 'East Asia', value: 'East Asia' },
          { title: 'Africa', value: 'Africa' },
          { title: 'Australia / Oceania', value: 'Australia / Oceania' },
          { title: 'Europe', value: 'Europe' },
          { title: 'Cosmopolitan', value: 'Cosmopolitan' },
        ],
      },
    }),
    defineField({
      name: 'growthForm', title: 'Growth Form', type: 'string',
      options: {
        list: [
          { title: 'Stem', value: 'Stem' },
          { title: 'Rosette', value: 'Rosette' },
          { title: 'Rhizome', value: 'Rhizome' },
          { title: 'Stolon', value: 'Stolon' },
          { title: 'Bulb', value: 'Bulb' },
          { title: 'Moss', value: 'Moss' },
          { title: 'Floating', value: 'Floating' },
          { title: 'Vine / Creeper', value: 'Vine / Creeper' },
        ],
      },
    }),
    defineField({ name: 'redPlant', title: 'Red Plant?', type: 'boolean' }),
    defineField({
      name: 'suitableEquipment', title: 'Suitable Equipment', type: 'array',
      of: [{ type: 'reference', to: [{ type: 'equipment' }] }],
    }),
    defineField({
      name: 'relatedProblems', title: 'Common Problems', type: 'array',
      of: [{ type: 'reference', to: [{ type: 'problem' }] }],
    }),
    defineField({
      name: 'mainImage', title: 'Main Image', type: 'image', options: { hotspot: true },
    }),
    defineField({
      name: 'relatedPosts', title: 'Related Posts', type: 'array',
      of: [{ type: 'reference', to: [{ type: 'post' }] }],
    }),
    defineField({
      name: 'feedingMode', title: 'Feeding Mode', type: 'string',
      options: { list: ['ROOT', 'WATER_COLUMN', 'BOTH'] },
    }),
    defineField({
      name: 'substrateType', title: 'Substrate Requirement', type: 'string',
      options: { list: ['NONE', 'SAND', 'SOIL', 'MIXED'] },
    }),
    defineField({
      name: 'fertilizationPlan', title: 'Fertilization Plan', type: 'string',
      options: { list: ['NONE', 'LIGHT_LIQUID', 'REGULAR', 'TARGETED'] },
    }),
    defineField({
      name: 'ghMin', title: 'Min GH (dGH)', type: 'number',
      validation: (Rule: any) => Rule.min(0).max(40),
    }),
    defineField({
      name: 'ghMax', title: 'Max GH (dGH)', type: 'number',
      validation: (Rule: any) => Rule.min(0).max(40).custom((val: any, ctx: any) => {
        const min = ctx?.parent?.ghMin;
        if (val == null || min == null) return true;
        return val >= min || 'ghMax must be >= ghMin';
      }),
    }),
    defineField({
      name: 'khMin', title: 'Min KH (dKH)', type: 'number',
      validation: (Rule: any) => Rule.min(0).max(40),
    }),
    defineField({
      name: 'khMax', title: 'Max KH (dKH)', type: 'number',
      validation: (Rule: any) => Rule.min(0).max(40).custom((val: any, ctx: any) => {
        const min = ctx?.parent?.khMin;
        if (val == null || min == null) return true;
        return val >= min || 'khMax must be >= khMin';
      }),
    }),
    defineField({
      name: 'heightCm', title: 'Adult Height (cm)', type: 'number',
      validation: (Rule: any) => Rule.min(0.1),
    }),
    defineField({
      name: 'spreadCm', title: 'Spread (cm)', type: 'number',
      validation: (Rule: any) => Rule.min(0.1),
    }),
    defineField({
      name: 'flowTolerance', title: 'Flow Tolerance', type: 'string',
      options: { list: ['LOW', 'MODERATE', 'HIGH'] },
    }),
    defineField({
      name: 'parMin', title: 'Min PAR', type: 'number',
      validation: (Rule: any) => Rule.min(0),
    }),
    defineField({
      name: 'parMax', title: 'Max PAR', type: 'number',
      validation: (Rule: any) => Rule.min(0).custom((val: any, ctx: any) => {
        const min = ctx?.parent?.parMin;
        if (val == null || min == null) return true;
        return val >= min || 'parMax must be >= parMin';
      }),
    }),
    defineField({
      name: 'knowledgeBody', title: 'Knowledge Body', type: 'plantKnowledgeBody',
    }),
    defineField({
      name: 'sources', title: 'Sources', type: 'array', of: [{ type: 'sourceEntry' }],
      description: 'Verified sources supporting fields on this record. State the supported scope in each entry.',
    }),
  ],
  preview: {
    select: { title: 'name', media: 'mainImage' },
  },
})

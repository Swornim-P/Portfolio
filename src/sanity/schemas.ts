import { defineArrayMember, defineField, defineType } from 'sanity'
import { fallbackLabels } from '@/lib/fallback'
import { SectionsInput } from './SectionsInput'
import { defaultSections, SECTION_OPTIONS } from '@/lib/sections'

const order = defineField({ name: 'order', title: 'Order', type: 'number', initialValue: 100 })

const altImage = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'image',
    options: { hotspot: true },
    fields: [
      defineField({
        name: 'alt',
        title: 'Alt text',
        type: 'string',
        validation: (r) => r.required(),
      }),
    ],
  })

const seoFields = [
  defineField({ name: 'seoTitle', title: 'SEO title', type: 'string' }),
  defineField({ name: 'seoDescription', title: 'SEO description', type: 'text', rows: 3 }),
]

const humanize = (key: string) =>
  key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

/** All site text that is not a document field: nav, headings, buttons, form text. */
const labelsField = defineField({
  name: 'labels',
  title: 'Site text (navigation, headings, buttons, form)',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  fields: Object.entries(fallbackLabels).map(([name, initialValue]) =>
    defineField({
      name,
      title: humanize(name),
      type: name === 'experienceIntro' || name === 'contactFormText' ? 'text' : 'string',
      initialValue,
    }),
  ),
})

/** Drag to reorder; toggle Visible to show or hide a section on the site. */
const sectionsField = defineField({
  name: 'sections',
  title: 'Sections: drag to reorder, switch Visible on/off',
  description:
    'Top to bottom is the order on the website. Hidden sections stay in the code and Studio; they just are not shown.',
  type: 'array',
  components: { input: SectionsInput },
  of: [
    defineArrayMember({
      type: 'object',
      name: 'sectionItem',
      fields: [
        defineField({
          name: 'section',
          type: 'string',
          options: { list: SECTION_OPTIONS.map((o) => ({ ...o })), layout: 'dropdown' },
          validation: (r) => r.required(),
        }),
        defineField({ name: 'visible', type: 'boolean', initialValue: true }),
      ],
      preview: {
        select: { section: 'section', visible: 'visible' },
        prepare: ({ section, visible }) => ({
          title: SECTION_OPTIONS.find((o) => o.value === section)?.title ?? section,
          subtitle: visible === false ? 'Hidden' : 'Visible',
        }),
      },
    }),
  ],
  initialValue: defaultSections.map((s, i) => ({ _key: `s${i}`, _type: 'sectionItem', ...s })),
  validation: (r) =>
    r.custom((items) => {
      const keys = ((items as { section?: string }[] | undefined) ?? []).map((i) => i.section)
      return new Set(keys).size === keys.length || 'Each section can be listed only once.'
    }),
})

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({ name: 'siteName', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'email', type: 'string', validation: (r) => r.required().email() }),
    defineField({ name: 'phone', type: 'string' }),
    defineField({ name: 'location', type: 'string' }),
    defineField({ name: 'siteUrl', type: 'url' }),
    defineField({ name: 'cv', title: 'CV (PDF)', type: 'file' }),
    defineField({
      name: 'socials',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
            defineField({
              name: 'url',
              type: 'url',
              validation: (r) => r.required().uri({ scheme: ['http', 'https', 'mailto'] }),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'footerBlurb',
      title: 'Footer: short description',
      description: 'Shown under your name in the footer. Falls back to the hero pitch.',
      type: 'text',
      rows: 3,
    }),
    defineField({ name: 'companyName', title: 'Footer: company name', type: 'string' }),
    defineField({
      name: 'companyUrl',
      title: 'Footer: company website',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'legacyUrl',
      title: 'Footer: legacy site',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['http', 'https'] }),
    }),
    ...seoFields,
    altImage('shareImage', 'Share image'),
    sectionsField,
    labelsField,
  ],
})

export const hero = defineType({
  name: 'hero',
  title: 'Hero',
  type: 'document',
  fields: [
    defineField({
      name: 'titleLead',
      title: 'Line above name',
      type: 'string',
      initialValue: 'Hi, I am',
    }),
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'role', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'pitch', type: 'text', rows: 3 }),
    defineField({
      name: 'status',
      title: 'Status tag (e.g. Currently building Alpineroot)',
      type: 'string',
    }),
    defineField({
      name: 'stats',
      title: 'Hero stats (e.g. 3+ / Years building)',
      type: 'array',
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'number', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'number', subtitle: 'label' } },
        }),
      ],
    }),
    altImage('image', 'Hero image (cut-out portrait works best)'),
  ],
})

export const about = defineType({
  name: 'about',
  title: 'About',
  type: 'document',
  fields: [
    defineField({ name: 'heading', title: 'Name shown under photo', type: 'string' }),
    defineField({ name: 'designation', title: 'Role / location line', type: 'string' }),
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }] }),
    defineField({
      name: 'highlights',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'number', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'text', type: 'text', rows: 3 }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'facts',
      title: 'Quick facts (e.g. Based in / Focus / Languages)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'value', type: 'string', validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'label', subtitle: 'value' } },
        }),
      ],
    }),
    defineField({ name: 'quote', type: 'text', rows: 2 }),
    defineField({
      name: 'journey',
      title: 'Card under "My journey"',
      description: 'A card shown under the "My journey" heading, beside the timeline.',
      type: 'object',
      fields: [
        defineField({ name: 'title', type: 'string' }),
        defineField({ name: 'text', type: 'text', rows: 4 }),
        defineField({
          name: 'points',
          title: 'Short points',
          type: 'array',
          of: [{ type: 'string' }],
        }),
      ],
    }),
    altImage('photo', 'Photo'),
  ],
})

export const story = defineType({
  name: 'story',
  title: 'A little more about me (story)',
  type: 'document',
  fields: [
    defineField({
      name: 'body',
      title: 'Your story',
      description: 'Shown as its own section. Reorder or hide it under Site settings > Sections.',
      type: 'array',
      of: [{ type: 'block' }],
    }),
  ],
})

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'tagline', title: 'Short line', type: 'string' }),
    defineField({ name: 'description', type: 'text', rows: 4, validation: (r) => r.required() }),
    altImage('image', 'Image'),
    order,
  ],
})

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'category', title: 'Category label', type: 'string' }),
    defineField({ name: 'summary', type: 'text', rows: 3, validation: (r) => r.required() }),
    defineField({ name: 'role', type: 'string' }),
    defineField({ name: 'stack', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'outcome', type: 'string' }),
    defineField({
      name: 'link',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['http', 'https'] }),
    }),
    altImage('image', 'Image'),
    defineField({ name: 'problem', type: 'array', of: [{ type: 'block' }] }),
    defineField({ name: 'built', title: 'What I built', type: 'array', of: [{ type: 'block' }] }),
    defineField({
      name: 'testing',
      title: 'How I tested it',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({ name: 'result', type: 'array', of: [{ type: 'block' }] }),
    ...seoFields,
    order,
  ],
})

export const research = defineType({
  name: 'research',
  title: 'Research / study / independent project',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      options: {
        layout: 'radio',
        list: [
          { title: 'Research', value: 'Research' },
          { title: 'Study', value: 'Study' },
          { title: 'Independent project', value: 'Independent project' },
        ],
      },
      initialValue: 'Research',
    }),
    defineField({
      name: 'status',
      type: 'string',
      options: {
        layout: 'radio',
        list: [
          { title: 'Ongoing', value: 'ongoing' },
          { title: 'Completed', value: 'completed' },
          { title: 'Planned', value: 'planned' },
        ],
      },
      initialValue: 'ongoing',
    }),
    defineField({ name: 'period', title: 'Period (e.g. 2026 - Present)', type: 'string' }),
    defineField({
      name: 'summary',
      title: 'Summary (2-3 sentences, plain language)',
      type: 'text',
      rows: 4,
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'question',
      title: 'Research question',
      description: 'The one question this work tries to answer.',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'tags',
      title: 'Topics / keywords',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'link',
      title: 'Public link (demo, write-up, preprint)',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'repo',
      title: 'Source code link',
      type: 'url',
      validation: (r) => r.uri({ scheme: ['http', 'https'] }),
    }),
    altImage('image', 'Image or figure'),
    defineField({
      name: 'approach',
      title: 'Approach / methods',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'findings',
      title: 'Progress and findings',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    ...seoFields,
    order,
  ],
  preview: { select: { title: 'title', subtitle: 'status' } },
})

export const skillGroup = defineType({
  name: 'skillGroup',
  title: 'Skill group',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'skills', type: 'array', of: [{ type: 'string' }] }),
    order,
  ],
})

export const experience = defineType({
  name: 'experience',
  title: 'Experience',
  type: 'document',
  fields: [
    defineField({ name: 'role', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'organization', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'period', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'description', type: 'text', rows: 3 }),
    order,
  ],
})

export const education = defineType({
  name: 'education',
  title: 'Education',
  type: 'document',
  fields: [
    defineField({ name: 'degree', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'institution', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'period', type: 'string', validation: (r) => r.required() }),
    order,
  ],
})

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'designation', type: 'string' }),
    defineField({ name: 'quote', type: 'text', rows: 4, validation: (r) => r.required() }),
    altImage('photo', 'Photo'),
    order,
  ],
})

export const brand = defineType({
  name: 'brand',
  title: 'Brand / client logo',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    altImage('logo', 'Logo'),
    order,
  ],
})

export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  fields: [
    defineField({
      name: 'source',
      title: 'Where is this post?',
      type: 'string',
      options: {
        layout: 'radio',
        list: [
          { title: 'Written here (opens in a popup)', value: 'own' },
          { title: 'Published on another site (link out)', value: 'external' },
        ],
      },
      initialValue: 'own',
    }),
    defineField({
      name: 'externalUrl',
      title: 'Post URL',
      description:
        'Title, date, image and summary are read from this page automatically. The site must be listed in EXTERNAL_BLOG_HOSTS.',
      type: 'url',
      validation: (r) =>
        r
          .uri({ scheme: ['https'] })
          .custom((v, ctx) =>
            (ctx.document as { source?: string } | undefined)?.source === 'external' && !v
              ? 'Required'
              : true,
          ),
      hidden: ({ document }) => document?.source !== 'external',
    }),
    defineField({
      name: 'title',
      description: 'For linked posts: leave empty to use the page title.',
      type: 'string',
      validation: (r) =>
        r.custom((v, ctx) =>
          (ctx.document as { source?: string } | undefined)?.source !== 'external' && !v
            ? 'Required'
            : true,
        ),
    }),
    defineField({
      name: 'date',
      description: 'For linked posts: leave empty to use the published date from the page.',
      type: 'date',
    }),
    altImage('image', 'Image (for linked posts: overrides the page image)'),
    defineField({
      name: 'excerpt',
      title: 'Summary (linked posts)',
      description: 'Leave empty to use the page description.',
      type: 'text',
      rows: 3,
      hidden: ({ document }) => document?.source !== 'external',
    }),
    defineField({
      name: 'body',
      type: 'array',
      of: [{ type: 'block' }],
      hidden: ({ document }) => document?.source === 'external',
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'externalUrl' } },
})

export const schemaTypes = [
  siteSettings,
  hero,
  about,
  story,
  service,
  project,
  research,
  skillGroup,
  experience,
  education,
  testimonial,
  brand,
  post,
]

export const singletons = ['siteSettings', 'hero', 'about', 'story']

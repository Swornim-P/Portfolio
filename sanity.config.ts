'use client'

import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { apiVersion, dataset, projectId } from '@/sanity/env'
import { schemaTypes, singletons } from '@/sanity/schemas'

export default defineConfig({
  basePath: '/studio',
  projectId: projectId || 'missing-project-id',
  dataset,
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !singletons.includes(schemaType)),
  },
  document: {
    actions: (input, { schemaType }) =>
      singletons.includes(schemaType)
        ? input.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : input,
  },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            ...singletons.map((id) =>
              S.listItem().title(id).id(id).child(S.document().schemaType(id).documentId(id)),
            ),
            S.divider(),
            ...S.documentTypeListItems().filter((i) => !singletons.includes(i.getId() ?? '')),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
})

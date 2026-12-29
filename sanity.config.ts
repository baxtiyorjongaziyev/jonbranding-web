import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './src/sanity/schemaTypes'

const fixedTypes = new Set(['homePage', 'siteSettings', 'websiteState', 'websiteCatalog', 'websiteText'])

export default defineConfig({
  name: 'default',
  title: 'Jon Branding CRM',

  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',

  basePath: '/admin',

  plugins: [structureTool({
    title: 'Sayt',
    structure: S => S.list().title('Sayt boshqaruvi').items([
      S.listItem().title('Bosh sahifa').id('home')
        .child(S.document().schemaType('homePage').documentId('website-home')),
      S.listItem().title('Xizmatlar va paketlar').id('pricing')
        .child(S.document().schemaType('websiteCatalog').documentId('website-catalog')),
      S.listItem().title('Xizmat matnlari · keyingi nashr').id('services')
        .child(S.documentTypeList('websiteText').title('Xizmat matnlari').filter('_type == "websiteText" && catalogContent == true')
          .defaultOrdering([{ field: 'title', direction: 'asc' }])),
      S.listItem().title('Sayt matnlari').id('texts')
        .child(S.documentTypeList('websiteText').title('Matnlar').filter('_type == "websiteText" && !defined(catalogContent)')
          .defaultOrdering([{ field: 'title', direction: 'asc' }])),
      S.listItem().title('Kontaktlar').id('contacts')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.divider(),
      ...S.documentTypeListItems().filter(item => !fixedTypes.has(item.getId() || '')),
    ]),
  })],
  document: {
    actions: (actions, { schemaType }) => fixedTypes.has(schemaType)
      ? actions.filter(action => action.action !== 'duplicate' && action.action !== 'delete')
      : actions,
  },

  schema: {
    types: schemaTypes,
    templates: templates => templates.filter(item => !fixedTypes.has(item.schemaType)),
  },
})

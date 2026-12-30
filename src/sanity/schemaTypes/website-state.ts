import { defineField, defineType } from 'sanity'

// Separate from siteSettings. Editorial drafts must remain unpublished and
// re-publishing an older settings draft must never bring back removed media.
export const websiteState = defineType({
  name: 'websiteState',
  title: 'Saytga ko‘chirilgan bo‘limlar',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'catalogManaged', title: 'Xizmatlar va paketlar', type: 'boolean' }),
    defineField({ name: 'homeManaged', title: 'Bosh sahifa', type: 'boolean' }),
    defineField({ name: 'copyManaged', title: 'Sayt matnlari', type: 'boolean' }),
    defineField({ name: 'reviewsManaged', title: 'Mijozlar fikrlari', type: 'boolean' }),
    defineField({ name: 'comparisonsManaged', title: 'Oldin/Keyin', type: 'boolean' }),
  ],
  preview: { prepare: () => ({ title: 'Saytga ko‘chirilgan bo‘limlar' }) },
})

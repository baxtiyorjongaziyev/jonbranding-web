import { defineArrayMember, defineField, defineType } from 'sanity'
import { maxAmount, validatedPrices, type Rate } from '../../lib/sales-content/catalog'
import { uz } from '../../lib/sales-content/uz'

export const websiteCatalog = defineType({
  name: 'websiteCatalog', type: 'document', title: 'Xizmatlar va paketlar',
  fields: [
    defineField({
      name: 'rates', type: 'array', title: 'Narxlar, so‘m',
      description: 'Jami va tejaladigan summalar avtomatik hisoblanadi. Paket narxi alohida xizmatlar yig‘indisidan arzon bo‘lishi kerak. Tasdiqlangan narxlar barcha tillarda saytning keyingi nashrida birga chiqadi.',
      options: { sortable: false, disableActions: ['add', 'remove', 'duplicate', 'copy'] },
      of: [defineArrayMember({
        name: 'websiteRate', type: 'object', title: 'Narx',
        fields: [
          defineField({ name: 'id', type: 'string', hidden: true, readOnly: true }),
          defineField({ name: 'title', type: 'string', title: 'Xizmat yoki paket', readOnly: true }),
          defineField({
            name: 'amount', type: 'number', title: 'Narx, so‘m',
            validation: rule => rule.required().integer().positive().max(maxAmount),
          }),
        ],
        preview: {
          select: { title: 'title', amount: 'amount' },
          prepare: ({ title, amount }) => ({
            title, subtitle: Number.isSafeInteger(amount) ? amount.toLocaleString('uz-UZ') + ' so‘m' : 'Narxni kiriting',
          }),
        },
      })],
      validation: rule => rule.required().custom(rows => {
        try {
          validatedPrices(rows as Rate[], uz)
          return true
        } catch (error) {
          return error instanceof Error ? error.message : 'Narxlarni tekshiring.'
        }
      }),
    }),
  ],
  preview: { prepare: () => ({ title: 'Xizmatlar va paketlar' }) },
})

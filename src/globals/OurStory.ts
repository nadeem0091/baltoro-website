import type { GlobalConfig } from 'payload'

import { anyone, ownerOnly } from '@/access'

import { revalidateGlobal } from './revalidate'

/**
 * The Our Story page, editable by the owner. Defaults use only the facts in
 * the brief (spec 2); anything personal is a marked placeholder to replace.
 * No elevations except K2's 8,611 m, which the brief gives.
 */
export const OurStory: GlobalConfig = {
  slug: 'our-story',
  label: 'Our Story',
  admin: { group: 'Content' },
  access: { read: anyone, update: ownerOnly },
  hooks: { afterChange: [revalidateGlobal('our-story')] },
  fields: [
    {
      name: 'intro',
      type: 'textarea',
      defaultValue:
        'BALTORO is named for the Baltoro Glacier in Baltistan. It leads to Concordia, the "Throne Room of the Mountain Gods", beneath K2.',
    },
    {
      name: 'chapters',
      type: 'array',
      admin: { description: 'The climb, from the valley floor to K2. Keep each chapter short.' },
      defaultValue: [
        {
          title: 'Where the mountains meet',
          body: 'Gilgit-Baltistan is where three great ranges meet: the Karakoram, the Himalaya and the Hindu Kush.',
        },
        {
          title: 'Born in the pegmatites',
          body: 'In the Shigar Valley and around Skardu, Haramosh, Braldu and Nagar, pegmatites produce aquamarine, tourmaline, topaz, morganite, apatite and museum-grade mineral specimens. Aquamarine is often called the jewel of Gilgit-Baltistan.',
        },
        {
          title: 'Ruby in marble',
          body: 'To the north, Hunza is known for ruby and spinel found in marble.',
        },
        {
          title: 'Mine to market',
          body: 'We buy directly from miners and sellers, and we stand in the middle of every sale on BALTORO: buyers pay us, sellers are paid when the buyer accepts the stone. [OWNER: add how you work with miners, in your own words.]',
        },
        {
          title: 'Beneath K2',
          body: 'The Baltoro Glacier leads to Concordia, beneath K2 (8,611 m), the second-highest mountain on Earth. [OWNER: add your own story: who you are, and why BALTORO.]',
        },
      ],
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'sourcing',
      type: 'textarea',
      label: 'Responsible sourcing',
      defaultValue:
        '[OWNER: describe how you source responsibly: who you buy from, how miners are paid, and what you will not sell. Only write what is true today.]',
    },
  ],
}

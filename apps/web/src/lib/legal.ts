import { brand } from './brand'

// Details the legal pages depend on. Confirm every value with the business owner (and ideally a lawyer)
// before launch — app reviews at Google, Meta and TikTok link to these pages.
export const legal = {
  // The registered business that operates SpikeCut, e.g. "SpikeCut Technologies Ltd".
  entity: brand.name,
  // Shown on the DMCA page when set; a US DMCA agent registration needs a postal address.
  address: '',
  // Whose laws govern the Terms and which data-protection regulator users can complain to.
  governingLaw: 'the Federal Republic of Nigeria',
  regulator: { name: 'Nigeria Data Protection Commission', url: 'https://ndpc.gov.ng' },
  effective: '29 December 2026',
  email: {
    support: brand.email,
    privacy: `privacy@${brand.domain}`,
    copyright: `copyright@${brand.domain}`,
  },
} as const

export const SITE = 'https://galmeida.uk'
export const SITE_NAME = 'Guilherme Almeida'
export const SITE_TITLE = 'Guilherme Almeida — medical doctor and developer'
export const SITE_DESCRIPTION =
  'Guilherme Almeida: medical doctor and developer working in medical AI — cardiac imaging, DICOM SR, HL7, and evaluation.'
export const OG_IMAGE = { url: '/og.png', width: 1200, height: 630, alt: 'Guilherme Almeida — medical doctor and developer' }

export const PERSON = {
  '@type': 'Person',
  '@id': `${SITE}/#person`,
  name: SITE_NAME,
  url: SITE,
  email: 'mailto:contact@galmeida.uk',
  jobTitle: 'Medical doctor and developer',
  description:
    'Medical doctor and developer working in medical AI: cardiac imaging, DICOM SR, HL7, and evaluation.',
  knowsAbout: ['Medical AI', 'Cardiac imaging', 'DICOM SR', 'HL7', 'Evaluation', 'Software engineering'],
  sameAs: ['https://github.com/naccib'],
}

export const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: SITE,
  name: SITE_NAME,
  inLanguage: 'en-GB',
  publisher: { '@id': `${SITE}/#person` },
}

export function ogBase(overrides: Record<string, unknown> = {}) {
  return {
    siteName: SITE_NAME,
    locale: 'en_GB',
    images: [OG_IMAGE],
    ...overrides,
  }
}

export const brand = {
  name: 'OpenMapX',
  mark: '/img/mark.png',
  preview: '/img/social-preview.png',
  previewAlt: 'OpenMapX — Open-source maps for everyday trips. A folded map of Hamburg shows a blue route from the station to the Elbphilharmonie.',
  app: 'https://openmapx.com',
  docs: 'https://docs.openmapx.org',
  source: 'https://github.com/OpenMapX/openmapx',
};

export const links = {
  use: `${brand.docs}/overview/using-openmapx/`,
  offline: `${brand.docs}/features/offline-maps/`,
  requirements: `${brand.docs}/install/requirements/`,
  setup: `${brand.docs}/install/getting-started/`,
  data: `${brand.docs}/install/preparing-data/`,
  trust: `${brand.docs}/developer/user-data-trust-model/`,
  extensions: `${brand.docs}/developer/building-an-external-extension/`,
  discussions: `${brand.source}/discussions`,
  issues: `${brand.source}/issues`,
  report: `${brand.source}/issues/new/choose`,
  security: `${brand.source}/blob/main/SECURITY.md`,
  contributing: `${brand.source}/blob/main/CONTRIBUTING.md`,
  translations: `${brand.source}/tree/main/packages/i18n`,
  documentation: `${brand.source}/tree/main/docs`,
  releases: `${brand.source}/releases`,
  licenses: `${brand.source}/blob/main/LICENSING.md`,
};

export const navigation = [
  ['Features', '/features'],
  ['Self-hosting', '/self-hosting'],
  ['Community', '/community'],
  ['Docs', brand.docs],
  ['GitHub', brand.source],
] as const;

export const footer = {
  Product: [
    ['Open the map', brand.app],
    ['Features', '/features'],
    ['Use the web app', '/download'],
    ['Self-hosting', '/self-hosting'],
    ['Documentation', brand.docs],
  ],
  Project: [
    ['Community', '/community'],
    ['GitHub', brand.source],
    ['Roadmap', '/roadmap'],
    ['Blog', '/blog'],
    ['RSS feed', '/blog/feed.xml'],
    ['Software licenses', links.licenses],
  ],
  Legal: [
    ['Legal notice', '/imprint'],
    ['Website privacy', '/privacy-policy'],
    ['Website terms', '/terms'],
    ['App privacy', `${brand.app}/privacy`],
    ['App terms', `${brand.app}/terms`],
    ['Trademark', '/trademark'],
  ],
};

export const feeds = [
  ['RSS', 'application/rss+xml', '/blog/feed.xml'],
  ['Atom', 'application/atom+xml', '/blog/atom.xml'],
  ['JSON Feed', 'application/json', '/blog/feed.json'],
] as const;

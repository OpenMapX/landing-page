import type { APIRoute } from 'astro';

const pages = Object.keys(import.meta.glob('./**/*.astro'))
  .filter(path => path !== './404.astro')
  .map(path => path.slice(1).replace(/(\/index)?\.astro$/, '') || '/')
  .sort();

export const GET: APIRoute = ({ site }) => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(path => `  <url><loc>${new URL(path, site)}</loc></url>`).join('\n')}
</urlset>\n`,
  { headers: { 'Content-Type': 'application/xml' } },
);

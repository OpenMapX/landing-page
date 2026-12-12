import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://openmapx.org',
  output: 'static',
  // Preserve word breaks around inline links and build-time legal fields.
  compressHTML: false,
  redirects: { '/milestones': { status: 307, destination: '/roadmap' } },
  devToolbar: { enabled: false },
});

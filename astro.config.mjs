import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://openmapx.org',
  output: 'static',
  redirects: { '/milestones': { status: 307, destination: '/roadmap' } },
  devToolbar: { enabled: false },
});

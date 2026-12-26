import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  // Always emit CSS to dist/_astro so the deploy step has a stable layout.
  build: { inlineStylesheets: 'never' },
});

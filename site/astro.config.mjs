// Astro builds the pages in src/pages into plain HTML in dist/ (no JavaScript added).
// React is switched on for interactive parts ("islands") when a page needs one.
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://jeremyleo.netlify.app',
  integrations: [react()],
  // Keep the old addresses: notes/first-post.astro -> notes/first-post.html
  build: { format: 'preserve' },
  compressHTML: false,
});

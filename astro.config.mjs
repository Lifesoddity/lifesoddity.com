// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://lifesoddity.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Two faces, downloaded at build time and served from this site: IBM Plex Mono for everything
  // read on the catalog, the product pages and the bag; Anton for the entrance's lettering (the
  // hillside sign, ENTER, the MERCH sign over the stand).
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'Menlo', 'monospace'],
    },
    {
      provider: fontProviders.google(),
      name: 'Anton',
      cssVariable: '--font-display',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Impact', 'Arial Narrow', 'sans-serif'],
    },
  ],
});

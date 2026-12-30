import { defineConfig } from 'astro/config';

// The deploy workflow takes both values from the Pages settings of the repository, so a custom
// domain needs no change here. The defaults are for working on your own computer.
export default defineConfig({
  site: process.env.SITE_URL || 'https://mrabdullahsahin.github.io',
  base: process.env.BASE_PATH ?? '/Stop-the-Genocide-in-Gaza',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});

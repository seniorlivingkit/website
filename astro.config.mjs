import { defineConfig } from 'astro/config';
import amplify from '@aws-amplifygen3/adapter-astro';

export default defineConfig({
  site: 'https://www.seniorlivingkit.com',
  // Pages are plain static HTML. Only src/pages/api and src/pages/admin run on the server.
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'file' },
  // Astro compares each form post with the address it thinks it runs at, which can be wrong behind
  // Amplify's proxy. src/middleware.ts and src/pages/api/forms.ts make the same check reliably.
  security: { checkOrigin: false },
  adapter: amplify(),
});

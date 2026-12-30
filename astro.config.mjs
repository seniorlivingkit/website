import { defineConfig } from 'astro/config';
import amplify from '@aws-amplifygen3/adapter-astro';

export default defineConfig({
  site: 'https://www.seniorlivingkit.com',
  // Pages are plain static HTML. Only src/pages/api/forms.ts runs on the server.
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'file' },
  adapter: amplify(),
});

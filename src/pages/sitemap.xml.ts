import type { APIRoute } from 'astro';
import { getPosts, slugify } from '../lib/blog.ts';
import { nav, site } from '../lib/site.ts';

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const tags = [...new Set(posts.flatMap((post) => post.data.tags))];
  const paths = [
    '/',
    ...nav.map(({ href }) => href),
    '/get-started',
    '/senior-living-quiz',
    ...posts.map((post) => `/blog/${post.id}`),
    ...tags.map((tag) => `/blog/tag/${slugify(tag)}`),
  ];
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site.url).href}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};

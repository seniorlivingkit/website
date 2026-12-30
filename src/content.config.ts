import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Browser tab and search result title, if different from the post title */
      seoTitle: z.string().optional(),
      description: z.string().optional(),
      date: z.coerce.date(),
      thumbnail: image(),
      tags: z.array(z.string()).default([]),
    }),
});

export const collections = { blog };

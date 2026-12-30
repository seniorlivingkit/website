import { getCollection } from 'astro:content';

export const getPosts = async () =>
  (await getCollection('blog')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const shortDate = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit', timeZone: 'UTC' });

export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

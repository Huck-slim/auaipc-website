import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** "my-article/index.md" or "my-article.md" → "my-article" (or the `slug` field if set) */
const generateId = ({ entry, data }: { entry: string; data: Record<string, unknown> }) =>
  typeof data.slug === 'string' && data.slug
    ? data.slug
    : entry.replace(/\.(md|mdx)$/i, '').replace(/\/index$/i, '').toLowerCase();

/**
 * Sample entries are files/folders named "sample-*". They load in the local
 * preview only; production builds skip them entirely (pages AND images).
 */
const includeSamples = import.meta.env.DEV || process.env.INCLUDE_SAMPLES === 'true';
const skip = includeSamples ? ['!**/_*'] : ['!**/_*', '!**/sample-*', '!**/sample-*/**'];

const item = z.object({ title: z.string(), text: z.string() });

/** Page copy (copy/pages/*.md). One flexible schema; each page uses the fields it needs. */
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './copy/pages' }),
  schema: ({ image }) =>
    z.looseObject({
      page_title: z.string(),
      page_description: z.string().default(''),
      leaders: z
        .array(
          z.object({
            name: z.string(),
            role: z.string().default(''),
            bio: z.string().default(''),
            photo: image().optional(),
            link: z.string().optional(),
          }),
        )
        .optional(),
      activities: z.array(item).optional(),
      format_items: z.array(item).optional(),
      timeline: z.array(z.object({ when: z.string(), what: z.string() })).optional(),
    }),
});

/** Events (content/events/*.md) */
const events = defineCollection({
  loader: glob({ pattern: ['**/*.md', ...skip], base: './content/events', generateId }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      end_date: z.coerce.date().optional(),
      time: z.string().optional(),
      location: z.string().optional(),
      summary: z.string().default(''),
      link: z.string().optional(),
      link_label: z.string().optional(),
      featured: z.boolean().default(false),
      image: image().optional(),
      image_alt: z.string().default(''),
      sample: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

/** Articles / publications (content/articles/<name>.md or content/articles/<name>/index.md) */
const articles = defineCollection({
  loader: glob({ pattern: ['**/*.md', ...skip], base: './content/articles', generateId }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      authors: z.array(z.string()).min(1),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      summary: z.string(),
      topic: z.string().optional(),
      cover: image().optional(),
      cover_alt: z.string().default(''),
      cover_caption: z.string().optional(),
      sample: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

export const collections = { pages, events, articles };

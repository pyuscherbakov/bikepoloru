import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Коллекция правил: читаем готовые markdown-файлы прямо из каталога `rules/`.
// Это единый источник правды и для сайта, и для PDF.
const rules = defineCollection({
  loader: glob({ pattern: '*.md', base: './rules' }),
});

const events = defineCollection({
  loader: glob({ pattern: '*.md', base: './events' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    description: z.string().optional(),
    location: z.string().optional(),
  }),
});

export const collections = { rules, events };

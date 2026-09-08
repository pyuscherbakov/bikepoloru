import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Коллекция правил: читаем готовые markdown-файлы прямо из каталога `rules/`.
// Это единый источник правды и для сайта, и для PDF.
const rules = defineCollection({
  loader: glob({ pattern: '*.md', base: './rules' }),
});

const news = defineCollection({
  loader: glob({ pattern: '*.md', base: './news' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    description: z.string().optional(),
  }),
});

export const collections = { rules, news };

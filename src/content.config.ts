import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

// Коллекция правил: читаем готовые markdown-файлы прямо из каталога `rules/`.
// Это единый источник правды и для сайта, и для PDF.
const rules = defineCollection({
  loader: glob({ pattern: '*.md', base: './rules' }),
});

export const collections = { rules };

import fs from 'node:fs';
import path from 'node:path';

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

import { parseEventDate } from './lib/event-date.mjs';

// Коллекция правил: читаем готовые markdown-файлы прямо из каталога `rules/`.
// Это единый источник правды и для сайта, и для PDF.
const rules = defineCollection({
  loader: glob({ pattern: '*.md', base: './rules' }),
});

// Обложка анонса лежит в `public/` и указывается путём от корня сайта.
// Проверяем это на сборке: опечатка в имени иначе обернулась бы битой
// картинкой, которую заметит только читатель.
const publicImage = z
  .string()
  .refine((value) => value.startsWith('/'), {
    message:
      'путь к обложке должен начинаться с «/» (например, /events/afisha.jpg)',
  })
  .refine((value) => fs.existsSync(path.join('public', value)), {
    message: 'файл обложки не найден в public/ — проверьте имя и расширение',
  });

// Дату YAML отдаёт готовым `Date`, а Pages CMS пишет её строкой в кавычках.
// Приводим оба вида к одному значению до проверки типа — разбор в
// `event-date.mjs`, чтобы читать строку как UTC, а не как зону сборки.
const eventDate = z.preprocess(
  parseEventDate,
  z.date({
    error:
      'дата должна быть вида 2026-10-15 или 2026-10-15 18:30:00 (секунды обязательны)',
  }),
);

const events = defineCollection({
  loader: glob({ pattern: '*.md', base: './events' }),
  schema: z.object({
    title: z.string(),
    date: eventDate,
    description: z.string().optional(),
    location: z.string().optional(),
    /** Обложка анонса: карточка в списке, шапка страницы и превью для соцсетей. */
    image: publicImage.optional(),
    /** Описание обложки для незрячих; если не задано — картинка декоративная. */
    imageAlt: z.string().optional(),
  }),
});

export const collections = { rules, events };

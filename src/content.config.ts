import fs from 'node:fs';
import path from 'node:path';

import { defineCollection, reference, z } from 'astro:content';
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
    /** Последний день многодневного турнира; без него событие однодневное. */
    endDate: eventDate.optional(),
    description: z.string().optional(),
    location: z.string().optional(),
    /** Обложка анонса: карточка в списке, шапка страницы и превью для соцсетей. */
    image: publicImage.optional(),
    /** Описание обложки для незрячих; если не задано — картинка декоративная. */
    imageAlt: z.string().optional(),

    // Поля ниже необязательны: анонсы писались без них и должны собираться
    // дальше. Незаполненное поле не рисует пустую строку — блок метаданных на
    // странице турнира складывается только из тех, что заданы.
    /** Формат игры для плашки в карточке, например «3v3 · Open». */
    format: z.string().optional(),
    /** Город отдельным полем: по нему строится фильтр в списке турниров. */
    city: z.string().optional(),
    /** Площадка («Скейт-парк „Садовники“»); адрес остаётся в `location`. */
    venue: z.string().optional(),
    /** Взнос — строкой вместе с валютой, чтобы не гадать про формат. */
    fee: z.string().optional(),
    /** Приём заявок до этой даты: от неё зависит плашка «Регистрация». */
    deadline: eventDate.optional(),
    organizer: z.string().optional(),
    contact: z.string().optional(),
    /** Сколько команд принимает турнир, например «24 команды». */
    teams: z.string().optional(),
    /** Расписание: «Сб 10:30» — «Групповой этап». */
    schedule: z
      .array(z.object({ time: z.string(), title: z.string() }))
      .optional(),
  }),
});

// Новости пишутся так же, как анонсы: markdown + frontmatter, редактируются
// через Pages CMS. Дату разбираем тем же `eventDate`, чтобы строка из
// редактора и метка из YAML читались одинаково — как UTC.
const news = defineCollection({
  loader: glob({ pattern: '*.md', base: './news' }),
  schema: z.object({
    title: z.string(),
    date: eventDate,
    /** Рубрика для плашки и фильтра. Строка, а не список: новые рубрики
        должны заводиться из редактора, без правки схемы. */
    tag: z.string().optional(),
    /** Турнир, итоги которого подводит новость. Только для новости с
        итогами: рубрика «Итоги» и ссылка со страницы турнира берутся отсюда.
        Сам Astro о несуществующем турнире лишь пишет в лог — сборку роняет
        проверка на странице новости (`news/[slug].astro`). */
    event: reference('events').optional(),
    /** Лид под заголовком; он же уходит в карточку и в превью для соцсетей. */
    description: z.string().optional(),
    image: publicImage.optional(),
    imageAlt: z.string().optional(),
  }),
});

// Ссылка на соцсеть: http(s) и ничего больше — иначе `href` вида `t.me/...`
// уехал бы относительным путём внутрь сайта.
const externalLink = z.string().refine((value) => /^https?:\/\//.test(value), {
  message: 'ссылка должна начинаться с http:// или https://',
});

// Сообщества — не статьи, а карточки городов: всё содержательное лежит в
// полях, а тело файла остаётся коротким описанием.
const communities = defineCollection({
  loader: glob({ pattern: '*.md', base: './communities' }),
  schema: z.object({
    city: z.string(),
    /** Название сообщества, если оно отличается от города. */
    name: z.string().optional(),
    /** Год основания строкой: «с 2012». */
    since: z.string().optional(),
    /** Логотип сообщества для карточки. */
    logo: publicImage.optional(),
    /** Описание логотипа для незрячих; если не задано — картинка декоративная. */
    logoAlt: z.string().optional(),
    /** Где играют. */
    venue: z.string().optional(),
    /** Когда тренируются, например «Вт, Чт 19:00 · Сб 12:00». */
    schedule: z.string().optional(),
    /**
     * Контакт для новичка: телеграм-ник, почта или ссылка на канал строкой.
     * Обязателен — карточка без контакта новичку бесполезна. Полный
     * http(s)-адрес в карточке становится ссылкой.
     */
    contact: z
      .string()
      .trim()
      .min(1, { message: 'контакт сообщества не может быть пустым' }),
    links: z
      .array(z.object({ label: z.string(), href: externalLink }))
      .optional(),
  }),
});

// «Как начать» — одна страница, а не лента: коллекция из единственного файла.
// Тизер показывается на главной, поэтому пустым быть не может — иначе там
// остался бы заголовок с кнопками без текста.
const start = defineCollection({
  loader: glob({ pattern: 'start.md', base: './start' }),
  schema: z.object({
    title: z.string(),
    teaser: z
      .string()
      .min(1, { message: 'тизер для главной не может быть пустым' }),
  }),
});

export const collections = { rules, events, news, communities, start };

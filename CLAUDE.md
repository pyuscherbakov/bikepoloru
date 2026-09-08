# bike-polo.ru — правила вело-поло (Astro 5, статический сайт)

Сайт с официальными правилами хардкорт-байкполо на русском. Контент пишется в
Markdown, из него кастомным пайплайном генерируются страницы, поиск, глоссарий и
печатная (PDF) версия.

## Архитектура контента

- **Мероприятия** — `events/*.md`. Схема в `src/content.config.ts`: `title`,
  `date`, опциональные `description` и `location`. `date` пишется как
  `2026-10-15` или, если нужно время начала, `2026-10-15 18:30:00` — секунды
  обязательны, иначе YAML отдаст строку и сборка упадёт. Время трактуется как
  местное время площадки. Работа с датами — `src/lib/event-date.mjs`
  (`node src/lib/event-date.test.mjs` — самопроверка).

  **Картинки в анонсах** кладём в `public/events/` и ссылаемся абсолютным
  путём: `![Афиша](/events/afisha-2026.jpg)`. Не в `public/images/` — это
  сгенерированное зеркало `rules/images/`, интеграция `copyRuleImages` при
  каждом старте вычищает оттуда всё лишнее, и каталог в `.gitignore`.
  Относительный путь `images/...` в анонсе уронит сборку с `image-not-found`.

  **Ссылки на правила** пишем абсолютными (`/rules/section-1-...`):
  переписывание относительных `.md`-ссылок работает только внутри `rules/`.

- **Исходник правил** — `rules/*.md` (разделы 1–8, `glossary.md`,
  `translation-meta.md`). Правим только их; ничего из `dist/` руками не трогаем.
- **Пайплайн сборки** в `src/lib/`:
  - `rules.ts` — основная логика: разбор разделов, структура, нумерация пунктов.
  - `remark-rewrite-links.mjs` — переписывает перекрёстные ссылки между правилами.
  - `rehype-rule-ids.mjs` / `rehype-rule-clauses.mjs` — проставляют `id`/якоря
    пунктам правил (по ним работают прямые ссылки вида `#2.1.2.2`).
  - `rule-anchor.mjs` — утилита формирования якорей.
  - `copy-rule-images.mjs` — Astro-интеграция: копирует `rules/images/` →
    `public/images/` на сборке.
  - `rules-scope.mjs` — `onlyForRules()`: плагины markdown задаются в
    `astro.config.mjs` глобально, и эта обёртка не даёт им трогать файлы вне
    `rules/` (иначе анонс со ссылкой `foo.md` или пунктом `**2.1.**` получил
    бы перелинковку и `id="rule-…"`). `node src/lib/rules-scope.test.mjs` —
    самопроверка.
- **Страницы** — `src/pages/`:
  - `rules/[...slug].astro` — рендер разделов правил.
  - `rules/glossary.astro` — глоссарий.
  - `rules/pdf-source.astro` — служебный источник для печати (исключён из sitemap).
  - `rules/pdf.astro` — печатная версия (pagedjs).
  - `search-index.json.ts`, `glossary-terms.json.ts` — JSON-эндпоинты для поиска.
- Конфиг плагинов и sitemap — `astro.config.mjs`. `site: https://bike-polo.ru`.

## Команды

- `npm run dev` — дев-сервер.
- `npm run check` — `astro check` (типы + контент). Обязателен перед коммитом.
- `npm run format` — Prettier (`--write`), `npm run format:check` — проверка.
- `npm run build` — прод-сборка в `dist/`.

## Перед коммитом / PR (совпадает с CI `.github/workflows/ci.yml`)

1. `npm run format:check`
2. `npm run check`
3. `npm run build`

Можно запустить разом навыком `/check`.

## Деплой

Прод поднимается через `npm run start:prod` (`sirv dist`), **не** через
`astro preview`.

## Соглашения

- Сообщения коммитов — на русском.
- Контент — русский перевод официальных правил; терминологию и статус перевода
  сверять с `rules/translation-meta.md`.
- Стиль кода: одинарные кавычки, `prettier-plugin-astro` (см. `.prettierrc.json`).

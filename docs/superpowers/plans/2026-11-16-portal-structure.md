# Структура портала bike-polo.ru — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Перестроить разделы сайта: новая страница «Как начать», итоги турниров
как новости с привязкой к турниру, меню и главная по частоте использования,
обязательный контакт у сообществ.

**Architecture:** Развиваем текущий Astro 5 + Pages CMS. Одна новая коллекция
(`start`) и одна новая страница, одно новое поле у новостей
(`reference('events')`), остальное — правки существующих страниц и
`.pages.yml`. Логика рубрик вынесена в маленький `.mjs` с самопроверкой по
образцу `plural.mjs`.

**Tech Stack:** Astro 5 (content collections, `glob` loader, `reference`), Pages
CMS (`.pages.yml`), Prettier с `prettier-plugin-astro`.

**Spec:** `docs/superpowers/specs/2026-11-16-portal-structure-design.md`

## Global Constraints

- Работа в ветке `feat/portal-structure` от `main`; в `main` — только после
  согласования владельцем текста «Как начать» (Task 6).
- Сообщения коммитов — на русском, без строки `Co-Authored-By`.
- Адреса страниц не меняются: `/events/` остаётся `/events/`.
- Схема коллекции и поля `.pages.yml` всегда меняются в одной задаче и
  совпадают.
- Новые каталоги контента — в `.prettierignore` со слешем в начале (`/start/`).
- Ссылки на правила в контенте — абсолютные (`/rules/section-…#…`).
- Стиль: одинарные кавычки; новые блоки — на существующих классах
  `global.css` (`s-block`, `s-head`, `h-tile`, `btn`, `btn-ghost`, `n-tag` и
  т. д.), новые классы — только если без них никак.
- Перед каждым коммитом: `npm run format:check && npm run check && npm run build`.

## Review Focus

1. **Новость ссылается на несуществующий турнир** (опечатка, турнир
   переименован) — сборка падает с понятной ошибкой, а не рисует битую ссылку.
   Тест — Task 2, шаг 6.
2. **Две новости привязаны к одному турниру** — «Итоги →» ведёт на самую
   свежую. Тест — Task 1 (`latestResults`).
3. **Контакт не ссылка** (`@nick`, почта, `t.me/x` без схемы) — показывается
   текстом, не превращается в относительный `href`. Тест — Task 1
   (`contactHref`).
4. **В ленте одна рубрика или новостей без рубрик** — фильтра нет; при двух и
   больше кнопки фильтра работают, а карточки не ловят клики как кнопки
   (сейчас селектор `[data-tag]` цепляет и карточки). Тест — Task 1
   (`filterRubrics`) и Task 2, шаг 7.
5. **У «Как начать» пустой тизер** — сборка падает, а не рисует пустой блок
   на главной. Тест — Task 4, шаг 2.

---

### Task 1: Логика рубрик, итогов и контакта

**Files:**

- Create: `src/lib/portal.mjs`
- Test: `src/lib/portal.test.mjs`

**Interfaces:**

- Produces:
  - `RESULTS_RUBRIC = 'Итоги'`
  - `newsRubric(data: { tag?: string, event?: unknown }): string | undefined` —
    `'Итоги'`, если `event` задан, иначе `tag`.
  - `filterRubrics(rubrics: (string | undefined)[]): string[]` — уникальные
    непустые, отсортированы `localeCompare(…, 'ru')`; если их меньше двух —
    `[]`.
  - `latestResults(news, eventId: string)` — из массива записей вида
    `{ id, data: { date: Date, event?: { id: string } } }` возвращает самую
    свежую с `data.event.id === eventId` или `undefined`.
  - `contactHref(contact: string): string | undefined` — сам контакт, если он
    начинается с `http://` или `https://`, иначе `undefined`.

- [ ] **Step 1: Написать самопроверку `src/lib/portal.test.mjs`** (по образцу
      `plural.test.mjs`, в конце `console.log('portal: ok')`):

```js
assert.equal(newsRubric({ tag: 'Правила' }), 'Правила');
assert.equal(newsRubric({ tag: 'Правила', event: { id: 'x' } }), 'Итоги');
assert.equal(newsRubric({}), undefined);

assert.deepEqual(filterRubrics(['Итоги', undefined, 'Итоги']), []);
assert.deepEqual(filterRubrics(['Итоги', 'Байкчеки', 'Итоги']), [
  'Байкчеки',
  'Итоги',
]);

const d = (s) => new Date(`${s}T00:00:00Z`);
const news = [
  { id: 'a', data: { date: d('2026-09-09'), event: { id: 'dv' } } },
  { id: 'b', data: { date: d('2026-09-12'), event: { id: 'dv' } } },
  { id: 'c', data: { date: d('2026-09-20') } },
];
assert.equal(latestResults(news, 'dv')?.id, 'b');
assert.equal(latestResults(news, 'krov'), undefined);

assert.equal(
  contactHref('https://t.me/saintbikepolo'),
  'https://t.me/saintbikepolo',
);
assert.equal(contactHref('@Eksso'), undefined);
assert.equal(contactHref('t.me/x'), undefined);
assert.equal(contactHref('mail@example.com'), undefined);
```

- [ ] **Step 2:** `node src/lib/portal.test.mjs` → падает (модуля нет).
- [ ] **Step 3:** Реализовать `src/lib/portal.mjs` с интерфейсом выше.
- [ ] **Step 4:** `node src/lib/portal.test.mjs` → `portal: ok`.
- [ ] **Step 5:** В CLAUDE.md, в список «Пайплайн сборки», строка про
      `portal.mjs` и его самопроверку. Гейты, коммит
      «Логика рубрик, итогов и контакта сообщества».

### Task 2: Итоги турнира — новость с привязкой к турниру

**Files:**

- Modify: `src/content.config.ts` (схема `news`)
- Modify: `.pages.yml` (коллекция `news`)
- Modify: `src/components/NewsCard.astro`
- Modify: `src/pages/news/index.astro`
- Modify: `src/pages/news/[slug].astro`
- Modify: `src/pages/events/[slug].astro`
- Modify: `news/dvoyni4ok-2026-results.md`

**Interfaces:**

- Consumes: `newsRubric`, `filterRubrics`, `latestResults` из Task 1.
- Produces: поле `news.data.event?: { collection: 'events', id: string }`.

- [ ] **Step 1: Схема.** В `news` добавить
      `event: reference('events').optional()` (импорт `reference` из
      `astro:content`) с комментарием: только для новости с итогами.
- [ ] **Step 2: `.pages.yml`.** Поле после `tag`:

```yaml
- name: event
  label: Итоги турнира
  type: reference
  options:
    collection: events
    value: '{fields.slug}'
    label: '{fields.title}'
  description: Только для новости с итогами. Анонсы и переносы правьте в самом турнире.
```

      В `tag` оставить `values: [Правила, Байкчеки]`, комментарий про
      открытый список сохранить.

- [ ] **Step 3: Миграция.** В `news/dvoyni4ok-2026-results.md` строку
      `tag: Мероприятия` заменить на `event: dvoyni4ok-2026`.
- [ ] **Step 4: Карточка и лента.** `NewsCard`: плашка и `data-tag` берут
      `newsRubric(data)`. `news/index.astro`: рубрики —
      `filterRubrics(news.map((n) => newsRubric(n.data)))`, блок кнопок рисуется
      при `tags.length > 0` (теперь это «две и больше»); в скрипте селектор
      кнопок — `.ev-city[data-tag]`, а не `[data-tag]`.
- [ ] **Step 5: Связь в обе стороны.**
      `news/[slug].astro`: если `data.event` — `getEntry(data.event)` и под
      лидом строка «Турнир: <название> →» на `/events/<id>/`.
      `events/[slug].astro`: `latestResults(await getCollection('news'), item.id)`;
      если нашлась — после расписания, перед `pager`, блок
      `<h2 class="section-title">Итоги</h2>` и ссылка «<заголовок новости> →».
- [ ] **Step 6: Проверка Review Focus 1.** Временно поставить в новости
      `event: no-such-event`, `npm run check` → ошибка о несуществующей записи
      `events`. Вернуть `dvoyni4ok-2026`.
- [ ] **Step 7: Проверка результата.** `npm run build`, затем:
  - `grep -c 'Итоги' dist/events/dvoyni4ok-2026/index.html` → ≥ 1;
  - `grep -c 'dvoyni4ok-2026-results' dist/events/dvoyni4ok-2026/index.html` → ≥ 1;
  - `grep -c '/events/dvoyni4ok-2026/' dist/news/dvoyni4ok-2026-results/index.html` → ≥ 1;
  - `grep -c 'data-tag="all"' dist/news/index.html` → 0 (рубрика одна).
- [ ] **Step 8:** Гейты, коммит «Итоги турнира — новость с привязкой к турниру».

### Task 3: «Мероприятия» → «Турниры», новый порядок меню

**Files:**

- Modify: `src/layouts/Base.astro:163-174`
- Modify: `src/pages/events/index.astro:47-52`
- Modify: `src/pages/events/[slug].astro` (title, «← Все мероприятия», pager)
- Modify: `src/pages/index.astro` («Все мероприятия →»)

- [ ] **Step 1:** Меню: Турниры · Сообщества · Правила · Новости (пункт
      «Как начать» добавит Task 4). Подпись `/events/` — «Турниры».
- [ ] **Step 2:** Все видимые посетителю «Мероприятия»/«мероприятия» в этих
      файлах → «Турниры»/«турниры» (title `Турниры — байк-поло`, h1, back-ссылка
      «← Все турниры», pager «Все турниры», `aria-label="Другие турниры"`,
      title страницы турнира `… — Турниры`, на главной «Все турниры →»).
- [ ] **Step 3:** `grep -rn 'ероприят' src/` → пусто, кроме комментариев.
      `npm run build`, `grep -c 'Турниры' dist/index.html` → ≥ 1.
- [ ] **Step 4:** Гейты, коммит «Раздел «Мероприятия» переименован в «Турниры», меню по частоте».

### Task 4: Страница «Как начать»

**Files:**

- Create: `start/start.md`
- Create: `src/pages/start.astro`
- Modify: `src/content.config.ts` (коллекция `start`)
- Modify: `.pages.yml` (`content`, запись `type: file`)
- Modify: `.prettierignore` (`/start/`)
- Modify: `src/layouts/Base.astro` (пункт меню первым, `isStart`)
- Modify: `CLAUDE.md` (раздел «Архитектура контента»)

**Interfaces:**

- Produces: коллекция `start`, запись с `id === 'start'`, `data: { title: string, teaser: string }`;
  страница `/start/`.

- [ ] **Step 1: Коллекция.**
      `glob({ pattern: 'start.md', base: './start' })`, схема
      `{ title: z.string(), teaser: z.string().min(1, { message: 'тизер для главной не может быть пустым' }) }`.
- [ ] **Step 2: Проверка Review Focus 5.** Временно `teaser: ''` в файле →
      `npm run check` падает с этим сообщением. Вернуть текст.
- [ ] **Step 3: Черновик `start/start.md`.** Frontmatter `title: Как начать`,
      `teaser` (2–3 фразы, смысл: командная игра на велосипедах 3 на 3,
      клюшки, бетонный корт; попробовать можно бесплатно, клюшку дадут).
      Тело — по плану из спеки, раздел «1. Как начать»: шесть подзаголовков
      `##`, ссылки на правила абсолютные с якорями пунктов (найти в
      `rules/section-1-…` пункты про экипировку и в `section-5/6` базовые
      пункты — 5–6 штук). В конце ссылка «Найти сообщество в своём городе →»
      на `/communities/`. Всё, в чём нет уверенности (что дают на первой
      тренировке, во сколько приходить), выписать отдельным списком вопросов
      для Task 6, в тексте — нейтральная формулировка без выдуманных фактов.
- [ ] **Step 4: `.pages.yml`.** Запись:

```yaml
- name: start
  label: Как начать
  type: file
  path: start/start.md
  format: yaml-frontmatter
  fields:
    - { name: title, label: Заголовок, type: string, required: true }
    - name: teaser
      label: Коротко для главной
      type: text
      required: true
      description: 2–3 фразы для блока «Впервые?» на главной.
    - name: body
      label: Текст страницы
      type: rich-text
      description: Ссылки на правила пишите абсолютными — /rules/section-1-...
```

- [ ] **Step 5: Страница `src/pages/start.astro`.** `getEntry('start', 'start')`,
      `render`, разметка как у `news/[slug].astro` (`n-article`, `prose`),
      без даты и pager; `description` для `<Base>` — `teaser`.
- [ ] **Step 6: Меню.** `isStart = path.startsWith('/start')`, пункт
      «Как начать» первым.
- [ ] **Step 7:** `.prettierignore` — `/start/` в блок контента Pages CMS.
      CLAUDE.md — абзац про «Как начать» (файл, поля, тизер на главной) и
      `start/` в списке подключённых к редактору каталогов.
- [ ] **Step 8:** `npm run build`; `test -f dist/start/index.html`;
      `grep -c 'href="/start/"' dist/index.html` → ≥ 1;
      `grep -c 'start' dist/sitemap-0.xml` → ≥ 1.
- [ ] **Step 9:** Гейты, коммит «Страница «Как начать» для новичков».

### Task 5: Сообщества — обязательный контакт, ссылка на «Как начать»

**Files:**

- Modify: `src/content.config.ts` (схема `communities`)
- Modify: `.pages.yml` (поле `contact`)
- Modify: `src/pages/communities/index.astro`
- Modify: `communities/bpm.md`, `communities/saint-bike-polo.md`

**Interfaces:**

- Consumes: `contactHref` из Task 1.
- Produces: `id={item.id}` у `<article>` карточки — якорь для главной (Task 6).

- [ ] **Step 1: Контент.** `bpm.md`: `contact: https://t.me/bikepolomosc0w`;
      `saint-bike-polo.md`: `contact: https://t.me/saintbikepolo`.
- [ ] **Step 2: Обязательность.** Схема `contact: z.string()`; в `.pages.yml`
      `required: true`, описание дополнить: «Ник, почта или ссылка на канал —
      куда написать новичку».
- [ ] **Step 3: Карточка.** `<article id={item.id} …>`. Контакт: если
      `contactHref(contact)` — `<a href target="_blank" rel="noopener noreferrer">`,
      иначе текст как сейчас.
- [ ] **Step 4:** Под вводным абзацем героя — строка
      `Впервые? <a href="/start/">Как начать →</a>`.
- [ ] **Step 5:** `npm run build`;
      `grep -c 'href="https://t.me/saintbikepolo"' dist/communities/index.html` → ≥ 2
      (контакт + соцсеть); `grep -c 'id="bpm"' dist/communities/index.html` → 1.
- [ ] **Step 6:** Гейты, коммит «Сообщества: обязательный контакт и ссылка на «Как начать»».

### Task 6: Главная и согласование

**Files:**

- Modify: `src/pages/index.astro`

**Interfaces:**

- Consumes: запись `start` (Task 4), `id` карточек сообществ (Task 5).

- [ ] **Step 1: Порядок блоков:** шапка (как есть) → «Впервые?» → ближайшие
      турниры → сообщества → новости → правила. Блок «Где и как играть»
      удалить.
- [ ] **Step 2: «Впервые?»** — `s-block`, заголовок «Впервые слышите про
      байк-поло?», `teaser`, кнопки `btn` «Как начать →» (`/start/`) и
      `btn btn-ghost` «Где играть рядом» (`/communities/`).
- [ ] **Step 3: Сообщества** — `s-head` «Сообщества» + «Все сообщества →»;
      города (сортировка `localeCompare(…, 'ru')`) ссылками на
      `/communities/#<id>`. Блок не рисуется, если сообществ нет.
- [ ] **Step 4: Правила** — `s-head` «Правила»; две плитки `h-tile`:
      «Читать правила» (`/rules/`) и «Правила одним PDF» (`/rules/pdf/`).
- [ ] **Step 5:** `npm run build`;
      `grep -o '<h2[^>]*>[^<]*' dist/index.html` → по порядку «Впервые…»,
      «Ближайшие турниры» (если есть предстоящие), «Сообщества», «Новости»,
      «Правила».
- [ ] **Step 6:** Скриншот главной и `/start/` (дев-сервер, светлая тема,
      ширина 375 и десктоп) — меню из пяти пунктов не ломается на телефоне.
- [ ] **Step 7:** Гейты, коммит «Главная: блок для новичков, сообщества и правила».
- [ ] **Step 8: Согласование.** Отправить владельцу текст `start/start.md`
      и список вопросов из Task 4, шаг 3. Внести правки, коммит
      «Текст «Как начать» согласован». Только после этого — PR в `main`.

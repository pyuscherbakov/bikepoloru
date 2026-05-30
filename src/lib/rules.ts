import { getCollection, type CollectionEntry } from 'astro:content';

import { anchorForRuleNum, normalizeRuleNum } from './rule-anchor.mjs';

export type RuleEntry = CollectionEntry<'rules'>;

// glossary.md — справочник (глоссарий терминов), хранится в той же коллекции,
// но в навигации по разделам показываться не должен. id glob-загрузчика может
// быть в любом регистре, поэтому сверяемся без учёта регистра.
function isReference(id: string): boolean {
  return /glossary/i.test(id);
}

// translation-meta.md — таблица метаданных перевода (Источник, Версия и т.п.).
// Лежит в той же коллекции как источник данных для сайдбара, но отдельной
// страницы и пункта навигации у неё нет.
function isMeta(id: string): boolean {
  return /translation-meta/i.test(id);
}

/** Порядковый номер раздела из имени файла: section-3-... -> 3 */
export function sectionOrder(id: string): number {
  const m = id.match(/section-(\d+)/);
  return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
}

/** Короткое название раздела для навигации (без слова «Раздел N:»). */
export function sectionTitle(body: string | undefined, id: string): string {
  const heading = body?.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (heading) return heading.replace(/^Раздел\s+\d+\s*:\s*/i, '');
  return id;
}

/**
 * Осмысленное описание раздела для мета-тегов (SEO/шеринг): название раздела
 * плюс перечень его подразделов (`## N.N. Заголовок`). Обрезается до ~160
 * символов, чтобы целиком помещаться в сниппет поисковика и превью соцсетей.
 */
export function sectionDescription(
  body: string | undefined,
  id: string,
): string {
  const title = sectionTitle(body, id);
  const subs: string[] = [];
  for (const rawLine of (body ?? '').split('\n')) {
    const m = rawLine.match(/^##\s+\d+(?:\.\d+)*\.?\s+(.+)$/);
    if (m) {
      const t = stripMarkdown(m[1]).replace(/[.\s]+$/, '');
      if (t) subs.push(t);
    }
  }

  const lead = `${title} — правила байк-поло (EHBA) на русском`;
  if (!subs.length) return `${lead}.`;

  let text = `${lead}: `;
  const parts: string[] = [];
  for (const s of subs) {
    const lower = s.charAt(0).toLowerCase() + s.slice(1);
    const next = parts.length
      ? `${text}${parts.join(', ')}, ${lower}.`
      : `${text}${lower}.`;
    if (next.length > 160 && parts.length) break;
    parts.push(lower);
  }
  return `${text}${parts.join(', ')}.`;
}

/** Все разделы правил по порядку (без справочника). */
export async function getRuleSections(): Promise<RuleEntry[]> {
  const all = await getCollection('rules');
  return all
    .filter((e) => !isReference(e.id) && !isMeta(e.id))
    .sort((a, b) => sectionOrder(a.id) - sectionOrder(b.id));
}

/** Справочник (glossary.md), если он есть. */
export async function getReference(): Promise<RuleEntry | undefined> {
  const all = await getCollection('rules');
  return all.find((e) => isReference(e.id));
}

/** Файл с метаданными перевода (translation-meta.md), если он есть. */
async function getMeta(): Promise<RuleEntry | undefined> {
  const all = await getCollection('rules');
  return all.find((e) => isMeta(e.id));
}

export interface ReferenceMetaRow {
  label: string;
  value: string;
}

/**
 * Метаданные перевода из таблицы translation-meta.md (Источник, Версия и т.п.).
 * Файл — единый источник правды: значения парсятся из его таблицы и
 * показываются в сайдбаре правил.
 */
export async function getReferenceMeta(): Promise<ReferenceMetaRow[]> {
  const meta = await getMeta();
  const body = meta?.body;
  if (!body) return [];

  const rows: ReferenceMetaRow[] = [];
  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim();
    // Таблица заканчивается на первом подзаголовке, если он вдруг появится.
    if (line.startsWith('##')) break;
    if (!line.startsWith('|')) continue;

    const cells = line
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());
    if (cells.length < 2) continue;

    const [label, value] = cells;
    // Пропускаем пустую строку-заголовок и строку-разделитель таблицы.
    if (!label && !value) continue;
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;

    rows.push({ label, value });
  }
  return rows;
}

export interface Versions {
  /** Полная дата оригинала: «2023-07-12» */
  original: string;
  /** Компактный формат для имён файлов: «230712» */
  originalCompact: string;
  /** Версия перевода: «1.0.1» */
  translation: string;
  /** Имя PDF-файла: «EHBA-rulest-230712-ru-1.0.1.pdf» */
  pdfFilename: string;
}

export async function getVersions(): Promise<Versions> {
  const rows = await getReferenceMeta();
  const rawOriginal =
    rows.find((r) => /версия оригинала/i.test(r.label))?.value ?? '';
  const rawTranslation =
    rows.find((r) => /версия перевода/i.test(r.label))?.value ?? '';

  const original = parseMetaValue(rawOriginal).text.trim();
  const translation = parseMetaValue(rawTranslation).text.trim();
  // «2023-07-12» → «230712» (YYMMDD)
  const originalCompact = original.replace(/-/g, '').slice(2);
  const pdfFilename = `EHBA-rulest-${originalCompact}-ru-${translation}.pdf`;

  return { original, originalCompact, translation, pdfFilename };
}

export interface GlossaryTerm {
  term: string;
  def: string;
}

// Якорь пункта (`anchorForRuleNum`) формируется общим с rehype-плагином
// модулем lib/rule-anchor.mjs — чтобы id в HTML и ссылки из поиска не разошлись.
export { anchorForRuleNum };

export interface SearchEntry {
  /** id раздела (или 'glossary'); пусто — общий путь. */
  s: string;
  /** короткое название раздела. */
  st: string;
  /** номер пункта (может быть пустым). */
  n: string;
  /** очищенный от разметки текст. */
  t: string;
  /** якорь внутри страницы (id пункта) или ''. */
  a: string;
}

/** Убирает базовую markdown-разметку из строки. */
function stripMarkdown(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Индекс для глобального поиска: все нумерованные пункты всех разделов
 * плюс термины глоссария. Каждый пункт ссылается на свой якорь `rule-…`.
 */
export async function getSearchIndex(): Promise<SearchEntry[]> {
  const sections = await getRuleSections();
  const entries: SearchEntry[] = [];

  for (const section of sections) {
    const st = sectionTitle(section.body, section.id);
    let lastAnchor = '';

    for (const rawLine of (section.body ?? '').split('\n')) {
      const line = rawLine.trim();

      const headingMatch = line.match(/^#{2,4}\s+(\d+(?:\.\d+)*)\.?\s*(.*)$/);
      if (headingMatch) {
        const num = normalizeRuleNum(headingMatch[1]);
        lastAnchor = anchorForRuleNum(num);

        const t = stripMarkdown(headingMatch[2]);
        if (t) entries.push({ s: section.id, st, n: num, t, a: lastAnchor });
        continue;
      }

      if (!/^[-*]\s+/.test(line)) continue;

      let item = line.replace(/^[-*]\s+/, '');
      let num = '';
      const numMatch = item.match(/^\*\*\s*([\d.]+?)\s*\*\*/);
      if (numMatch) {
        num = normalizeRuleNum(numMatch[1]);
        lastAnchor = anchorForRuleNum(num);
        item = item.slice(numMatch[0].length);
      }

      const t = stripMarkdown(item);
      if (!t) continue;
      entries.push({ s: section.id, st, n: num, t, a: lastAnchor });
    }
  }

  // Термины глоссария — тоже часть поиска.
  const terms = await getGlossaryTerms();
  for (const { term, def } of terms) {
    entries.push({
      s: 'glossary',
      st: 'Глоссарий',
      n: '',
      t: `${term} — ${def}`,
      a: '',
    });
  }

  return entries;
}

/**
 * Термины глоссария для всплывающих подсказок в тексте правил.
 * Берём только таблицы «термин → определение» (заголовок `Термин | Значение`),
 * пропуская таблицу англо-русских соответствий нарушений.
 */
export async function getGlossaryTerms(): Promise<GlossaryTerm[]> {
  const reference = await getReference();
  const body = reference?.body;
  if (!body) return [];

  const terms: GlossaryTerm[] = [];
  const seen = new Set<string>();
  let capturing = false;

  const cellsOf = (line: string): string[] =>
    line
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());

  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim();

    if (!line.startsWith('|')) {
      // Любая нетабличная строка прерывает текущую таблицу.
      capturing = false;
      continue;
    }

    const cells = cellsOf(line);
    if (cells.length < 2) continue;
    // Строка-разделитель таблицы (| --- | --- |).
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;

    // Заголовок: включаем захват только для таблиц «Термин | Значение».
    if (/^термин$/i.test(cells[0])) {
      capturing = true;
      continue;
    }
    // Прочие заголовки таблиц (например, англо-русский словарь) — пропускаем.
    if (/^(english|русское)/i.test(cells[0])) {
      capturing = false;
      continue;
    }

    if (!capturing) continue;

    const [term, def] = cells;
    if (!term || !def) continue;
    const key = term.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    terms.push({ term, def });
  }

  return terms;
}

/**
 * Разбирает значение ячейки метаданных в текст и (необязательную) ссылку.
 * Поддерживает markdown-ссылку `[текст](url)` и голый URL.
 */
export function parseMetaValue(value: string): { text: string; href?: string } {
  const md = value.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
  if (md) return { text: md[1], href: md[2] };
  if (/^https?:\/\//.test(value)) {
    return { text: value.replace(/^https?:\/\//, ''), href: value };
  }
  return { text: value };
}

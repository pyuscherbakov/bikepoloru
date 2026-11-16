// Общая логика портала: рубрики новостей, итоги турнира и контакт сообщества.
// Нужна и спискам, и главной, и странице турнира — поэтому живёт отдельно.

/** Рубрика новостей, привязанных к турниру. */
export const RESULTS_RUBRIC = 'Итоги';

/**
 * Рубрика новости для плашки и фильтра.
 *
 * Если новость привязана к турниру полем `event`, это итоги — рубрику не
 * нужно выставлять руками, и забытый `tag` её не испортит.
 */
export function newsRubric(data) {
  return data.event ? RESULTS_RUBRIC : data.tag;
}

/**
 * Кнопки фильтра по рубрикам: уникальные непустые, по алфавиту.
 *
 * Фильтр из одной рубрики ничего не отбирает, поэтому при меньше чем двух
 * рубриках возвращаем пустой список — и фильтр не рисуется.
 */
export function filterRubrics(rubrics) {
  const unique = [...new Set(rubrics.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'ru'),
  );
  return unique.length < 2 ? [] : unique;
}

/**
 * Самая свежая новость с итогами турнира `eventId` или `undefined`.
 *
 * `data.event` — ссылка `reference('events')` из Astro: `{ collection, id }`.
 */
export function latestResults(news, eventId) {
  let latest;
  for (const entry of news) {
    if (entry.data.event?.id !== eventId) continue;
    if (!latest || entry.data.date > latest.data.date) latest = entry;
  }
  return latest;
}

/**
 * Адрес для ссылки на контакт сообщества.
 *
 * Ссылкой делаем только полный http(s)-адрес: из «@ник», «t.me/x» или почты
 * без схемы получилась бы относительная ссылка на несуществующую страницу.
 */
export function contactHref(contact) {
  return /^https?:\/\//i.test(contact) ? contact : undefined;
}

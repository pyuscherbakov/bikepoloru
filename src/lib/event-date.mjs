// Работа с датами мероприятий.
//
// В frontmatter дата пишется как `2026-10-15` или `2026-10-15 18:30`. YAML без
// указания зоны трактует такую метку как UTC, поэтому и мы везде читаем и
// печатаем её в UTC: что автор написал, то читатель и видит. Считать её
// «настоящим» UTC-моментом нельзя — это локальное время площадки.

const TIMEZONE = 'Europe/Moscow';

const dateOnlyFormat = new Intl.DateTimeFormat('ru-RU', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const dateTimeFormat = new Intl.DateTimeFormat('ru-RU', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

/** Указано ли в frontmatter время начала, а не только день. */
export function hasTimeOfDay(date) {
  return date.getUTCHours() !== 0 || date.getUTCMinutes() !== 0;
}

/** Дата события как `YYYY-MM-DD` — для сравнений и атрибута `data-date`. */
export function eventDay(date) {
  return date.toISOString().slice(0, 10);
}

/**
 * Значение для `datetime` и schema.org `startDate`. Со временем отдаём
 * `YYYY-MM-DDTHH:mm` без зоны: по schema.org это местное время события,
 * а суффикс `Z` соврал бы про часовой пояс.
 */
export function eventDateAttr(date) {
  return hasTimeOfDay(date)
    ? date.toISOString().slice(0, 16)
    : date.toISOString().slice(0, 10);
}

/** Человекочитаемая дата: со временем начала, если оно задано. */
export function formatEventDate(date) {
  return hasTimeOfDay(date)
    ? dateTimeFormat.format(date)
    : dateOnlyFormat.format(date);
}

/**
 * Сегодняшний день по Москве как `YYYY-MM-DD`. Именно по Москве, а не по UTC
 * или по зоне сборочной машины: иначе ночная сборка отнесёт вчерашнее событие
 * к предстоящим. Формат `en-CA` даёт ISO-подобный `YYYY-MM-DD`, который
 * сравнивается лексикографически так же, как хронологически.
 */
export function todayInMoscow(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

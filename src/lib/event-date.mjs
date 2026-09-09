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

// Части даты для диапазона многодневного турнира: у «19–20 сентября 2026 г.»
// первая дата печатается без месяца и года, у «28 сентября – 2 октября» — без
// года. Что именно опустить, решает formatEventRange().
const dayFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  timeZone: 'UTC',
});

const dayMonthFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

/**
 * Дата из frontmatter. Написанную руками метку YAML отдаёт уже готовым `Date`,
 * а Pages CMS пишет её строкой в кавычках — и такую строку `new Date()` прочёл
 * бы как местное время сборочной машины. В Москве вечернее событие уехало бы
 * на предыдущий день, а в UTC-контейнере осталось бы на месте: разное
 * поведение прода и ноутбука. Поэтому строку разбираем сами и всегда как UTC.
 *
 * Возвращает `null`, если разобрать не вышло, — валидацию делает схема
 * коллекции, чтобы сообщение об ошибке было одно и понятное.
 */
const FRONTMATTER_DATE =
  /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2})(?::(\d{2}))?)?$/;

export function parseEventDate(value) {
  if (value instanceof Date) return value;
  if (typeof value !== 'string') return null;

  const match = FRONTMATTER_DATE.exec(value.trim());
  if (!match) return null;

  const [, day, time = '00:00', seconds = '00'] = match;
  const stamp = `${day}T${time}:${seconds}`;
  const date = new Date(`${stamp}Z`);
  if (Number.isNaN(date.valueOf())) return null;

  // `2026-02-30` проходит и регулярку, и `new Date` — но молча превращается в
  // 2 марта. Сверяем результат с тем, что написал автор, и такую дату не берём.
  return date.toISOString().slice(0, 19) === stamp ? date : null;
}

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
 * Последний день события: у многодневного турнира — `endDate`, у обычного —
 * сам `date`. По нему считается, что турнир ещё идёт: двухдневный не должен
 * уезжать в архив утром второго дня.
 */
export function eventEndDay(date, endDate) {
  const end = endDate && endDate.valueOf() > date.valueOf() ? endDate : date;
  return eventDay(end);
}

/**
 * Даты турнира одной строкой. Для одного дня — обычная подпись со временем,
 * если оно задано. Для диапазона повторяющиеся месяц и год печатаются один
 * раз: «19–20 сентября 2026 г.», «28 сентября – 2 октября 2026 г.».
 */
export function formatEventRange(date, endDate) {
  if (!endDate || endDate.valueOf() <= date.valueOf()) {
    return formatEventDate(date);
  }
  const sameYear = date.getUTCFullYear() === endDate.getUTCFullYear();
  const sameMonth = sameYear && date.getUTCMonth() === endDate.getUTCMonth();
  const tail = dateOnlyFormat.format(endDate);
  if (sameMonth) return `${dayFormat.format(date)}–${tail}`;
  if (sameYear) return `${dayMonthFormat.format(date)} – ${tail}`;
  return `${dateOnlyFormat.format(date)} – ${tail}`;
}

/**
 * Состояние турнира для плашки в карточке. Считается из дат, а не из ручного
 * поля: статус, выставленный редактором, протух бы молча — а сайт статический
 * и пересобирается редко.
 *
 * `open` («Регистрация») ставим, только когда дедлайн заявок известен и ещё не
 * прошёл. Без дедлайна сказать про приём заявок нечего, поэтому «Скоро».
 */
export function eventStatus({ endDay, deadlineDay }, today) {
  if (endDay < today) return 'done';
  if (deadlineDay && deadlineDay >= today) return 'open';
  return 'soon';
}

/**
 * Подписи плашек. Лежат рядом с `eventStatus`, потому что нужны в двух местах
 * сразу: на сборке — в карточке, и в браузере — скрипту, который пересчитывает
 * статус на протухшей статике. Разъехавшись, они дали бы разный текст до и
 * после гидратации.
 */
export const EVENT_STATUS_LABEL = {
  open: 'Регистрация',
  soon: 'Скоро',
  done: 'Завершён',
};

/** Короткий месяц для плашки даты на афише: «сен», «ноя». */
const shortMonthFormat = new Intl.DateTimeFormat('ru-RU', {
  month: 'short',
  timeZone: 'UTC',
});

export function eventShortMonth(date) {
  // Intl отдаёт «сент.» — точка в плашке из трёх строк лишняя.
  return shortMonthFormat.format(date).replace(/\.$/, '');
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

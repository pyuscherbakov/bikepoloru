// Проверка дат мероприятий: node src/lib/event-date.test.mjs
import assert from 'node:assert/strict';

import {
  eventDateAttr,
  eventDay,
  eventEndDay,
  eventStatus,
  formatEventDate,
  formatEventRange,
  hasTimeOfDay,
  parseEventDate,
  todayInMoscow,
} from './event-date.mjs';

// Дата без времени — день целиком, часа в выводе нет.
const day = new Date('2026-10-15T00:00:00.000Z');
assert.equal(hasTimeOfDay(day), false);
assert.equal(eventDay(day), '2026-10-15');
assert.equal(eventDateAttr(day), '2026-10-15');
assert.equal(formatEventDate(day), '15 октября 2026 г.');

// Со временем начала оно доходит и до атрибута, и до подписи — но без `Z`,
// иначе schema.org прочитает местное время площадки как UTC.
const withTime = new Date('2026-10-15T18:30:00.000Z');
assert.equal(hasTimeOfDay(withTime), true);
assert.equal(eventDay(withTime), '2026-10-15');
assert.equal(eventDateAttr(withTime), '2026-10-15T18:30');
assert.match(formatEventDate(withTime), /15 октября 2026 г.*18:30/);

// Ночная сборка в Москве не должна утаскивать границу на вчерашний UTC-день.
assert.equal(todayInMoscow(new Date('2026-09-08T22:30:00.000Z')), '2026-09-09');
assert.equal(todayInMoscow(new Date('2026-09-08T12:00:00.000Z')), '2026-09-08');

// Разбор даты из frontmatter. YAML-дату пропускаем как есть; строку — читаем
// как UTC, а не как местное время машины, иначе сборка на ноутбуке и в
// контейнере дала бы разный день.
const yamlDate = new Date('2026-10-15T00:00:00.000Z');
assert.equal(parseEventDate(yamlDate), yamlDate);
assert.equal(
  parseEventDate('2026-10-15').toISOString(),
  '2026-10-15T00:00:00.000Z',
);
assert.equal(
  parseEventDate(' 2026-10-15 ').toISOString(),
  '2026-10-15T00:00:00.000Z',
);
assert.equal(
  parseEventDate('2026-10-15 18:30').toISOString(),
  '2026-10-15T18:30:00.000Z',
);
assert.equal(
  parseEventDate('2026-10-15 18:30:00').toISOString(),
  '2026-10-15T18:30:00.000Z',
);
assert.equal(
  parseEventDate('2026-10-15T18:30').toISOString(),
  '2026-10-15T18:30:00.000Z',
);

// Мусор и несуществующие даты отдаём как `null` — ругается схема коллекции.
assert.equal(parseEventDate('через неделю'), null);
assert.equal(parseEventDate('15.10.2026'), null);
assert.equal(parseEventDate('2026-02-30'), null);
assert.equal(parseEventDate(undefined), null);
assert.equal(parseEventDate(20261015), null);

// Многодневный турнир заканчивается по `endDate`; без него — в день начала.
// Дату конца раньше начала игнорируем: опечатка не должна отправлять турнир
// в архив в день публикации.
const start = new Date('2026-09-19T00:00:00.000Z');
const finish = new Date('2026-09-20T00:00:00.000Z');
assert.equal(eventEndDay(start, finish), '2026-09-20');
assert.equal(eventEndDay(start, undefined), '2026-09-19');
assert.equal(
  eventEndDay(start, new Date('2026-09-18T00:00:00.000Z')),
  '2026-09-19',
);

// Диапазон печатается без повторов: месяц и год — один раз.
assert.equal(formatEventRange(start, finish), '19–20 сентября 2026 г.');
assert.equal(
  formatEventRange(start, new Date('2026-10-02T00:00:00.000Z')),
  '19 сентября – 2 октября 2026 г.',
);
assert.equal(
  formatEventRange(start, new Date('2027-01-02T00:00:00.000Z')),
  '19 сентября 2026 г. – 2 января 2027 г.',
);
// Один день — обычная подпись, время начала сохраняется.
assert.equal(formatEventRange(day, undefined), '15 октября 2026 г.');
assert.match(formatEventRange(withTime, undefined), /18:30/);

// Статус считается из дат. «Регистрация» — только пока дедлайн не прошёл;
// без дедлайна сказать про заявки нечего, поэтому «Скоро».
const today = '2026-09-10';
assert.equal(eventStatus({ endDay: '2026-09-09' }, today), 'done');
assert.equal(eventStatus({ endDay: '2026-09-10' }, today), 'soon');
assert.equal(
  eventStatus({ endDay: '2026-09-20', deadlineDay: '2026-09-15' }, today),
  'open',
);
assert.equal(
  eventStatus({ endDay: '2026-09-20', deadlineDay: '2026-09-05' }, today),
  'soon',
);

console.log('event-date: ok');

// Проверка дат мероприятий: node src/lib/event-date.test.mjs
import assert from 'node:assert/strict';

import {
  eventDateAttr,
  eventDay,
  formatEventDate,
  hasTimeOfDay,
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

console.log('event-date: ok');

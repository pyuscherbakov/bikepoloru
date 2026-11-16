// Проверка рубрик, итогов и контакта: node src/lib/portal.test.mjs
import assert from 'node:assert/strict';

import {
  RESULTS_RUBRIC,
  contactHref,
  filterRubrics,
  latestResults,
  newsRubric,
} from './portal.mjs';

assert.equal(RESULTS_RUBRIC, 'Итоги');

// Новость с привязкой к турниру — всегда «Итоги», рубрика из tag не важна.
assert.equal(newsRubric({ tag: 'Правила' }), 'Правила');
assert.equal(newsRubric({ tag: 'Правила', event: { id: 'x' } }), 'Итоги');
assert.equal(newsRubric({}), undefined);

// Фильтр из одной кнопки бессмыслен — тогда его нет вовсе.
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
// Порядок во входном списке не важен: свежие первыми — победитель тот же.
assert.equal(latestResults([...news].reverse(), 'dv')?.id, 'b');

// Ссылкой делаем только полный http(s)-адрес, остальное — просто текст.
assert.equal(
  contactHref('https://t.me/saintbikepolo'),
  'https://t.me/saintbikepolo',
);
// Схему в адресе регистр не меняет.
assert.equal(contactHref('HTTPS://t.me/x'), 'HTTPS://t.me/x');
assert.equal(contactHref('@Eksso'), undefined);
assert.equal(contactHref('t.me/x'), undefined);
assert.equal(contactHref('mail@example.com'), undefined);

console.log('portal: ok');

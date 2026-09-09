// Проверка склонений: node src/lib/plural.test.mjs
import assert from 'node:assert/strict';

import { plural } from './plural.mjs';

const turnir = (n) => plural(n, 'турнир', 'турнира', 'турниров');

assert.equal(turnir(1), 'турнир');
assert.equal(turnir(2), 'турнира');
assert.equal(turnir(4), 'турнира');
assert.equal(turnir(5), 'турниров');
assert.equal(turnir(0), 'турниров');

// 11–14 идут по форме «много», хотя кончаются на 1–4.
assert.equal(turnir(11), 'турниров');
assert.equal(turnir(12), 'турниров');
assert.equal(turnir(14), 'турниров');

// А вот 21 и 22 — снова по последней цифре.
assert.equal(turnir(21), 'турнир');
assert.equal(turnir(22), 'турнира');
assert.equal(turnir(25), 'турниров');
assert.equal(turnir(101), 'турнир');
assert.equal(turnir(111), 'турниров');

console.log('plural: ok');

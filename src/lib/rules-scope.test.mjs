// Проверка гейта плагинов правил: node src/lib/rules-scope.test.mjs
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { isRulesFile, onlyForRules } from './rules-scope.mjs';

const inRules = fileURLToPath(
  new URL('../../rules/section-1.md', import.meta.url),
);
const inEvents = fileURLToPath(
  new URL('../../events/first-event.md', import.meta.url),
);
const nested = fileURLToPath(
  new URL('../../rules/images/diagram.png', import.meta.url),
);
// Каталог с таким же именем, но вне проекта — гейт не должен на него купиться.
const lookalike = '/somewhere/else/rules/section-1.md';

assert.equal(isRulesFile({ path: inRules }), true);
assert.equal(isRulesFile({ path: nested }), true);
assert.equal(isRulesFile({ path: inEvents }), false);
assert.equal(isRulesFile({ path: lookalike }), false);

// Путь может лежать в history вместо path; без пути гейт закрыт.
assert.equal(isRulesFile({ history: [inRules] }), true);
assert.equal(isRulesFile({}), false);
assert.equal(isRulesFile(undefined), false);

// Обёртка вызывает плагин только для правил и пробрасывает опции и аргументы.
const seen = [];
const plugin = onlyForRules((mark) => (_tree, file) => {
  seen.push(`${mark}:${file.path}`);
  return 'обработано';
});
const run = plugin('X');

assert.equal(run({}, { path: inRules }), 'обработано');
assert.equal(run({}, { path: inEvents }), undefined);
assert.deepEqual(seen, [`X:${inRules}`]);

console.log('rules-scope: ok');

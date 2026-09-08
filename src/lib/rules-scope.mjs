import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Плагины разметки (перелинковка, id пунктов, разбор клауз) задаются в
// astro.config.mjs глобально и потому применяются ко ВСЕМУ markdown — включая
// анонсы мероприятий. Для них эти преобразования не просто бесполезны, а
// вредны: ссылка `foo.md` уехала бы на `/rules/foo`, а пункт списка вида
// `**2.1.** текст` получил бы `id="rule-2-1"`. Поэтому каждый такой плагин
// оборачиваем в `onlyForRules` и пропускаем файлы вне `rules/`.

const RULES_DIR = fileURLToPath(new URL('../../rules/', import.meta.url));

/** Лежит ли обрабатываемый файл внутри каталога `rules/`. */
export function isRulesFile(file) {
  // vfile хранит путь в `path`; у части версий он доступен только в history.
  const filePath = file?.path ?? file?.history?.at(-1);
  if (typeof filePath !== 'string' || filePath === '') return false;

  // Сравниваем по нормализованному относительному пути, а не по вхождению
  // подстроки: каталог проекта сам может лежать внутри какого-нибудь `rules`.
  const rel = path.relative(RULES_DIR, filePath);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

/** Оборачивает unified-плагин так, чтобы он работал только на файлах правил. */
export function onlyForRules(plugin) {
  return (...options) => {
    const transformer = plugin(...options);
    return (tree, file, ...rest) =>
      isRulesFile(file) ? transformer(tree, file, ...rest) : undefined;
  };
}

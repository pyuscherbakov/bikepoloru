/**
 * Единый источник правды для якорей пунктов правил. Используется и
 * rehype-плагином (проставляет HTML-`id` пунктам, lib/rehype-rule-ids.mjs),
 * и сборкой поискового индекса (lib/rules.ts). Держать алгоритм в одном
 * месте обязательно: иначе якоря в HTML и ссылки из поиска молча разойдутся.
 *
 * Модуль намеренно без зависимостей (функции чистые), поэтому импортируется
 * как из контекста astro.config (.mjs), так и из astro:content (.ts).
 */

/** id-якорь пункта правила по его номеру: `2.1.2.2` -> `rule-2-1-2-2`. */
export function anchorForRuleNum(num) {
  return 'rule-' + normalizeRuleNum(num).replace(/\./g, '-');
}

/** Срезает завершающие точки номера: `2.1.` -> `2.1`. */
export function normalizeRuleNum(num) {
  return num.trim().replace(/\.+$/, '');
}

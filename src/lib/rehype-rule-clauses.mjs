import { visit } from 'unist-util-visit';

/**
 * Пункты правил часто оформлены как заголовки (`### 7.3.1. Назначается…`),
 * из-за чего всё предложение целиком становится жирным и хуже читается.
 *
 * Этот плагин для заголовков `h3`/`h4`, начинающихся с номера пункта:
 *   1. оборачивает ведущий номер в `<span class="rule-no">…</span>`,
 *      чтобы CSS мог выделить только его (акцентный моноширинный),
 *   2. вешает на сам заголовок класс `rule-clause`, чтобы CSS сделал
 *      текст обычным по весу.
 *
 * Заголовки без номера (например, «Прочее») не трогаются и остаются
 * обычными заголовками. `textContent` не меняется, поэтому стабильные `id`
 * из rehype-rule-ids и правое оглавление продолжают работать как есть.
 */
const NUM_RE = /^(\d+(?:\.\d+)*\.)(\s*)([\s\S]*)$/;

export function rehypeRuleClauses() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'h3' && node.tagName !== 'h4') return;

      const first = node.children[0];
      if (!first || first.type !== 'text') return;

      const m = first.value.match(NUM_RE);
      if (!m) return;

      const numSpan = {
        type: 'element',
        tagName: 'span',
        properties: { className: ['rule-no'] },
        children: [{ type: 'text', value: m[1] }],
      };
      const rest = m[2] + m[3];
      node.children.splice(
        0,
        1,
        numSpan,
        ...(rest ? [{ type: 'text', value: rest }] : []),
      );

      node.properties = node.properties || {};
      const cls = node.properties.className;
      const arr = Array.isArray(cls) ? cls : cls ? [cls] : [];
      arr.push('rule-clause');
      node.properties.className = arr;
    });
  };
}

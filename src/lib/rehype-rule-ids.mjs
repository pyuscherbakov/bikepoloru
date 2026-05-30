import { visit } from 'unist-util-visit';

import { anchorForRuleNum, normalizeRuleNum } from './rule-anchor.mjs';

/**
 * Проставляет каждому пункту правила стабильный `id`, чтобы на него можно
 * было ссылаться напрямую (например, из глобального поиска):
 *   `- **2.1.2.2.** текст`  ->  <li id="rule-2-1-2-2">…
 *   `### 2.1.2. текст`      ->  <h3 id="rule-2-1-2">…
 *
 * Номер берётся из ведущего `<strong>` внутри элемента списка или из начала
 * текста заголовка h2/h3/h4. Алгоритм формирования якоря — общий с поисковым
 * индексом (lib/rule-anchor.mjs).
 */
export function rehypeRuleIds() {
  return (tree, file) => {
    // Set уже проставленных id в пределах одной страницы: рехайп-трансформер
    // вызывается на каждый файл отдельно, поэтому коллизия внутри Set означает
    // дублирующийся номер пункта именно в этом документе.
    const seen = new Set();

    visit(tree, 'element', (node) => {
      const num = ruleNumForNode(node);
      if (!num) return;

      const id = anchorForRuleNum(num);
      if (seen.has(id)) {
        const where = file && file.path ? ` (${file.path})` : '';
        console.warn(
          `[rehype-rule-ids] Дублирующийся id "${id}" для пункта ${num}${where}: ` +
            'якорь и scroll-spy будут работать некорректно. Проверьте номера пунктов в Markdown.',
        );
      } else {
        seen.add(id);
      }

      node.properties = node.properties || {};
      node.properties.id = id;
    });
  };
}

function ruleNumForNode(node) {
  if (node.tagName === 'li') {
    const strong = node.children.find(
      (c) => c.type === 'element' && c.tagName === 'strong',
    );
    if (!strong) return '';

    const m = toText(strong)
      .trim()
      .match(/^(\d+(?:\.\d+)*)\.?$/);
    return m ? normalizeRuleNum(m[1]) : '';
  }

  if (node.tagName === 'h2' || node.tagName === 'h3' || node.tagName === 'h4') {
    const m = toText(node)
      .trim()
      .match(/^(\d+(?:\.\d+)*)\.?(?:\s|$)/);
    return m ? normalizeRuleNum(m[1]) : '';
  }

  return '';
}

function toText(node) {
  if (node.type === 'text') return node.value;
  if (node.children) return node.children.map(toText).join('');
  return '';
}

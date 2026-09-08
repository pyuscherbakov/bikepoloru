import { visit } from 'unist-util-visit';

/**
 * Переписывает относительные ссылки внутри markdown-файлов правил так,
 * чтобы они работали как маршруты сайта:
 *   - `section-2-....md`           -> `/rules/section-2-...`
 *   - `section-2-....md#anchor`    -> `/rules/section-2-...#anchor`
 *   - `glossary.md`                -> `/rules/glossary`
 *   - `images/diagram-1.png`       -> `/images/diagram-1.png`
 *
 * Источник правды по контенту — файлы в каталоге `rules/`, их не нужно
 * редактировать вручную под веб.
 */
export function remarkRewriteRulesLinks() {
  return (tree) => {
    visit(tree, 'link', (node) => {
      node.url = rewriteUrl(node.url);
    });
    visit(tree, 'image', (node) => {
      node.url = rewriteImage(node.url);
    });
  };
}

function rewriteUrl(url) {
  if (!url || /^(https?:|mailto:|#|\/)/.test(url)) return url;

  const [path, hash] = url.split('#');

  if (/^glossary\.md$/i.test(path)) {
    return '/rules/glossary/' + (hash ? `#${hash}` : '');
  }

  const mdMatch = path.match(/^(.*)\.md$/);
  if (mdMatch) {
    return `/rules/${mdMatch[1]}/` + (hash ? `#${hash}` : '');
  }

  if (path.startsWith('images/')) {
    return `/${path}` + (hash ? `#${hash}` : '');
  }

  return url;
}

function rewriteImage(url) {
  if (!url) return url;
  if (url.startsWith('images/')) return `/${url}`;
  return url;
}

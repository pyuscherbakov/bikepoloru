// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { remarkRewriteRulesLinks } from './src/lib/remark-rewrite-links.mjs';
import { rehypeRuleIds } from './src/lib/rehype-rule-ids.mjs';
import { rehypeRuleClauses } from './src/lib/rehype-rule-clauses.mjs';
import { copyRuleImages } from './src/lib/copy-rule-images.mjs';
import { onlyForRules } from './src/lib/rules-scope.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://bike-polo.ru',
  // Хостинг за фронтом RelaxDev отвечает на путь без слеша редиректом, в
  // котором торчит внутренний порт (`http://bike-polo.ru:8080/events/`) —
  // снаружи он недоступен. Поэтому все внутренние ссылки пишем со слешем, а
  // `always` заставляет dev-сервер ругаться на забытый, не дожидаясь прода.
  trailingSlash: 'always',
  integrations: [
    copyRuleImages(),
    sitemap({
      // Служебная страница-генератор печатной версии в индексацию не нужна.
      filter: (page) => !page.includes('/rules/pdf-source'),
      serialize(item) {
        item.lastmod = new Date().toISOString().split('T')[0];
        return item;
      },
    }),
  ],
  markdown: {
    // Плагины ниже применяются ко всему markdown, поэтому ограничиваем их
    // каталогом `rules/` — анонсы мероприятий они трогать не должны.
    remarkPlugins: [onlyForRules(remarkRewriteRulesLinks)],
    rehypePlugins: [
      onlyForRules(rehypeRuleIds),
      onlyForRules(rehypeRuleClauses),
    ],
  },
});

// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { remarkRewriteRulesLinks } from './src/lib/remark-rewrite-links.mjs';
import { rehypeRuleIds } from './src/lib/rehype-rule-ids.mjs';
import { rehypeRuleClauses } from './src/lib/rehype-rule-clauses.mjs';
import { copyRuleImages } from './src/lib/copy-rule-images.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://bike-polo.ru',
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
    remarkPlugins: [remarkRewriteRulesLinks],
    rehypePlugins: [rehypeRuleIds, rehypeRuleClauses],
  },
});

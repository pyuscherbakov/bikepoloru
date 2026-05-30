import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Источник правды для изображений правил — каталог `rules/images/`
// (рядом с markdown, чтобы относительные ссылки `images/...` работали и в
// исходниках). Сайту же картинки нужны в `public/images/`, откуда их
// раздаёт Astro по адресу `/images/...` (см. remark-rewrite-links.mjs).
//
// Эта интеграция зеркалит rules/images -> public/images при старте dev-сервера
// и сборки, чтобы копию не приходилось поддерживать вручную. Каталог
// public/images считается сгенерированным (он в .gitignore).
const SRC = 'rules/images/';
const DEST = 'public/images/';

function syncImages(root, logger) {
  const srcDir = fileURLToPath(new URL(SRC, root));
  const destDir = fileURLToPath(new URL(DEST, root));

  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });

  const wanted = new Set(
    fs
      .readdirSync(srcDir)
      .filter((name) => fs.statSync(path.join(srcDir, name)).isFile()),
  );

  // Удаляем устаревшие копии (картинку переименовали/убрали в источнике).
  for (const name of fs.readdirSync(destDir)) {
    const dest = path.join(destDir, name);
    if (!wanted.has(name) && fs.statSync(dest).isFile()) {
      fs.rmSync(dest);
    }
  }

  // Копируем только изменившиеся файлы (по размеру и времени правки).
  let copied = 0;
  for (const name of wanted) {
    const from = path.join(srcDir, name);
    const to = path.join(destDir, name);
    const src = fs.statSync(from);
    const cur = fs.existsSync(to) ? fs.statSync(to) : null;
    if (cur && cur.size === src.size && cur.mtimeMs >= src.mtimeMs) continue;
    fs.copyFileSync(from, to);
    copied++;
  }

  if (copied > 0) {
    logger.info(`синхронизировано изображений: ${copied} (${SRC} → ${DEST})`);
  }
}

export function copyRuleImages() {
  return {
    name: 'copy-rule-images',
    hooks: {
      // Запускается в начале и `astro dev`, и `astro build`.
      'astro:config:setup': ({ config, logger }) => {
        syncImages(config.root, logger);
      },
    },
  };
}

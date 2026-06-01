---
name: check
description: Локальный прогон проверок CI перед коммитом/пушем — формат, astro check, сборка.
disable-model-invocation: true
---

# /check — проверки перед коммитом

Повторяет пайплайн CI (`.github/workflows/ci.yml`). Выполнять по порядку:

1. **Формат.** `npm run format:check`.
   - Если падает — `npm run format`, затем снова `npm run format:check`.
2. **Типы и контент.** `npm run check` (`astro check`).
3. **Сборка.** `npm run build`.

Если какой-то шаг упал — остановиться, показать ошибку, не идти дальше.
В конце кратко отчитаться: что прошло, что чинилось.

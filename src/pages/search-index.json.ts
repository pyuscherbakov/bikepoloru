import type { APIRoute } from 'astro';
import { getSearchIndex } from '../lib/rules';

// Статический JSON-индекс для глобального поиска по правилам.
// Грузится на клиенте лениво при первом вводе в поле поиска.
//
// При статической сборке (output: static) заголовок Cache-Control здесь
// игнорируется: файл отдаётся хостингом по его собственным правилам.
// Кэширование настраивается на уровне хостинга.
export const GET: APIRoute = async () => {
  const index = await getSearchIndex();
  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};

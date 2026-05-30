import type { APIRoute } from 'astro';
import { getGlossaryTerms } from '../lib/rules';

// Термины глоссария для всплывающих подсказок в тексте правил.
// Грузятся на клиенте лениво, чтобы не инлайнить весь массив в каждую страницу.
export const GET: APIRoute = async () => {
  const terms = await getGlossaryTerms();
  return new Response(JSON.stringify(terms), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

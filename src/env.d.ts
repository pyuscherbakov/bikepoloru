/// <reference types="astro/client" />

// У pagedjs нет собственных типов; используем минимальное объявление,
// чтобы `astro check` не падал на импорте Previewer в pdf-source.astro.
declare module 'pagedjs' {
  export class Previewer {
    preview(
      content?: unknown,
      stylesheets?: unknown,
      renderTo?: Element | null,
    ): Promise<unknown>;
  }
}

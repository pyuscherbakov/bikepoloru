(() => {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const embedded = new URLSearchParams(location.search).get('embed') === '1';
  root.dataset.embedded = String(embedded);

  function preferredTheme() {
    try {
      const saved = localStorage.getItem('bp-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // The test can also run without access to site preferences.
    }
    return preference.matches ? 'dark' : 'light';
  }

  let toggle;
  function setTheme(theme) {
    root.dataset.theme = theme;
    toggle?.setAttribute(
      'aria-label',
      theme === 'dark'
        ? 'Переключить на светлую тему'
        : 'Переключить на тёмную тему',
    );
  }

  setTheme(preferredTheme());
  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('.theme-toggle');
    setTheme(root.dataset.theme);
    toggle?.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(next);
      try {
        localStorage.setItem('bp-theme', next);
      } catch {
        // The selected theme remains active in this tab.
      }
    });
    const active = document.querySelector('.nav .is-active');
    if (!embedded)
      active?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  preference.addEventListener('change', () => setTheme(preferredTheme()));
  window.addEventListener('storage', (event) => {
    if (event.key === 'bp-theme' || event.key === null)
      setTheme(preferredTheme());
  });
})();

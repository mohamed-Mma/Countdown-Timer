/* Light / dark switch. Follows the system until the user picks one. */
(() => {
  'use strict';
  const root = document.documentElement;
  const button = document.getElementById('theme-btn');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const stored = () => { try { return localStorage.getItem('theme'); } catch { return null; } };

  function apply(theme) {
    root.dataset.theme = theme;
    button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0d0d10' : '#d5d7dc';
  }

  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch {}
    apply(next);
  });
  system.addEventListener('change', () => { if (!stored()) apply(system.matches ? 'dark' : 'light'); });
  apply(root.dataset.theme);
})();

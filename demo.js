const theme = document.querySelector('.theme');
const root = document.documentElement;
if (theme) {
  theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
    try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
  };
}

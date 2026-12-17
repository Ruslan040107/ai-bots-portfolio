const menu = document.querySelector('nav');
const toggle = document.querySelector('.toggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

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
const language = document.querySelector('.lang');
language.addEventListener('click', () => {
  language.hash = location.hash;
});
const split = document.querySelector('.compare input');
if (split) split.oninput = () => split.parentElement.style.setProperty('--split', split.value + '%');
const form = document.querySelector('.brief form');
if (form) {
  const request = form.querySelector('textarea');
  request.oninput = () => request.setCustomValidity('');
  form.onsubmit = event => {
    event.preventDefault();
    const text = request.value.trim();
    const en = root.lang === 'en';
    if (!text) {
      request.setCustomValidity(en ? 'Please describe the project.' : 'Опишите задачу.');
      request.reportValidity();
      return;
    }
    const message = (en ? 'Hello Ruslan! ' : 'Привет, Руслан! ') + text;
    window.open('https://t.me/ruslaann?text=' + encodeURIComponent(message), '_blank', 'noopener');
  };
}

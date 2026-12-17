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

const rail = document.querySelector('.rail');
const works = [...rail.children];
document.querySelectorAll('.heading button').forEach((btn, i) => {
  btn.onclick = () => {
    const end = rail.scrollWidth - rail.clientWidth;
    const positions = works.map(work => Math.min(work.offsetLeft, end));
    const next = positions.find(x => x > rail.scrollLeft + 2);
    const prev = positions.reverse().find(x => x < rail.scrollLeft - 2);
    rail.scrollTo({left: i ? (next ?? 0) : (prev ?? end)});
  };
});

const modal = document.querySelector('dialog');
const media = modal.querySelector('.media');
let current = 0;
function show(index) {
  current = (works.length + index) % works.length;
  const item = works[current];
  const preview = item.querySelector('img');
  const asset = item.dataset.video ? document.createElement('video') : new Image();
  if (item.dataset.video) {
    asset.controls = asset.playsInline = asset.autoplay = true;
    asset.poster = preview.src;
  } else {
    asset.alt = preview.alt;
  }
  asset.src = item.dataset.video || preview.src;
  media.replaceChildren(asset);
  modal.querySelector('span').textContent = (current + 1) + ' / ' + works.length;
  if (!modal.open) modal.showModal();
}
works.forEach((item, index) => item.onclick = () => show(index));
modal.querySelector('.close').onclick = () => modal.close();
modal.onclose = () => media.replaceChildren();
modal.onclick = e => { if (e.target === modal) modal.close(); };
modal.querySelectorAll('.controls button').forEach((btn, i) => {
  btn.onclick = () => show(current + (i ? 1 : -1));
});
modal.onkeydown = e => {
  if (e.target.tagName === 'VIDEO') return;
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
};

const filters = document.querySelectorAll('.filters button');
filters.forEach((button, group) => {
  button.onclick = () => {
    filters.forEach(btn => btn.setAttribute('aria-pressed', btn === button));
    document.querySelectorAll('.project').forEach(item => {
      item.hidden = group !== 0 && Number(item.dataset.group) !== group;
    });
  };
});

var baseBtns = document.querySelectorAll('#base-options .opt-pill');
var addonBtns = document.querySelectorAll('#addon-options .opt-pill');

function updateCalc() {
  [...baseBtns, ...addonBtns].forEach(btn => btn.setAttribute('aria-pressed', btn.classList.contains('active')));
  var activeBase = document.querySelector('#base-options .opt-pill.active');
  var total = parseInt(activeBase.dataset.price, 10);
  var days = parseInt(activeBase.dataset.days, 10);
  var names = [activeBase.dataset.name];

  addonBtns.forEach(function (btn) {
    if (btn.classList.contains('active')) {
      total += parseInt(btn.dataset.price, 10);
      var d = parseInt(btn.dataset.days, 10);
      if (d < 0) days = 1;
      else days += d;
      names.push(btn.dataset.name);
    }
  });

  var formatted = total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  var dayWord = days === 1 ? 'день' : (days <= 4 ? 'дня' : 'дней');
  document.getElementById('est-price').textContent = 'от ' + formatted + ' ₽';
  document.getElementById('est-time').textContent = 'Примерно ' + days + ' ' + dayWord + ' · чек самозанятого';
  document.getElementById('est-summary').textContent = names.join(' + ') + '. Перед оплатой покажу тест на ваших данных.';

  var msg = encodeURIComponent('Привет! Интересует задача: ' + names.join(' + ') + ' (ориентир от ' + formatted + ' ₽).');
  document.getElementById('est-cta').href = 'https://t.me/ruslaann?text=' + msg;
}

baseBtns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    baseBtns.forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    updateCalc();
  });
});

addonBtns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    btn.classList.toggle('active');
    updateCalc();
  });
});

updateCalc();

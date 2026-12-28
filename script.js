const root = document.documentElement;
const menu = document.getElementById('menu');
const themeBtn = document.getElementById('theme');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---------- theme (saved, with a circle wipe where the browser supports it) ----------
try {
  const saved = localStorage.getItem('theme');
  if (saved) root.dataset.theme = saved;
} catch (e) {}

function setTheme(next) {
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
}

themeBtn.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  themeBtn.classList.remove('spin'); void themeBtn.offsetWidth; themeBtn.classList.add('spin');
  if (calm || !document.startViewTransition) return setTheme(next);
  const r = themeBtn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => setTheme(next)).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    );
  });
});

// ---------- mobile menu ----------
document.getElementById('burger').addEventListener('click', () => menu.classList.toggle('open'));
menu.addEventListener('click', e => { if (e.target.tagName === 'A') menu.classList.remove('open'); });

document.getElementById('year').textContent = new Date().getFullYear();

// ---------- added page pieces: background glow, scroll bar, back-to-top ----------
const aura = document.createElement('div');
aura.className = 'aura'; aura.setAttribute('aria-hidden', 'true');
aura.innerHTML = '<i></i><i></i><i></i>';
document.body.prepend(aura);

const bar = document.createElement('div');
bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
document.body.prepend(bar);

const toTop = document.createElement('button');
toTop.className = 'to-top'; toTop.setAttribute('aria-label', 'Back to top'); toTop.textContent = '↑';
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
document.body.append(toTop);

const nav = document.querySelector('.nav');
let ticking = false;
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? scrollY / max : 0;
  bar.style.transform = `scaleX(${p})`;
  nav.classList.toggle('scrolled', scrollY > 10);
  toTop.classList.toggle('show', scrollY > innerHeight * 0.8);
  ticking = false;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// ---------- hero: items rise in one after another, greeting types itself ----------
const heroText = document.querySelector('.hero-text');
if (heroText) {
  [...heroText.children].forEach((el, i) => el.style.setProperty('--i', i));
  heroText.classList.add('intro');
  const tag = heroText.querySelector('.tag');
  if (tag && !calm) {
    const full = tag.textContent;
    tag.setAttribute('aria-label', full);
    tag.textContent = '';
    const typed = document.createElement('span');
    const caret = document.createElement('span');
    caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true');
    tag.append(typed, caret);
    let n = 0;
    setTimeout(function type() {
      typed.textContent = full.slice(0, ++n);
      if (n < full.length) setTimeout(type, 75);
    }, 350);
  }
}

// ---------- sections fade in, then their cards follow one by one ----------
document.querySelectorAll('main section').forEach(sec => {
  sec.querySelectorAll('.card, .stats > div, .edu-item, .t-item').forEach((el, i) => {
    el.classList.add('st');
    el.style.setProperty('--i', Math.min(i, 8));
  });
});

const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- numbers count up the first time they come into view ----------
function countUp(el) {
  const original = el.textContent;
  const m = original.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m || calm) return;
  const [, pre, num, post] = m;
  const target = parseFloat(num.replace(/,/g, ''));
  const decimals = (num.split('.')[1] || '').length;
  const commas = num.includes(',');
  const start = performance.now(), dur = 1400;
  (function frame(now) {
    const t = Math.min((now - start) / dur, 1);
    const v = target * (1 - Math.pow(1 - t, 3));
    const shown = commas ? Math.round(v).toLocaleString('en-US') : v.toFixed(decimals);
    el.textContent = pre + shown + post;
    if (t < 1) requestAnimationFrame(frame); else el.textContent = original;
  })(start);
}
const counter = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.querySelectorAll('b').forEach(countUp); counter.unobserve(en.target); }
  });
}, { threshold: 0.4 });
document.querySelectorAll('.stats').forEach(s => counter.observe(s));

// ---------- cards: soft light follows the mouse; project cards tilt a little ----------
if (finePointer && !calm) {
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      if (card.classList.contains('project')) {
        const rx = ((y / r.height) - 0.5) * -4;
        const ry = ((x / r.width) - 0.5) * 4;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      }
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

// ---------- menu highlights the section you are reading ----------
const links = [...menu.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

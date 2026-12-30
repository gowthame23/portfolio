// Portfolio page effects. Everything here is decoration: if this file fails to load,
// the page still shows all content (the inline script in <head> removes the hidden state).
window.__pf = true;
const root = document.documentElement;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---------- hero entrance ----------
requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('loaded')));

// ---------- theme: saved choice, circle wipe where the browser supports it ----------
const themeBtn = document.getElementById('theme');
function setTheme(next) {
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
}
themeBtn.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  if (calm || !document.startViewTransition) return setTheme(next);
  const r = themeBtn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => setTheme(next)).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    );
  });
});

// ---------- mobile menu ----------
const menu = document.getElementById('menu');
const burger = document.getElementById('burger');
function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});
menu.addEventListener('click', e => { if (e.target.tagName === 'A') closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

document.getElementById('year').textContent = new Date().getFullYear();

// ---------- rotating words in the hero (typed and deleted) ----------
const rot = document.querySelector('.rotator');
if (rot && !calm) {
  const words = rot.dataset.words.split('|');
  let w = 0, n = words[0].length, deleting = false;
  rot.setAttribute('aria-label', words.join(', '));
  (function tick() {
    const word = words[w];
    if (!deleting && n === word.length) { deleting = true; return setTimeout(tick, 1800); }
    if (deleting && n === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 300); }
    n += deleting ? -1 : 1;
    rot.textContent = words[w].slice(0, n);
    setTimeout(tick, deleting ? 35 : 70);
  })();
}

// ---------- scroll: progress bar, nav background, back-to-top ----------
const bar = document.querySelector('.progress');
const nav = document.querySelector('.nav');
const toTop = document.querySelector('.to-top');
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
let ticking = false;
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  nav.classList.toggle('scrolled', scrollY > 12);
  toTop.classList.toggle('show', scrollY > innerHeight * 0.8);
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// ---------- reveal on scroll (cards in a group come in one after another) ----------
document.querySelectorAll('.stats, .edu, .cards').forEach(group => {
  [...group.children].forEach((el, i) => el.style.setProperty('--i', i));
});
document.querySelectorAll('.stats > div').forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--i', i); });
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- numbers count up the first time they are seen ----------
function countUp(el) {
  const original = el.textContent;
  const m = original.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m || calm) return;
  const [, pre, num, post] = m;
  const target = parseFloat(num.replace(/,/g, ''));
  const decimals = (num.split('.')[1] || '').length;
  const start = performance.now(), dur = 1500;
  (function frame(now) {
    const t = Math.min((now - start) / dur, 1);
    const v = target * (1 - Math.pow(1 - t, 3));
    el.textContent = pre + v.toFixed(decimals) + post;
    if (t < 1) requestAnimationFrame(frame); else el.textContent = original;
  })(start);
}
const counter = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.querySelectorAll('b').forEach(countUp); counter.unobserve(en.target); }
  });
}, { threshold: 0.4 });
document.querySelectorAll('.stats').forEach(s => counter.observe(s));

// ---------- menu highlights the section you are reading ----------
const links = [...menu.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

// ---------- mouse effects (desktop only) ----------
if (finePointer && !calm) {
  // soft light behind everything
  const spot = document.querySelector('.spot');
  addEventListener('pointermove', e => {
    spot.style.setProperty('--x', e.clientX + 'px');
    spot.style.setProperty('--y', e.clientY + 'px');
  }, { passive: true });

  // card border lights up where the mouse is
  document.querySelectorAll('.glow-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // project screenshots tilt toward the mouse
  document.querySelectorAll('.project').forEach(p => {
    const shot = p.querySelector('.shot');
    shot.addEventListener('pointermove', e => {
      if (!p.classList.contains('in')) return;
      const r = shot.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.transform = `perspective(1100px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
    });
    shot.addEventListener('pointerleave', () => { shot.style.transform = ''; });
  });

  // buttons lean toward the mouse a little
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transition = 'transform .5s cubic-bezier(.3,1.6,.5,1), border-color .25s, box-shadow .25s';
      btn.style.transform = '';
      setTimeout(() => { btn.style.transition = ''; }, 500);
    });
  });

  // hero photo and badges move slightly with the mouse (depth)
  const photo = document.querySelector('.hero-photo');
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    photo.style.translate = `${x * -14}px ${y * -14}px`;
  });
}

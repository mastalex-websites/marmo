const header = document.querySelector('.site-header');
const toggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelectorAll('.main-nav a');
const sections = document.querySelectorAll('main section[id], main .lh-pin[id]');

function setNav(open) {
  document.body.classList.toggle('nav-open', open);
  toggle.setAttribute('aria-expanded', open);
}

toggle.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
navLinks.forEach(link => link.addEventListener('click', () => setNav(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
    setNav(false);
    toggle.focus();
  }
});

function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 8);

  let current = '';
  sections.forEach(s => {
    if (s.getBoundingClientRect().top < window.innerHeight * 0.4) current = '#' + s.id;
  });
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = '#kontakt';
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === current));
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const filters = document.querySelectorAll('.filter');
const items = document.querySelectorAll('.work-item');

const more = document.getElementById('work-more');
const step = 12;
let shown = step;
let current = 'all';

function showWork() {
  let count = 0;
  items.forEach(item => {
    const match = current === 'all' || item.dataset.cat === current;
    if (match) count++;
    item.hidden = !match || count > shown;
  });
  more.parentElement.hidden = count <= shown;
}

filters.forEach(btn => {
  btn.addEventListener('click', () => {
    filters.forEach(f => f.setAttribute('aria-pressed', f === btn));
    current = btn.dataset.filter;
    shown = step;
    showWork();
  });
});

more.addEventListener('click', () => {
  const first = shown;
  shown += step;
  showWork();
  const next = [...items].filter(item => !item.hidden)[first];
  if (next) {
    next.setAttribute('tabindex', '-1');
    next.focus({ preventScroll: true });
  }
});

showWork();

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = document.querySelectorAll(
    '.about-media, .about-text, .services .container, .work-item, .stone, .values-grid article, .contact .container'
  );
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(el => {
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.classList.add('reveal');
      observer.observe(el);
    }
  });
}

const pin = document.querySelector('.lh-pin');

if (pin && document.documentElement.classList.contains('lh-on')) {
  const stage = pin.querySelector('.lh');
  const fitStage = () => stage.classList.toggle('lh-tall', stage.offsetWidth / stage.offsetHeight < 1.45);
  fitStage();
  window.addEventListener('resize', fitStage, { passive: true });

  const stops = pin.dataset.stops.split(',').map(Number);
  const van = pin.querySelector('#van');
  const wheels = [...pin.querySelectorAll('.wheel')];
  const blade = pin.querySelector('#blade');
  const clamp = t => Math.min(1, Math.max(0, t));
  const ease = t => t * t * (3 - 2 * t);

  pin.addEventListener('lh:frame', e => {
    const p = e.detail;
    const arrive = ease(clamp((p - stops[3]) / ((stops[4] - stops[3]) * 0.34)));
    const dx = -520 * (1 - arrive);
    van.setAttribute('transform', `translate(${dx.toFixed(1)} 0)`);
    van.style.opacity = (1 - ease(clamp((p - stops[4]) / ((stops[5] - stops[4]) * 0.3)))).toFixed(3);
    wheels.forEach(w => w.setAttribute('transform', `rotate(${(dx * 2.05).toFixed(1)} ${w.dataset.c})`));
    blade.setAttribute('transform', `rotate(${(p * 4000).toFixed(1)} 3520 610)`);
  });
}

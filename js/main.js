/* ============ helpers ============ */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============ nav scroll state ============ */
const nav = document.querySelector('.nav');
function onScrollNav(){
  nav.classList.toggle('scrolled', window.scrollY > 12);
}
onScrollNav();

/* ============ back-to-top + scroll progress ============ */
const toTop = document.getElementById('toTop');
const progressCircle = document.getElementById('progressCircle');
const CIRC = 2 * Math.PI * 20;
function onScrollProgress(){
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
  progressCircle.style.strokeDashoffset = CIRC * (1 - fraction);
  toTop.classList.toggle('visible', scrollTop > 480);
}
toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

let scrollTicking = false;
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(() => {
      onScrollNav();
      onScrollProgress();
      scrollTicking = false;
    });
    scrollTicking = true;
  }
});
onScrollProgress();

/* ============ generic scroll reveal ============ */
const revealTargets = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  revealTargets.forEach(el => revealObserver.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add('in-view'));
}

/* ============ hero metric count-up ============ */
function animateCount(el){
  const target = parseInt(el.dataset.target, 10);
  if (prefersReducedMotion) { el.textContent = target; return; }
  const duration = 1200;
  const start = performance.now();
  function easeOutExpo(t){ return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function tick(now){
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(easeOutExpo(p) * target);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
const countEls = document.querySelectorAll('.count');
if ('IntersectionObserver' in window && countEls.length) {
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  countEls.forEach(el => countObserver.observe(el));
}

/* ============ hero visual: tilt, spotlight, parallax orbs ============ */
const heroVisual = document.querySelector('.hero-visual');
const hudFrame = document.querySelector('.hud-frame');
const heroOrbs = document.querySelectorAll('.hud-orb');
if (heroVisual && hudFrame && !prefersReducedMotion) {
  heroVisual.addEventListener('mousemove', (e) => {
    const r = heroVisual.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (py - 0.5) * -8;
    const ry = (px - 0.5) * 8;
    hudFrame.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    heroVisual.style.setProperty('--mx', (px * 100) + '%');
    heroVisual.style.setProperty('--my', (py * 100) + '%');
    heroOrbs.forEach((orb, i) => {
      const depth = i === 0 ? 16 : 28;
      orb.style.setProperty('--px', ((px - 0.5) * depth) + 'px');
      orb.style.setProperty('--py', ((py - 0.5) * depth) + 'px');
    });
  });
  heroVisual.addEventListener('mouseleave', () => {
    hudFrame.style.transform = '';
    heroOrbs.forEach(orb => { orb.style.removeProperty('--px'); orb.style.removeProperty('--py'); });
  });
}

/* floating embers inside hero visual */
if (hudFrame && !prefersReducedMotion) {
  const emberColors = ['var(--primary)', 'var(--cyan)'];
  for (let i = 0; i < 9; i++) {
    const em = document.createElement('span');
    em.className = 'ember';
    const size = 2 + Math.random() * 3;
    em.style.width = size + 'px';
    em.style.height = size + 'px';
    em.style.left = (8 + Math.random() * 84) + '%';
    em.style.top = (30 + Math.random() * 55) + '%';
    const color = emberColors[i % 2];
    em.style.background = color;
    em.style.color = color;
    em.style.animationDuration = (5 + Math.random() * 4) + 's';
    em.style.animationDelay = (-Math.random() * 8) + 's';
    hudFrame.appendChild(em);
  }
}

/* ============ magnetic buttons ============ */
function magnetize(el, strength){
  if (prefersReducedMotion) return;
  el.addEventListener('mousemove', (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / r.width * strength;
    const y = (e.clientY - r.top - r.height / 2) / r.height * strength;
    el.style.transform = `translate(${x}px, ${y}px)`;
  });
  el.addEventListener('mouseleave', () => { el.style.transform = ''; });
}
document.querySelectorAll('.btn-cta, .btn-solid').forEach(b => magnetize(b, 9));
document.querySelectorAll('.btn-outline').forEach(b => magnetize(b, 6));

/* ============ card gloss + 3D tilt ============ */
document.querySelectorAll('.card').forEach(card => {
  const gloss = document.createElement('div');
  gloss.className = 'card-gloss';
  card.appendChild(gloss);

  if (prefersReducedMotion) return;
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', (px * 100) + '%');
    card.style.setProperty('--my', (py * 100) + '%');
    const rx = (py - 0.5) * -6;
    const ry = (px - 0.5) * 6;
    card.style.transition = 'transform .12s ease-out';
    card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(0) scale(1.015)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1), box-shadow .3s ease';
    card.style.transform = card.classList.contains('in-view') ? '' : card.style.transform;
  });
});

/* ============ gallery tabs: sliding indicator + reveal ============ */
const tabs = document.querySelectorAll('.tab');
const cards = document.querySelectorAll('.card');
const tabIndicator = document.getElementById('tabIndicator');
const tabsContainer = document.getElementById('tabs');

function moveIndicatorTo(tab){
  if (!tab || !tabIndicator) return;
  const cRect = tabsContainer.getBoundingClientRect();
  const tRect = tab.getBoundingClientRect();
  tabIndicator.style.left = (tRect.left - cRect.left) + 'px';
  tabIndicator.style.top = (tRect.top - cRect.top) + 'px';
  tabIndicator.style.width = tRect.width + 'px';
  tabIndicator.style.height = tRect.height + 'px';
}

function revealCard(card, delay){
  card.classList.remove('in-view');
  void card.offsetWidth;
  setTimeout(() => card.classList.add('in-view'), 20 + delay);
}

function applyFilter(filter, animate){
  let visibleCount = 0;
  cards.forEach(card => {
    if (card.dataset.cat === filter) {
      card.style.display = '';
      if (animate) revealCard(card, visibleCount * 70);
      else card.classList.add('in-view');
      visibleCount++;
    } else {
      card.style.display = 'none';
      card.classList.remove('in-view');
    }
  });
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    moveIndicatorTo(tab);
    applyFilter(tab.dataset.filter, true);
  });
});

function initGallery(){
  const activeTab = document.querySelector('.tab.active');
  moveIndicatorTo(activeTab);
  applyFilter(activeTab ? activeTab.dataset.filter : 'doi-hinh', true);
}
document.addEventListener('DOMContentLoaded', initGallery);
window.addEventListener('load', () => moveIndicatorTo(document.querySelector('.tab.active')));
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => moveIndicatorTo(document.querySelector('.tab.active')));
}
window.addEventListener('resize', () => {
  moveIndicatorTo(document.querySelector('.tab.active'));
});

/* ===== enhanced interaction polish ===== */
const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
const observedSections = [...sectionLinks]
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
if ('IntersectionObserver' in window && observedSections.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        sectionLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  observedSections.forEach(section => sectionObserver.observe(section));
}

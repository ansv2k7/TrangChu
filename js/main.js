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

/* ============ stable hero interactions ============ */
// Removed pointer-driven 3D transforms and magnetic movement.
// These effects can make the layout feel like it is zooming or shaking
// on touchpads and lower-powered devices. Keep the hero visually stable.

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

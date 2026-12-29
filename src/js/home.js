import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS, HERO_FLAVORS, getProductById } from './data.js';
import { initShell, showToast } from './header.js';
import { HeroCanViewer } from './can3d.js';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// 1. Lenis Smooth Scroll
// ---------------------------------------------------------------------------
const lenis = reducedMotion
  ? null
  : new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function setLenisLocked(locked) {
  if (locked) {
    document.documentElement.classList.add('lenis-stopped');
    lenis?.stop();
  } else {
    document.documentElement.classList.remove('lenis-stopped');
    lenis?.start();
  }
}

// ---------------------------------------------------------------------------
// 2. Preloader (#intro)
// ---------------------------------------------------------------------------
function runPreloader() {
  const intro = document.getElementById('intro');
  if (!intro) return;
  if (reducedMotion) {
    intro.classList.add('off');
    setLenisLocked(false);
    return;
  }
  setLenisLocked(true);
  const letters = intro.querySelectorAll('.introLetter');
  const palette = ['#95d600', '#88c1f8', '#f6b1cf', '#ffd372', '#f28382', '#0e0e0e'];
  letters.forEach((el, idx) => {
    setTimeout(() => {
      el.style.color = palette[idx % (palette.length - 1)];
      setTimeout(() => { el.style.color = '#0e0e0e'; }, 340);
    }, 120 + idx * 75);
  });
  setTimeout(() => {
    intro.classList.add('off');
    setLenisLocked(false);
  }, 1280);
}

// ---------------------------------------------------------------------------
// 3. Hero 5-Flavor Interactive 3D Slider
// ---------------------------------------------------------------------------
let currentIdx = 0;
const heroSection = document.getElementById('homeHero');
const heroWatermark = document.getElementById('heroWatermark');
const heroCta = document.getElementById('heroCta');
const heroCtaLabel = document.getElementById('heroCtaLabel');
const heroStickers = document.querySelectorAll('.heroSticker');
const heroDotsWrap = document.getElementById('heroDots');
const heroCanvas = document.getElementById('heroCanCanvas');

const viewer = heroCanvas ? new HeroCanViewer(heroCanvas, HERO_FLAVORS, { reducedMotion }) : null;

// Build dot indicators
if (heroDotsWrap) {
  heroDotsWrap.innerHTML = HERO_FLAVORS.map(
    (f, i) => `<button type="button" class="heroDot ${i === 0 ? 'is-active' : ''}" aria-label="Show ${f.name}" data-dot-idx="${i}"></button>`
  ).join('');
}

function applyFlavor(idx, dir = 1) {
  currentIdx = (idx + HERO_FLAVORS.length) % HERO_FLAVORS.length;
  const f = HERO_FLAVORS[currentIdx];

  heroSection.style.backgroundColor = f.bg;
  heroSection.style.setProperty('--hero-ink', f.isDark ? '#fef7e6' : '#0e0e0e');
  heroSection.style.setProperty('--hero-wm', f.isDark ? '#95d600' : '#0e0e0e');
  document.body.classList.toggle('heroDark', f.isDark);

  if (heroWatermark) {
    heroWatermark.style.opacity = '0';
    setTimeout(() => {
      heroWatermark.innerHTML = f.watermark.replace('\n', '<br/>');
      heroWatermark.style.opacity = f.isDark ? '0.09' : '0.065';
    }, 150);
  }

  if (heroCta && heroCtaLabel) {
    heroCta.style.setProperty('--btn-bg', f.accent);
    heroCta.style.setProperty('--btn-ink', f.accentInk);
    heroCta.style.setProperty('--btn-shadow', f.shadow);
    heroCta.setAttribute('data-quick-add', f.id);
    heroCtaLabel.textContent = `${f.shortName} — $${f.price.toFixed(2)}`;
  }

  // Update 4 floating risograph stickers with crisp crossfade
  heroStickers.forEach((el, sIdx) => {
    const img = el.querySelector('img');
    el.classList.add('is-leaving');
    setTimeout(() => {
      img.src = f.stickers[sIdx];
      img.alt = `${f.name} illustration ${sIdx + 1}`;
      el.classList.remove('is-leaving');
    }, 180 + sIdx * 35);
  });

  document.querySelectorAll('.heroDot').forEach((d, i) => {
    d.classList.toggle('is-active', i === currentIdx);
  });

  viewer?.loadFlavor(f.id, dir);
}

document.getElementById('heroPrev')?.addEventListener('click', () => applyFlavor(currentIdx - 1, -1));
document.getElementById('heroNext')?.addEventListener('click', () => applyFlavor(currentIdx + 1, 1));
heroDotsWrap?.addEventListener('click', (e) => {
  const d = e.target.closest('.heroDot');
  if (!d) return;
  const target = Number(d.dataset.dotIdx);
  if (target !== currentIdx) applyFlavor(target, target > currentIdx ? 1 : -1);
});

window.addEventListener('keydown', (e) => {
  if (document.body.classList.contains('menu-open')) return;
  if (window.scrollY > window.innerHeight * 0.7) return;
  if (e.key === 'ArrowRight') applyFlavor(currentIdx + 1, 1);
  if (e.key === 'ArrowLeft') applyFlavor(currentIdx - 1, -1);
});

// Initialize Slide 1 (OG Monster)
applyFlavor(0, 1);

// Wire Shell (Mega-Menus, Cart Drawer, Mobile Drawer, Credits)
initShell({
  setLenisLocked,
  onSelectFlavor: (id) => {
    const idx = HERO_FLAVORS.findIndex((f) => f.id === id);
    if (idx >= 0) {
      applyFlavor(idx, idx >= currentIdx ? 1 : -1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },
});

// ---------------------------------------------------------------------------
// 4. Populate Recommended Products 3-Column Carousel
// ---------------------------------------------------------------------------
const sliderTrack = document.getElementById('productsTrack');
if (sliderTrack) {
  sliderTrack.innerHTML = PRODUCTS.map((p) => `
    <article class="prodCard" style="background:${p.bg};--card-ink:${p.cardInk}">
      <h3 class="titreProduit prodCard__title">${p.name}</h3>
      <div class="prodCard__imgWrap">
        <img src="${p.studio}" alt="${p.name}" loading="lazy" />
      </div>
      <div class="prodCard__actions">
        <button type="button" class="prodCard__discover" data-quick-add="${p.id}">
          Add to cart • $${p.price.toFixed(2)}
        </button>
        <button type="button" class="prodCard__discover" style="padding:0 14px;" aria-label="View ${p.name}" data-view-flavor="${p.id}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
        </button>
      </div>
    </article>`).join('');
}

sliderTrack?.addEventListener('click', (e) => {
  const vf = e.target.closest('[data-view-flavor]');
  if (!vf) return;
  const id = vf.dataset.viewFlavor;
  const idx = HERO_FLAVORS.findIndex((f) => f.id === id);
  if (idx >= 0) {
    applyFlavor(idx, 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Spinning ${getProductById(id).name} — full PDP coming next!`);
  } else {
    showToast('Variety Pack PDP coming next!');
  }
});

document.getElementById('sliderPrev')?.addEventListener('click', () => {
  const cardW = sliderTrack?.querySelector('.prodCard')?.offsetWidth || 420;
  sliderTrack?.scrollBy({ left: -cardW, behavior: 'smooth' });
});
document.getElementById('sliderNext')?.addEventListener('click', () => {
  const cardW = sliderTrack?.querySelector('.prodCard')?.offsetWidth || 420;
  sliderTrack?.scrollBy({ left: cardW, behavior: 'smooth' });
});

// ---------------------------------------------------------------------------
// 5. Scroll Choreography (GSAP + ScrollTrigger)
// ---------------------------------------------------------------------------
if (!reducedMotion) {
  // Subtle hero 3D can scroll tilt & exit scale
  ScrollTrigger.create({
    trigger: '#homeHero',
    start: 'top top',
    end: '+=900',
    onUpdate: (self) => viewer?.setScrollProgress(self.progress),
  });

  // Gentle parallax on the 4 tilted hero stickers while leaving hero
  gsap.to('.heroSticker--tl', {
    y: -70,
    x: -24,
    ease: 'none',
    scrollTrigger: { trigger: '#homeHero', start: 'top top', end: 'bottom top', scrub: 0.6 },
  });
  gsap.to('.heroSticker--tr', {
    y: -90,
    x: 26,
    ease: 'none',
    scrollTrigger: { trigger: '#homeHero', start: 'top top', end: 'bottom top', scrub: 0.6 },
  });
  gsap.to('.heroSticker--bl', {
    y: -45,
    x: -18,
    ease: 'none',
    scrollTrigger: { trigger: '#homeHero', start: 'top top', end: 'bottom top', scrub: 0.6 },
  });
  gsap.to('.heroSticker--br', {
    y: -55,
    x: 22,
    ease: 'none',
    scrollTrigger: { trigger: '#homeHero', start: 'top top', end: 'bottom top', scrub: 0.6 },
  });

  // Toggle crisp white backing pill under sticky logo once scrolled past hero
  ScrollTrigger.create({
    trigger: '#aboutSection',
    start: 'top 120px',
    onEnter: () => document.body.classList.add('logoNeg'),
    onLeaveBack: () => document.body.classList.remove('logoNeg'),
  });

  // Fan in the 4 tilted benefit cards cleanly
  gsap.from('.dataCard', {
    y: 48,
    opacity: 0,
    duration: 0.52,
    stagger: 0.06,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.benefitGrid', start: 'top 90%', once: true },
  });

  // Scrub curved <textPath> startOffset smoothly across viewport
  const curvedTextPath = document.getElementById('curvedTextPath');
  if (curvedTextPath) {
    gsap.fromTo(
      curvedTextPath,
      { attr: { startOffset: '56%' } },
      {
        attr: { startOffset: '44%' },
        ease: 'none',
        scrollTrigger: { trigger: '.curvedMarqueeWrap', start: 'top bottom', end: 'bottom top', scrub: 0.8 },
      }
    );
  }

  // Orbiting Instagram photos gentle vertical parallax on desktop
  if (window.innerWidth > 767) {
    gsap.to('.igPhoto--1', { y: -38, scrollTrigger: { trigger: '.c-instagramPush', start: 'top bottom', end: 'bottom top', scrub: 0.7 } });
    gsap.to('.igPhoto--2', { y: -56, scrollTrigger: { trigger: '.c-instagramPush', start: 'top bottom', end: 'bottom top', scrub: 0.7 } });
    gsap.to('.igPhoto--3', { y: 30, scrollTrigger: { trigger: '.c-instagramPush', start: 'top bottom', end: 'bottom top', scrub: 0.7 } });
    gsap.to('.igPhoto--4', { y: 44, scrollTrigger: { trigger: '.c-instagramPush', start: 'top bottom', end: 'bottom top', scrub: 0.7 } });
  }
}

runPreloader();

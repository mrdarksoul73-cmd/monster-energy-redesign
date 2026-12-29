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
// 2. Preloader (#intro) + Deferred Background Asset Preloading
// ---------------------------------------------------------------------------
let viewer = null;

function scheduleBackgroundPreload() {
  const schedule = window.requestIdleCallback
    ? (cb) => window.requestIdleCallback(cb, { timeout: 1200 })
    : (cb) => setTimeout(cb, 320);

  // Trickle-load remaining flavor stickers first, then remaining 3D GLBs one-by-one
  const extraStickers = HERO_FLAVORS.filter((_fl, i) => i !== currentIdx).flatMap((fl) => fl.stickers);
  let sIdx = 0;
  const loadNextSticker = () => {
    if (sIdx >= extraStickers.length) {
      schedule(() => viewer?.preloadRemaining());
      return;
    }
    const pre = new Image();
    pre.src = extraStickers[sIdx++];
    const done = () => schedule(loadNextSticker);
    if (pre.complete) done();
    else {
      pre.onload = done;
      pre.onerror = done;
    }
  };
  schedule(loadNextSticker);
}

function initViewerDeferred() {
  if (!heroCanvas || viewer) return Promise.resolve();
  viewer = new HeroCanViewer(heroCanvas, HERO_FLAVORS, {
    reducedMotion,
    initialFlavorId: HERO_FLAVORS[currentIdx].id,
    autoStart: false,
  });
  return viewer.initialReady.catch(() => {});
}

function runPreloader() {
  const intro = document.getElementById('intro');
  if (!intro || cameViaCurtain) {
    if (intro) {
      intro.classList.add('off');
      intro.hidden = true;
    }
    initViewerDeferred().then(() => {
      viewer?.start();
      explodeStickers(HERO_FLAVORS[currentIdx], { isInitial: true });
      scheduleBackgroundPreload();
    });
    return;
  }
  if (reducedMotion) {
    intro.classList.add('off');
    intro.hidden = true;
    setLenisLocked(false);
    initViewerDeferred().then(() => {
      viewer?.start();
      explodeStickers(HERO_FLAVORS[currentIdx], { isInitial: true });
      scheduleBackgroundPreload();
    });
    return;
  }

  setLenisLocked(true);
  const minHold = new Promise((r) => setTimeout(r, 980));
  const capHold = new Promise((r) => setTimeout(r, 2200));

  // Yield 2 frames so #intro renders smoothly on GPU before WebGL context + PMREM init
  let readyPromise = Promise.resolve();
  const painted = new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  painted.then(() => {
    readyPromise = initViewerDeferred();
  });

  const reveal = () => {
    let closed = false;
    const finishHide = () => {
      if (closed) return;
      closed = true;
      intro.hidden = true;
      // Wait until the opening burst settles before trickling off-screen assets
      setTimeout(scheduleBackgroundPreload, 950);
    };
    intro.addEventListener('transitionend', finishHide, { once: true });
    setTimeout(finishHide, 650);

    viewer?.start();
    requestAnimationFrame(() => {
      intro.classList.add('off');
      setLenisLocked(false);
      explodeStickers(HERO_FLAVORS[currentIdx], { isInitial: true });
    });
  };

  Promise.all([minHold, painted]).then(() => {
    Promise.race([readyPromise, capHold]).then(reveal);
  });
}

// ---------------------------------------------------------------------------
// 3. Hero 5-Flavor Interactive 3D Slider
// ---------------------------------------------------------------------------
let currentIdx = 0;
const requestedFlavor = new URLSearchParams(window.location.search).get('flavor');
if (requestedFlavor) {
  const matchIdx = HERO_FLAVORS.findIndex((f) => f.id === requestedFlavor);
  if (matchIdx >= 0) currentIdx = matchIdx;
}
const heroSection = document.getElementById('homeHero');
const heroWatermark = document.getElementById('heroWatermark');
const heroCta = document.getElementById('heroCta');
const heroCtaLabel = document.getElementById('heroCtaLabel');
const heroStickers = document.querySelectorAll('.heroSticker');
const heroDotsWrap = document.getElementById('heroDots');
const heroCanvas = document.getElementById('heroCanCanvas');

// Build dot indicators
if (heroDotsWrap) {
  heroDotsWrap.innerHTML = HERO_FLAVORS.map(
    (f, i) => `<button type="button" class="heroDot ${i === 0 ? 'is-active' : ''}" aria-label="Show ${f.name}" data-dot-idx="${i}"></button>`
  ).join('');
}

let burstToken = 0;

function positionStickers(flavor) {
  const isMobile = window.innerWidth <= 600;
  heroStickers.forEach((el, sIdx) => {
    const slot = flavor.stickerLayout[sIdx];
    if (!slot) return;
    el.style.left = `${isMobile ? slot.mLeft : slot.left}%`;
    el.style.top = `${isMobile ? slot.mTop : slot.top}%`;
    el.style.setProperty('--stk-scale', String(isMobile ? slot.mSize : slot.size));
  });
}

function explodeStickers(flavor, { isInitial = false } = {}) {
  const myToken = ++burstToken;
  const stage = document.querySelector('.heroStickers');
  const canWrap = document.querySelector('.heroCanWrap');
  if (!stage || !canWrap) return;

  heroStickers.forEach((el) => gsap.killTweensOf(el));
  positionStickers(flavor);

  if (reducedMotion) {
    heroStickers.forEach((el, sIdx) => {
      const slot = flavor.stickerLayout[sIdx];
      gsap.set(el, { x: 0, y: 0, scale: 1, rotation: slot.rot, opacity: 1 });
    });
    return;
  }

  // Wait for updated image decode (fast if preloaded) so burst always starts visible
  const ready = Array.from(heroStickers).map((el) => {
    const img = el.querySelector('img');
    return img.complete ? Promise.resolve() : img.decode().catch(() => {});
  });

  Promise.all(ready).then(() => {
    if (myToken !== burstToken) return;
    // Batch DOM writes first, then reads, then GSAP writes (zero forced layout thrashing)
    heroStickers.forEach((el) => {
      gsap.set(el, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0 });
    });

    const stageRect = stage.getBoundingClientRect();
    const canRect = canWrap.getBoundingClientRect();
    const canCX = canRect.left + canRect.width / 2 - stageRect.left;
    const canCY = canRect.top + canRect.height / 2 - stageRect.top;
    const stickerRects = Array.from(heroStickers).map((el) => el.getBoundingClientRect());

    heroStickers.forEach((el, sIdx) => {
      const slot = flavor.stickerLayout[sIdx];
      const rect = stickerRects[sIdx];
      const restCX = rect.left + rect.width / 2 - stageRect.left;
      const restCY = rect.top + rect.height / 2 - stageRect.top;

      // Exact vector from 3D can center -> sticker's asymmetric resting spot
      const fromX = canCX - restCX;
      const fromY = canCY - restCY;
      const outX = -fromX * 0.14;        // slight outward overshoot past rest
      const outY = -fromY * 0.12 - 22;   // subtle upward loft before falling into place!
      const spinSign = sIdx % 2 === 0 ? -1 : 1;
      const delay = (isInitial ? 0.08 : 0.02) + sIdx * 0.04;

      const tl = gsap.timeline({ delay });
      // Phase 1: Explosive fast launch outward from behind the can, decelerating hard (expo.out)
      tl.fromTo(
        el,
        {
          x: fromX,
          y: fromY,
          scale: 0.16,
          rotation: slot.rot + spinSign * 46,
          opacity: 0,
        },
        {
          x: outX,
          y: outY,
          scale: 1.12,
          rotation: slot.rot - spinSign * 9,
          opacity: 1,
          duration: 0.58,
          ease: 'expo.out',
        }
      )
      // Phase 2: Decelerate & gently fall/settle into exact asymmetric resting spot
      .to(el, {
        x: 0,
        y: 0,
        scale: 1,
        rotation: slot.rot,
        duration: 0.78,
        ease: 'power3.out',
      });
    });
  });
}

let isFirstApply = true;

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

  document.querySelectorAll('.heroDot').forEach((d, i) => {
    d.classList.toggle('is-active', i === currentIdx);
  });

  viewer?.loadFlavor(f.id, dir);

  if (isFirstApply) {
    isFirstApply = false;
    // Set initial sources + layout; runPreloader() triggers the opening explosion & deferred preload!
    positionStickers(f);
    heroStickers.forEach((el, sIdx) => {
      const img = el.querySelector('img');
      img.src = f.stickers[sIdx];
      img.alt = `${f.name} illustration ${sIdx + 1}`;
    });
    return;
  }

  // Pull old stickers briefly back toward the can, swap art, then explode new flavor out!
  if (reducedMotion) {
    heroStickers.forEach((el, sIdx) => {
      const img = el.querySelector('img');
      img.src = f.stickers[sIdx];
      img.alt = `${f.name} illustration ${sIdx + 1}`;
    });
    explodeStickers(f);
    return;
  }

  const snapToken = ++burstToken;
  const stageRect = document.querySelector('.heroStickers').getBoundingClientRect();
  const canRect = document.querySelector('.heroCanWrap').getBoundingClientRect();
  const canCX = canRect.left + canRect.width / 2 - stageRect.left;
  const canCY = canRect.top + canRect.height / 2 - stageRect.top;

  gsap.to(heroStickers, {
    x: (_i, el) => {
      const r = el.getBoundingClientRect();
      const curX = gsap.getProperty(el, 'x') || 0;
      return curX + (canCX - (r.left + r.width / 2 - stageRect.left)) * 0.45;
    },
    y: (_i, el) => {
      const r = el.getBoundingClientRect();
      const curY = gsap.getProperty(el, 'y') || 0;
      return curY + (canCY - (r.top + r.height / 2 - stageRect.top)) * 0.45;
    },
    scale: 0.35,
    opacity: 0,
    duration: 0.16,
    ease: 'power2.in',
    onComplete: () => {
      if (snapToken !== burstToken) return;
      heroStickers.forEach((el, sIdx) => {
        const img = el.querySelector('img');
        img.src = f.stickers[sIdx];
        img.alt = `${f.name} illustration ${sIdx + 1}`;
      });
      explodeStickers(f);
    },
  });
}

window.addEventListener('resize', () => {
  positionStickers(HERO_FLAVORS[currentIdx]);
});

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

// Initialize starting slide (OG Monster or ?flavor=<id> deep-link from shop.html)
applyFlavor(currentIdx, 1);

// Check curtain flag before initShell() clears it so internal navigation skips #intro
let cameViaCurtain = false;
try { cameViaCurtain = sessionStorage.getItem('monster-curtain-exit') === '1'; } catch {}

// Wire Shell (Mega-Menus, Cart Drawer, Mobile Drawer, Credits)
// Leave onSelectFlavor unset so clicking any can in the Shop dropdown jumps straight to shop.html?product=<id>
initShell({
  setLenisLocked,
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

  // Gentle parallax on middle wrapper so it never conflicts with outer explosion GSAP tweens
  const parallaxNodes = document.querySelectorAll('.heroStickerParallax');
  const parallaxTargets = [
    { y: -74, x: -26 },
    { y: -96, x: 30 },
    { y: -48, x: -20 },
    { y: -62, x: 24 },
  ];
  parallaxNodes.forEach((node, i) => {
    gsap.to(node, {
      y: parallaxTargets[i].y,
      x: parallaxTargets[i].x,
      ease: 'none',
      scrollTrigger: { trigger: '#homeHero', start: 'top top', end: 'bottom top', scrub: 0.6 },
    });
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

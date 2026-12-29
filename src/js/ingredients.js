import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_FLAVORS } from './data.js';
import { initShell } from './header.js';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis = reducedMotion
  ? null
  : new Lenis({
      duration: 1.05,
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

initShell({ setLenisLocked });

// ---------------------------------------------------------------------------
// Per-Can Ingredient Pillars (Exact Formula Breakdown for Each of the 5 Cans)
// ---------------------------------------------------------------------------
const CAN_PILLARS = {
  'og-monster': [
    { head: 'Caffeine', stat: '160', unit: 'mg', bg: '#142817', ink: '#fef7e6', copy: 'Classic full-strength kick paired with crisp carbonation and sweet citrus bite.' },
    { head: 'Taurine', stat: '1,000', unit: 'mg', bg: '#2b3d73', ink: '#fef7e6', copy: 'Signature amino acid paired with caffeine in the original 2002 formula.' },
    { head: 'Sugar', stat: '54', unit: 'g', bg: '#95d600', ink: '#0e0e0e', copy: 'Sucrose & glucose powering the unmistakable OG taste (230 kcal per 16 oz can).' },
    { head: 'B-Vitamins', stat: 'B2–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', copy: 'Riboflavin, niacin (250% DV), B5, B6 & B12 (500% DV) stacked inside.' },
  ],
  'white-monster': [
    { head: 'Zero Sugar', stat: '0', unit: 'g', bg: '#1f2428', ink: '#fef7e6', copy: 'Sweetened lightly with erythritol & sucralose — just 10 kcal per 473 mL can.' },
    { head: 'Caffeine', stat: '150', unit: 'mg', bg: '#88c1f8', ink: '#0e0e0e', copy: 'Lighter, crisp sparkling citrus lift built for clean chilled drinking.' },
    { head: 'Taurine + Ginseng', stat: 'Root', unit: 'ext.', bg: '#dce6ed', ink: '#0e0e0e', copy: 'Amino acid combined with Panax ginseng root extract across every pull-tab.' },
    { head: 'B-Vitamins', stat: 'B3–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', copy: 'Niacin, pantothenic acid (400% DV B5), B6 & B12 (500% DV).' },
  ],
  'ultra-rosa': [
    { head: 'Zero Sugar', stat: '0', unit: 'g', bg: '#d62865', ink: '#fef7e6', copy: 'Zero-sugar sparkle at 10 kcal per tall can with zero heavy syrup.' },
    { head: 'Caffeine', stat: '150', unit: 'mg', bg: '#2b3d73', ink: '#fef7e6', copy: 'Balanced lift tuned for sunny afternoons, road trips, and late edits.' },
    { head: 'Floral Berry', stat: 'Natural', unit: '', bg: '#f6b1cf', ink: '#0e0e0e', copy: 'Crisp citrus-berry profile layered with subtle floral aroma and taurine.' },
    { head: 'B-Vitamins', stat: 'B3–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', copy: 'Niacin (250% DV), B5 (400% DV), B6 & B12 (500% DV) stacked inside.' },
  ],
  'java-mean-bean': [
    { head: 'Caffeine', stat: '200', unit: 'mg', bg: '#3c2216', ink: '#fef7e6', copy: 'Highest caffeine in the lineup from real brewed 100% Arabica espresso.' },
    { head: 'Coffee + Milk', stat: '7 g', unit: 'pro.', bg: '#dfc29e', ink: '#0e0e0e', copy: 'Smooth non-carbonated vanilla latte body — shake gently and crack cold.' },
    { head: 'Sugar', stat: '36', unit: 'g', bg: '#2b3d73', ink: '#fef7e6', copy: 'Creamy sweetness below classic sodas at 200 kcal per 443 mL tin.' },
    { head: 'B-Vitamins', stat: 'B2–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', copy: 'Riboflavin, niacin, B6 & B12 blended right into the roasted coffee.' },
  ],
  'ultra-red': [
    { head: 'Zero Sugar', stat: '0', unit: 'g', bg: '#b3122c', ink: '#fef7e6', copy: 'Bright mixed-berry punch at 10 kcal per 473 mL can with zero sugar.' },
    { head: 'Caffeine', stat: '150', unit: 'mg', bg: '#2b3d73', ink: '#fef7e6', copy: 'Crisp energy kick built to stay sharp and refreshing over crushed ice.' },
    { head: 'Mixed Berry', stat: 'Natural', unit: '', bg: '#f28382', ink: '#0e0e0e', copy: 'Tart berry fizz paired with taurine and Panax ginseng root extract.' },
    { head: 'B-Vitamins', stat: 'B3–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', copy: 'Niacin, pantothenic acid (B5), B6 & B12 powering every chilled sip.' },
  ],
};

let activeId = 'og-monster';

const flavorBar = document.getElementById('ingFlavorBar');
const revealCard = document.getElementById('ingRevealCard');
const revealBadge = document.getElementById('ingRevealBadge');
const revealImg = document.getElementById('ingRevealImg');
const revealEyebrow = document.getElementById('ingRevealEyebrow');
const revealTitle = document.getElementById('ingRevealTitle');
const revealCopy = document.getElementById('ingRevealCopy');
const revealLink = document.getElementById('ingRevealLink');
const pillarsEyebrow = document.getElementById('ingPillarsEyebrow');
const pillarsGrid = document.getElementById('ingPillarsGrid');

function renderFlavorBar() {
  flavorBar.innerHTML = HERO_FLAVORS.map(
    (f) => `
      <button type="button" class="ingFlavorPill ${f.id === activeId ? 'is-active' : ''}" role="tab" aria-selected="${f.id === activeId}" data-ing-flavor="${f.id}">
        <span class="ingFlavorPill__dot" style="background:${f.accent};"></span>
        <span>${f.shortName}</span>
      </button>`
  ).join('');
}

function renderPillars(flavorId, animate = true) {
  const f = HERO_FLAVORS.find((x) => x.id === flavorId) || HERO_FLAVORS[0];
  const pillars = CAN_PILLARS[f.id] || CAN_PILLARS['og-monster'];

  pillarsEyebrow.textContent = `${f.name} formula`;
  pillarsGrid.innerHTML = pillars
    .map(
      (p) => `
        <article class="pillarCard" style="--pillar-bg:${p.bg};--pillar-ink:${p.ink};">
          <div class="pillarCard__head">${p.head}</div>
          <div class="pillarCard__body">
            <span class="pillarCard__stat">${p.stat}${p.unit ? `<small>${p.unit}</small>` : ''}</span>
            <p class="pillarCard__copy">${p.copy}</p>
          </div>
        </article>`
    )
    .join('');

  if (animate && !reducedMotion) {
    gsap.fromTo(
      pillarsGrid.querySelectorAll('.pillarCard'),
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.36, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }
}

function selectFlavor(id, animate = true) {
  activeId = id;
  const f = HERO_FLAVORS.find((x) => x.id === id) || HERO_FLAVORS[0];

  revealCard.style.setProperty('--ing-bg', f.bg);
  revealCard.style.setProperty('--ing-ink', f.cardInk);
  revealBadge.textContent = f.badge;
  revealImg.src = f.studio;
  revealImg.alt = `${f.name} chilled can`;

  revealEyebrow.textContent = f.volume;
  revealTitle.textContent = f.name;
  revealCopy.textContent = f.editorial;
  revealLink.href = `./product.html?id=${f.id}`;
  revealLink.style.setProperty('--btn-bg', f.accent);
  revealLink.style.setProperty('--btn-ink', f.accentInk);
  revealLink.style.setProperty('--btn-shadow', f.shadow);

  flavorBar.querySelectorAll('[data-ing-flavor]').forEach((btn) => {
    const active = btn.dataset.ingFlavor === activeId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (animate && !reducedMotion) {
    gsap.fromTo(revealImg, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.32, ease: 'power2.out' });
  }
  renderPillars(id, animate);
}

flavorBar.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-ing-flavor]');
  if (!btn || btn.dataset.ingFlavor === activeId) return;
  selectFlavor(btn.dataset.ingFlavor, true);
});

renderFlavorBar();
selectFlavor(activeId, false);

// ---------------------------------------------------------------------------
// Scroll Choreography (Hero Parallax + Ticker + Center-to-Split Can Reveal)
// ---------------------------------------------------------------------------
if (!reducedMotion) {
  const heroImg = document.querySelector('.ingHero__img');
  if (heroImg) {
    gsap.fromTo(
      heroImg,
      { yPercent: -5 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: '.ingHero', start: 'top top', end: 'bottom top', scrub: 0.6 },
      }
    );
  }

  const tickerTextPath = document.getElementById('ingTickerTextPath');
  if (tickerTextPath) {
    gsap.fromTo(
      tickerTextPath,
      { attr: { startOffset: '0%' } },
      {
        attr: { startOffset: '-36%' },
        ease: 'none',
        scrollTrigger: { trigger: '.ingHero', start: 'top top', end: 'bottom top', scrub: 0.4 },
      }
    );
  }

  // Desktop scroll-scrubbed reveal: centered can glides LEFT while story text emerges behind it RIGHT
  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    const stage = document.getElementById('ingRevealStage');
    const card = document.getElementById('ingRevealCard');
    const text = document.getElementById('ingRevealText');
    if (!stage || !card || !text) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: 'top 76%',
        end: 'center 46%',
        scrub: 0.55,
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(
      card,
      { x: 0, rotate: -2 },
      {
        x: () => -Math.min(275, stage.offsetWidth * 0.255),
        rotate: 0,
        ease: 'none',
      },
      0
    ).fromTo(
      text,
      { xPercent: -50, yPercent: -50, x: -40, opacity: 0, scale: 0.96 },
      {
        xPercent: -50,
        yPercent: -50,
        x: () => Math.min(255, stage.offsetWidth * 0.235),
        opacity: 1,
        scale: 1,
        ease: 'none',
      },
      0.08
    );
  });
}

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
// Bold Monochrome Pillar Icons (Matching Homepage Benefit Card Anatomy)
// ---------------------------------------------------------------------------
const PILLAR_ICONS = {
  bolt: `<svg class="pillarCard__icon" viewBox="0 0 80 80" fill="currentColor" aria-hidden="true"><path d="M46 10L20 44h18l-6 26 28-36H42l4-24Z"/></svg>`,
  flower: `<svg class="pillarCard__icon" viewBox="0 0 80 80" fill="currentColor" aria-hidden="true"><path d="M40 12c10 0 14 10 14 14s10-4 14 6-4 14-4 14 10 4 6 14-14 4-14 4-4 10-14 10-10-10-10-10-10 6-14-4 4-14 4-14-10-4-6-14 14-6 14-6 4-14 14-14Zm0 20a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z" fill-rule="evenodd"/></svg>`,
  ring: `<svg class="pillarCard__icon" viewBox="0 0 80 80" fill="currentColor" aria-hidden="true"><circle cx="40" cy="14" r="7"/><circle cx="58.4" cy="21.6" r="7"/><circle cx="66" cy="40" r="7"/><circle cx="58.4" cy="58.4" r="7"/><circle cx="40" cy="66" r="7"/><circle cx="21.6" cy="58.4" r="7"/><circle cx="14" cy="40" r="7"/><circle cx="21.6" cy="21.6" r="7"/></svg>`,
  zero: `<svg class="pillarCard__icon" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" aria-hidden="true"><ellipse cx="40" cy="40" rx="20" ry="26"/><line x1="18" y1="62" x2="62" y2="18"/></svg>`,
  drop: `<svg class="pillarCard__icon" viewBox="0 0 80 80" fill="currentColor" aria-hidden="true"><path d="M40 10C40 10 18 35 18 50a22 22 0 0 0 44 0c0-15-22-40-22-40Zm-8 43a10 10 0 0 1-3-8" stroke="none"/></svg>`,
  bean: `<svg class="pillarCard__icon" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round" aria-hidden="true"><ellipse cx="40" cy="40" rx="21" ry="29" transform="rotate(22 40 40)"/><path d="M48 16c-10 12 0 28-13 48"/></svg>`,
  berry: `<svg class="pillarCard__icon" viewBox="0 0 80 80" fill="currentColor" aria-hidden="true"><circle cx="28" cy="48" r="14"/><circle cx="52" cy="48" r="14"/><circle cx="40" cy="30" r="14"/><path d="M40 16c4-6 12-7 16-4-4 6-10 8-16 4Z"/></svg>`,
};

// ---------------------------------------------------------------------------
// Per-Can Formula Meta & 4 Ingredient Pillars
// ---------------------------------------------------------------------------
const CAN_DETAILS = {
  'og-monster': {
    cal: '230',
    sugar: '54 g',
    caffeine: '160 mg',
    stickerIdx: 0, // Waving lime lightning bolt
    notes: 'Sweet citrus • Classic fizz',
    pillars: [
      { head: 'Caffeine', stat: '160', unit: 'mg', bg: '#142817', ink: '#fef7e6', icon: 'bolt', iconColor: '#195e1c', copy: 'Classic full-strength kick paired with crisp carbonation and sweet citrus bite.' },
      { head: 'Taurine', stat: '1,000', unit: 'mg', bg: '#2b3d73', ink: '#fef7e6', icon: 'flower', iconColor: '#2b3d73', copy: 'Signature amino acid paired with caffeine in the original 2002 formula.' },
      { head: 'Sugar', stat: '54', unit: 'g', bg: '#95d600', ink: '#0e0e0e', icon: 'drop', iconColor: '#4c7300', copy: 'Sucrose & glucose powering the unmistakable OG taste (230 kcal per 16 oz can).' },
      { head: 'B-Vitamins', stat: 'B2–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', icon: 'ring', iconColor: '#a36b00', copy: 'Riboflavin, niacin (250% DV), B5, B6 & B12 (500% DV) stacked inside.' },
    ],
  },
  'white-monster': {
    cal: '10',
    sugar: '0 g',
    caffeine: '150 mg',
    stickerIdx: 0, // Frosted ice snowflake mandala
    notes: 'Crisp citrus • Clean zero-sugar finish',
    pillars: [
      { head: 'Zero Sugar', stat: '0', unit: 'g', bg: '#1f2428', ink: '#fef7e6', icon: 'zero', iconColor: '#1f2428', copy: 'Sweetened lightly with erythritol & sucralose — just 10 kcal per 473 mL can.' },
      { head: 'Caffeine', stat: '150', unit: 'mg', bg: '#88c1f8', ink: '#0e0e0e', icon: 'bolt', iconColor: '#2b3d73', copy: 'Lighter, crisp sparkling citrus lift built for clean chilled drinking.' },
      { head: 'Taurine + Ginseng', stat: 'Root', unit: 'ext.', bg: '#dce6ed', ink: '#0e0e0e', icon: 'flower', iconColor: '#4d6577', copy: 'Amino acid combined with Panax ginseng root extract across every pull-tab.' },
      { head: 'B-Vitamins', stat: 'B3–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', icon: 'ring', iconColor: '#a36b00', copy: 'Niacin, pantothenic acid (400% DV B5), B6 & B12 (500% DV).' },
    ],
  },
  'ultra-rosa': {
    cal: '10',
    sugar: '0 g',
    caffeine: '150 mg',
    stickerIdx: 0, // Crimson rose
    notes: 'Floral berry • Crisp zero-sugar sparkle',
    pillars: [
      { head: 'Zero Sugar', stat: '0', unit: 'g', bg: '#d62865', ink: '#fef7e6', icon: 'zero', iconColor: '#d62865', copy: 'Zero-sugar sparkle at 10 kcal per tall can with zero heavy syrup.' },
      { head: 'Caffeine', stat: '150', unit: 'mg', bg: '#2b3d73', ink: '#fef7e6', icon: 'bolt', iconColor: '#2b3d73', copy: 'Balanced lift tuned for sunny afternoons, road trips, and late edits.' },
      { head: 'Floral Berry', stat: 'Natural', unit: '', bg: '#f6b1cf', ink: '#0e0e0e', icon: 'berry', iconColor: '#b01e52', copy: 'Crisp citrus-berry profile layered with subtle floral aroma and taurine.' },
      { head: 'B-Vitamins', stat: 'B3–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', icon: 'ring', iconColor: '#a36b00', copy: 'Niacin (250% DV), B5 (400% DV), B6 & B12 (500% DV) stacked inside.' },
    ],
  },
  'java-mean-bean': {
    cal: '200',
    sugar: '36 g',
    caffeine: '200 mg',
    stickerIdx: 0, // Sunglasses coffee bean buddy
    notes: 'Creamy vanilla • Non-carbonated espresso',
    pillars: [
      { head: 'Caffeine', stat: '200', unit: 'mg', bg: '#3c2216', ink: '#fef7e6', icon: 'bolt', iconColor: '#3c2216', copy: 'Highest caffeine in the lineup from real brewed 100% Arabica espresso.' },
      { head: 'Coffee + Milk', stat: '7 g', unit: 'pro.', bg: '#dfc29e', ink: '#0e0e0e', icon: 'bean', iconColor: '#5c341f', copy: 'Smooth non-carbonated vanilla latte body — shake gently and crack cold.' },
      { head: 'Sugar', stat: '36', unit: 'g', bg: '#2b3d73', ink: '#fef7e6', icon: 'drop', iconColor: '#2b3d73', copy: 'Creamy sweetness below classic sodas at 200 kcal per 443 mL tin.' },
      { head: 'B-Vitamins', stat: 'B2–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', icon: 'ring', iconColor: '#a36b00', copy: 'Riboflavin, niacin, B6 & B12 blended right into the roasted coffee.' },
    ],
  },
  'ultra-red': {
    cal: '10',
    sugar: '0 g',
    caffeine: '150 mg',
    stickerIdx: 2, // Twin sunglasses cherries
    notes: 'Mixed berry • Snappy zero-sugar fizz',
    pillars: [
      { head: 'Zero Sugar', stat: '0', unit: 'g', bg: '#b3122c', ink: '#fef7e6', icon: 'zero', iconColor: '#b3122c', copy: 'Bright mixed-berry punch at 10 kcal per 473 mL can with zero sugar.' },
      { head: 'Caffeine', stat: '150', unit: 'mg', bg: '#2b3d73', ink: '#fef7e6', icon: 'bolt', iconColor: '#2b3d73', copy: 'Crisp energy kick built to stay sharp and refreshing over crushed ice.' },
      { head: 'Mixed Berry', stat: 'Natural', unit: '', bg: '#f28382', ink: '#0e0e0e', icon: 'berry', iconColor: '#8d1125', copy: 'Tart berry fizz paired with taurine and Panax ginseng root extract.' },
      { head: 'B-Vitamins', stat: 'B3–B12', unit: '', bg: '#ffd372', ink: '#0e0e0e', icon: 'ring', iconColor: '#a36b00', copy: 'Niacin, pantothenic acid (B5), B6 & B12 powering every chilled sip.' },
    ],
  },
};

let activeId = 'og-monster';

const flavorBar = document.getElementById('ingFlavorBar');
const revealCard = document.getElementById('ingRevealCard');
const revealWm = document.getElementById('ingRevealWatermark');
const revealBadge = document.getElementById('ingRevealBadge');
const revealImg = document.getElementById('ingRevealImg');
const stickerA = document.getElementById('ingStickerA');
const sealEl = document.getElementById('ingRevealSeal');
const sealVal = document.getElementById('ingSealVal');
const revealEyebrow = document.getElementById('ingRevealEyebrow');
const revealTitle = document.getElementById('ingRevealTitle');
const revealNotes = document.getElementById('ingRevealNotes');
const revealCopy = document.getElementById('ingRevealCopy');
const quickStats = document.getElementById('ingQuickStats');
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
  const detail = CAN_DETAILS[f.id] || CAN_DETAILS['og-monster'];

  pillarsEyebrow.textContent = `${f.name} formula`;
  pillarsGrid.innerHTML = detail.pillars
    .map(
      (p) => `
        <article class="pillarCard" style="--pillar-bg:${p.bg};--pillar-ink:${p.ink};--pillar-icon:${p.iconColor};">
          <div class="pillarCard__head">${p.head}</div>
          <div class="pillarCard__body">
            <div class="pillarCard__top">
              <span class="pillarCard__stat">${p.stat}${p.unit ? `<small>${p.unit}</small>` : ''}</span>
              ${PILLAR_ICONS[p.icon] || ''}
            </div>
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
  const detail = CAN_DETAILS[f.id] || CAN_DETAILS['og-monster'];

  revealCard.style.setProperty('--ing-bg', f.bg);
  revealCard.style.setProperty('--ing-ink', f.cardInk);
  revealWm.innerHTML = f.watermark.replace('\n', '<br />');
  revealBadge.textContent = f.badge;
  revealImg.src = f.studio;
  revealImg.alt = `${f.name} chilled can`;

  if (stickerA && f.stickers[detail.stickerIdx]) stickerA.src = f.stickers[detail.stickerIdx];

  sealVal.textContent = detail.cal;
  sealEl.style.background = f.id === 'og-monster' ? '#95d600' : f.accent === '#1f2428' ? '#2b3d73' : f.accent;
  sealEl.style.color = f.id === 'og-monster' ? '#0e0e0e' : '#fef7e6';

  revealEyebrow.textContent = f.volume;
  revealTitle.textContent = f.name;
  revealNotes.textContent = detail.notes;
  revealCopy.textContent = f.editorial;

  quickStats.innerHTML = `
    <div class="ingQuickStat">
      <span class="ingQuickStat__val">${detail.caffeine}</span>
      <span class="ingQuickStat__lbl">Caffeine</span>
    </div>
    <div class="ingQuickStat">
      <span class="ingQuickStat__val">${detail.sugar}</span>
      <span class="ingQuickStat__lbl">Sugar</span>
    </div>
    <div class="ingQuickStat">
      <span class="ingQuickStat__val">${detail.cal} kcal</span>
      <span class="ingQuickStat__lbl">Calories</span>
    </div>`;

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
    gsap.fromTo(revealImg, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' });
    gsap.fromTo(stickerA, { scale: 0.65, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.36, ease: 'back.out(1.6)' });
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

  // Desktop scroll-scrubbed reveal: centered poster card glides LEFT, stickers fan out, story emerges RIGHT
  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    const stage = document.getElementById('ingRevealStage');
    const wrap = document.getElementById('ingRevealCardWrap');
    const text = document.getElementById('ingRevealText');
    if (!stage || !wrap || !text) return;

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
      wrap,
      { x: 0, rotate: -2 },
      {
        x: () => -Math.min(280, stage.offsetWidth * 0.258),
        rotate: 0,
        ease: 'none',
      },
      0
    )
      .fromTo(stickerA, { x: -16, y: 12, rotate: 2 }, { x: 10, y: -6, rotate: 16, ease: 'none' }, 0)
      .fromTo(
        text,
        { xPercent: -50, yPercent: -50, x: -40, opacity: 0, scale: 0.96 },
        {
          xPercent: -50,
          yPercent: -50,
          x: () => Math.min(262, stage.offsetWidth * 0.242),
          opacity: 1,
          scale: 1,
          ease: 'none',
        },
        0.08
      );
  });
}

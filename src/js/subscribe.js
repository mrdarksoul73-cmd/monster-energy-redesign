import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS, getProductById } from './data.js';
import { addToCart, getPackUnitPrice } from './cart.js';
import { initShell, showToast } from './header.js';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// 1. Lenis Smooth Scroll & Shared Shell
// ---------------------------------------------------------------------------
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

// Smoothly scroll same-page anchor links through Lenis so the first click works with zero teleport
document.addEventListener('click', (e) => {
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor) return;
  const href = anchor.getAttribute('href');
  if (!href || href === '#') return;
  const target = document.querySelector(href);
  if (!target) return;
  e.preventDefault();
  if (lenis) {
    lenis.scrollTo(target, {
      offset: -92,
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  } else {
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }
});

// ---------------------------------------------------------------------------
// 2. Interactive Subscription Builder
// ---------------------------------------------------------------------------
const CADENCES = ['Every 2 weeks', 'Every month', 'Every 6 weeks'];
const PACKS = [
  { size: 12, label: '12-Pack' },
  { size: 24, label: '24-Pack (+5% off)' },
];

let selectedId = 'ultra-rosa';
let selectedPack = 12;
let selectedCadence = 'Every month';

const heroCan = document.getElementById('subHeroCan');
const builderVisual = document.getElementById('subBuilderVisual');
const builderCan = document.getElementById('subBuilderCan');
const flavorPillsEl = document.getElementById('subFlavorPills');
const packPillsEl = document.getElementById('subPackPills');
const cadencePillsEl = document.getElementById('subCadencePills');
const priceOldEl = document.getElementById('builderPriceOld');
const priceNowEl = document.getElementById('builderPriceNow');
const submitBtn = document.getElementById('builderSubmitBtn');
const submitLabel = document.getElementById('builderSubmitLabel');

function renderBuilderOptions() {
  flavorPillsEl.innerHTML = PRODUCTS.map(
    (p) => `
      <button type="button" class="bPill ${p.id === selectedId ? 'is-active' : ''}" data-sub-flavor="${p.id}">
        <span class="bPill__dot" style="background:${p.accent};"></span>
        <span>${p.shortName}</span>
      </button>`
  ).join('');

  packPillsEl.innerHTML = PACKS.map(
    (pk) => `
      <button type="button" class="bPill ${pk.size === selectedPack ? 'is-active' : ''}" data-sub-pack="${pk.size}">
        <span>${pk.label}</span>
      </button>`
  ).join('');

  cadencePillsEl.innerHTML = CADENCES.map(
    (c) => `
      <button type="button" class="bPill ${c === selectedCadence ? 'is-active' : ''}" data-sub-cadence="${c}">
        <span>${c}</span>
      </button>`
  ).join('');
}

function syncBuilder() {
  const p = getProductById(selectedId);
  const regular = getPackUnitPrice(p, selectedPack, null);
  const subPrice = getPackUnitPrice(p, selectedPack, selectedCadence);

  builderVisual.style.setProperty('--builder-bg', p.bg);
  builderCan.src = p.studio;
  builderCan.alt = `${p.name} ${selectedPack}-pack`;
  if (heroCan) {
    heroCan.src = p.studio;
    heroCan.alt = `${p.name} chilled can`;
  }

  priceOldEl.textContent = `$${regular.toFixed(2)}`;
  priceNowEl.textContent = `$${subPrice.toFixed(2)}`;
  submitLabel.textContent = `Start subscription — $${subPrice.toFixed(2)}`;

  flavorPillsEl.querySelectorAll('[data-sub-flavor]').forEach((el) =>
    el.classList.toggle('is-active', el.dataset.subFlavor === selectedId)
  );
  packPillsEl.querySelectorAll('[data-sub-pack]').forEach((el) =>
    el.classList.toggle('is-active', Number(el.dataset.subPack) === selectedPack)
  );
  cadencePillsEl.querySelectorAll('[data-sub-cadence]').forEach((el) =>
    el.classList.toggle('is-active', el.dataset.subCadence === selectedCadence)
  );
}

flavorPillsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-sub-flavor]');
  if (!btn) return;
  selectedId = btn.dataset.subFlavor;
  syncBuilder();
});
packPillsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-sub-pack]');
  if (!btn) return;
  selectedPack = Number(btn.dataset.subPack);
  syncBuilder();
});
cadencePillsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-sub-cadence]');
  if (!btn) return;
  selectedCadence = btn.dataset.subCadence;
  syncBuilder();
});
submitBtn.addEventListener('click', () => {
  const p = getProductById(selectedId);
  addToCart(p.id, 1, selectedPack, selectedCadence);
  showToast(`Subscribed to ${p.name} (${selectedPack}-pack, ${selectedCadence}) — 10% off!`);
  document.getElementById('cartOpenBtn')?.click();
});

renderBuilderOptions();
syncBuilder();

// ---------------------------------------------------------------------------
// 3. Quick-Subscribe 3x2 Flavor Grid
// ---------------------------------------------------------------------------
const catalogGrid = document.getElementById('subCatalogGrid');
if (catalogGrid) {
  catalogGrid.innerHTML = PRODUCTS.map((p) => {
    const subPrice = getPackUnitPrice(p, 12, 'Every month');
    return `
      <article class="subCard" style="--card-bg:${p.bg};--card-ink:${p.cardInk};">
        <button type="button" class="subCard__link" data-pick-sub="${p.id}" aria-label="Select ${p.name} in subscription builder">
          <h3 class="titreProduit" style="margin:0;color:${p.cardInk};">${p.name}</h3>
          <div class="subCard__imgWrap">
            <img src="${p.studio}" alt="${p.name}" loading="lazy" />
          </div>
        </button>
        <button type="button" class="subCard__btn" data-quick-sub="${p.id}">
          Subscribe • $${subPrice.toFixed(2)}/mo
        </button>
      </article>`;
  }).join('');

  catalogGrid.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick-sub]');
    if (pick) {
      selectedId = pick.dataset.pickSub;
      syncBuilder();
      const target = document.getElementById('subBuilder');
      if (target) {
        if (lenis) {
          lenis.scrollTo(target, {
            offset: -92,
            duration: 1.05,
            easing: (t) => 1 - Math.pow(1 - t, 3),
          });
        } else {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
      return;
    }

    const btn = e.target.closest('[data-quick-sub]');
    if (!btn) return;
    const p = getProductById(btn.dataset.quickSub);
    addToCart(p.id, 1, 12, 'Every month');
    showToast(`Added ${p.name} monthly drop (−10%) to cart`);
    document.getElementById('cartOpenBtn')?.click();
  });
}

// ---------------------------------------------------------------------------
// 4. Scroll Choreography
// ---------------------------------------------------------------------------
if (!reducedMotion) {
  const tickerTextPath = document.getElementById('subTickerTextPath');
  if (tickerTextPath) {
    gsap.fromTo(
      tickerTextPath,
      { attr: { startOffset: '0%' } },
      {
        attr: { startOffset: '-42%' },
        ease: 'none',
        scrollTrigger: { trigger: '.subHero', start: 'top top', end: 'bottom top', scrub: 0.4 },
      }
    );
  }

  gsap.from('.stepCard', {
    y: 44,
    opacity: 0,
    duration: 0.5,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'opacity',
    scrollTrigger: { trigger: '.subSteps__grid', start: 'top 86%', once: true },
  });
}

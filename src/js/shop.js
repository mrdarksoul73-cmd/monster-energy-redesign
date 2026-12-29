import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS } from './data.js';
import { initShell, showToast } from './header.js';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// 1. Lenis Smooth Scroll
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

// ---------------------------------------------------------------------------
// 2. Shell (Mega-Menus, Cart Drawer, Mobile Drawer, Credits, Curtain)
// ---------------------------------------------------------------------------
let activeFilter = 'all';

function scrollToProductCard(id) {
  if (activeFilter !== 'all') {
    activeFilter = 'all';
    updateFilterButtons();
    renderGrid(false);
  }
  const el = document.getElementById(`product-${id}`);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.remove('is-highlighted');
  void el.offsetWidth;
  el.classList.add('is-highlighted');
  setTimeout(() => el.classList.remove('is-highlighted'), 1600);
}

initShell({
  setLenisLocked,
  onSelectFlavor: scrollToProductCard,
});

// ---------------------------------------------------------------------------
// 3. Collection Filters & 3-Column Full-Bleed Bordered Grid
// ---------------------------------------------------------------------------
const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'zero-sugar', label: 'Zero Sugar' },
  { id: 'original', label: 'Original' },
  { id: 'coffee', label: 'Coffee + Energy' },
  { id: 'variety', label: 'Variety' },
];

const filterBar = document.getElementById('filterBar');
const gridEl = document.getElementById('collectionGrid');
const countLabel = document.getElementById('collectionCount');

function getFilteredProducts(filterId) {
  if (filterId === 'all') return PRODUCTS;
  return PRODUCTS.filter((p) => p.category === filterId);
}

function getGridColumns() {
  if (window.innerWidth <= 600) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

function renderFilters() {
  if (!filterBar) return;
  filterBar.innerHTML = FILTERS.map((f) => {
    const count = getFilteredProducts(f.id).length;
    return `
      <button type="button" class="filterPill ${f.id === activeFilter ? 'is-active' : ''}" data-filter="${f.id}" aria-pressed="${f.id === activeFilter}">
        <span>${f.label}</span>
        <span class="filterPill__count">(${count})</span>
      </button>`;
  }).join('');
}

function updateFilterButtons() {
  filterBar?.querySelectorAll('.filterPill').forEach((btn) => {
    const isActive = btn.dataset.filter === activeFilter;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function buildCardMarkup(p) {
  const stickerHtml = p.stickers?.[0]
    ? `<img class="colCard__sticker" src="${p.stickers[0]}" alt="" aria-hidden="true" loading="lazy" />`
    : '';

  return `
    <article id="product-${p.id}" class="colCard" style="--card-bg:${p.bg};--card-ink:${p.cardInk};">
      <div class="colCard__meta">
        <span class="colCard__badge">${p.badge}</span>
        <span class="colCard__vol">${p.packLabel}</span>
      </div>
      <a class="colCard__link" href="./product.html?id=${p.id}" data-nav-page aria-label="View ${p.name} details">
        <div class="colCard__head">
          <h2 class="titreProduit colCard__title">${p.name}</h2>
          <p class="colCard__subtitle">${p.subtitle}</p>
        </div>
        <div class="colCard__visual">
          <img class="colCard__can" src="${p.studio}" alt="${p.name} ${p.volume}" />
          ${stickerHtml}
        </div>
      </a>
      <div class="colCard__foot">
        <div class="colCard__stats">${p.caffeine} caffeine &nbsp;•&nbsp; ${p.sugar}</div>
        <div class="colCard__actions">
          <button type="button" class="colCard__add" data-quick-add="${p.id}">
            Add to cart • $${p.price.toFixed(2)}
          </button>
        </div>
      </div>
    </article>`;
}

function renderGrid(animate = true) {
  if (!gridEl) return;
  const items = getFilteredProducts(activeFilter);
  const cols = getGridColumns();
  const remainder = items.length % cols;
  const fillerCount = remainder === 0 ? 0 : cols - remainder;

  const cardsHtml = items.map(buildCardMarkup).join('');
  const fillersHtml = Array.from({ length: fillerCount })
    .map(() => '<div class="colCard colCard--empty" aria-hidden="true"></div>')
    .join('');

  gridEl.innerHTML = cardsHtml + fillersHtml;

  if (countLabel) {
    countLabel.textContent = `COLLECTION — ${items.length} ${items.length === 1 ? 'ITEM' : 'ITEMS'}`;
  }

  if (animate && !reducedMotion) {
    gsap.fromTo(
      gridEl.querySelectorAll('.colCard:not(.colCard--empty)'),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.42, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }
}

filterBar?.addEventListener('click', (e) => {
  const btn = e.target.closest('.filterPill');
  if (!btn) return;
  const next = btn.dataset.filter;
  if (next === activeFilter) return;
  activeFilter = next;
  updateFilterButtons();
  renderGrid(true);
});

gridEl?.addEventListener('click', (e) => {
  const infoBtn = e.target.closest('[data-pack-info]');
  if (infoBtn) {
    showToast('Includes OG, White, Ultra Rosa, Java Mean Bean & Ultra Red — PDP coming next!');
  }
});

let lastCols = getGridColumns();
window.addEventListener('resize', () => {
  const cols = getGridColumns();
  if (cols !== lastCols) {
    lastCols = cols;
    renderGrid(false);
  }
});

renderFilters();
renderGrid(!reducedMotion);

// Deep-link from Shop mega-menu on index.html (?product=<id>) -> scroll & highlight card
const requestedProduct = new URLSearchParams(window.location.search).get('product');
if (requestedProduct) {
  setTimeout(() => scrollToProductCard(requestedProduct), 260);
}

// ---------------------------------------------------------------------------
// 4. Subtle Scroll Choreography
// ---------------------------------------------------------------------------
if (!reducedMotion) {
  gsap.from('.collectionHero > *', {
    y: 26,
    opacity: 0,
    duration: 0.56,
    stagger: 0.07,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });

  const bannerImg = document.querySelector('.collectionBanner__img');
  if (bannerImg) {
    gsap.fromTo(
      bannerImg,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: '.collectionBanner',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      }
    );
  }
}

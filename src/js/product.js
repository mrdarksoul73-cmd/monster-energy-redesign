import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS, getProductById } from './data.js';
import { addToCart, getPackUnitPrice } from './cart.js';
import { initShell, showToast } from './header.js';
import { HeroCanViewer } from './can3d.js';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// 1. Resolve Product from ?id=<slug>
// ---------------------------------------------------------------------------
const requestedId = new URLSearchParams(window.location.search).get('id') || 'og-monster';
const product = getProductById(requestedId);

document.title = `${product.name} — Monster Energy | Firstpage Studio`;
document.documentElement.style.setProperty('--pdp-bg', product.bg);

// ---------------------------------------------------------------------------
// 2. Lenis Smooth Scroll & Shared Shell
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

// ---------------------------------------------------------------------------
// 3. Benefit Icon SVGs (bold monochrome #0e0e0e matching yebramate PDP)
// ---------------------------------------------------------------------------
const BENEFIT_SVGS = {
  bolt: `<svg viewBox="0 0 32 32" fill="currentColor"><path d="M18.5 3L8 18h7l-1.5 11L24 14h-7l1.5-11Z"/></svg>`,
  flower: `<svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 4c4 0 5.5 4 5.5 5.5S25.5 8 27 12s-1.5 5.5-1.5 5.5 4 1.5 2.5 5.5-5.5 1.5-5.5 1.5S21 28 16 28s-5.5-4-5.5-4S6.5 26 5 22s1.5-5.5 1.5-5.5S2.5 15 4 11s5.5-1.5 5.5-1.5S12 4 16 4Zm0 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" fill-rule="evenodd"/></svg>`,
  ring: `<svg viewBox="0 0 32 32" fill="currentColor"><circle cx="16" cy="5.5" r="2.6"/><circle cx="23.4" cy="8.6" r="2.6"/><circle cx="26.5" cy="16" r="2.6"/><circle cx="23.4" cy="23.4" r="2.6"/><circle cx="16" cy="26.5" r="2.6"/><circle cx="8.6" cy="23.4" r="2.6"/><circle cx="5.5" cy="16" r="2.6"/><circle cx="8.6" cy="8.6" r="2.6"/></svg>`,
  snow: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="16,12 19.5,14 19.5,18 16,20 12.5,18 12.5,14"/><line x1="16" y1="3.5" x2="16" y2="12"/><path d="M12.5 6.5L16 9.5L19.5 6.5"/><line x1="16" y1="20" x2="16" y2="28.5"/><path d="M12.5 25.5L16 22.5L19.5 25.5"/><g transform="rotate(60 16 16)"><line x1="16" y1="3.5" x2="16" y2="12"/><path d="M12.5 6.5L16 9.5L19.5 6.5"/><line x1="16" y1="20" x2="16" y2="28.5"/><path d="M12.5 25.5L16 22.5L19.5 25.5"/></g><g transform="rotate(120 16 16)"><line x1="16" y1="3.5" x2="16" y2="12"/><path d="M12.5 6.5L16 9.5L19.5 6.5"/><line x1="16" y1="20" x2="16" y2="28.5"/><path d="M12.5 25.5L16 22.5L19.5 25.5"/></g></svg>`,
  zero: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><ellipse cx="16" cy="16" rx="8" ry="11"/><line x1="7" y1="25" x2="25" y2="7"/></svg>`,
  bean: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><ellipse cx="16" cy="16" rx="8.5" ry="11.5" transform="rotate(22 16 16)"/><path d="M19 6.5c-4 5 0 11-5 19"/></svg>`,
};

// ---------------------------------------------------------------------------
// 4. Populate PDP Content & Gallery
// ---------------------------------------------------------------------------
const sealParts = (product.seal || '').split('•').map((s) => s.trim());

document.getElementById('pdpBadge').textContent = product.badge;
document.getElementById('pdpTitle').textContent = product.name;
document.getElementById('pdpSubtitle').textContent = product.subtitle;
document.getElementById('pdpVolume').textContent = product.volume;
document.getElementById('pdpBlurb').textContent = product.blurb;
document.getElementById('pdpSealMain').textContent = sealParts[0] || product.badge;
document.getElementById('pdpSealSub').textContent = sealParts[1] || 'MONSTER';
document.getElementById('pdpEditorialCopy').textContent = product.editorial;
document.getElementById('pdpServing').textContent = product.nutrition.serving;

// Gallery slides
const slides = [
  {
    key: 'studio',
    label: 'Can',
    html: `<img class="pdpSlide__studio" src="${product.studio}" alt="${product.name} ${product.volume}" />`,
  },
];
if (product.glb) {
  slides.push({
    key: '3d',
    label: '3D',
    html: `<canvas id="pdpCanCanvas" aria-label="Interactive 3D ${product.name} can — drag to spin"></canvas><span class="pdp3dHint">Drag to spin 360°</span>`,
  });
}
if (product.stickers?.length) {
  slides.push({
    key: 'art',
    label: 'Art',
    html: `<div class="pdpStickerGrid">${product.stickers.map((s, i) => `<img src="${s}" alt="${product.name} artwork ${i + 1}" loading="lazy" />`).join('')}</div>`,
  });
} else {
  slides.push({
    key: 'group',
    label: 'Ice',
    html: `<img class="pdpSlide__banner" src="./assets/lifestyle/collection/banner-cans.jpg" alt="All five Monster Energy flavors chilled in crushed ice" loading="lazy" />`,
  });
}

const slidesWrap = document.getElementById('pdpSlides');
const dotsWrap = document.getElementById('pdpDots');
slidesWrap.innerHTML = slides
  .map(
    (s, i) => `<div class="pdpSlide pdpSlide--${s.key} ${i === 0 ? 'is-active' : ''}" data-slide-idx="${i}">${s.html}</div>`
  )
  .join('');
dotsWrap.innerHTML = slides
  .map(
    (s, i) => `<button type="button" class="pdpDot ${i === 0 ? 'is-active' : ''}" role="tab" aria-selected="${i === 0}" aria-label="View image ${i + 1} of ${slides.length} (${s.label})" data-slide-dot="${i}"></button>`
  )
  .join('');

let activeSlide = 0;
let pdpViewer = null;

function ensure3DViewer() {
  if (pdpViewer || !product.glb) return;
  const canvas = document.getElementById('pdpCanCanvas');
  if (!canvas) return;
  pdpViewer = new HeroCanViewer(canvas, [product], { reducedMotion, initialFlavorId: product.id });
}

function goToSlide(idx) {
  activeSlide = (idx + slides.length) % slides.length;
  slidesWrap.querySelectorAll('.pdpSlide').forEach((el, i) => el.classList.toggle('is-active', i === activeSlide));
  dotsWrap.querySelectorAll('.pdpDot').forEach((el, i) => {
    const active = i === activeSlide;
    el.classList.toggle('is-active', active);
    el.setAttribute('aria-selected', String(active));
  });
  if (slides[activeSlide].key === '3d') {
    requestAnimationFrame(ensure3DViewer);
  }
}

document.getElementById('pdpPrev')?.addEventListener('click', () => goToSlide(activeSlide - 1));
document.getElementById('pdpNext')?.addEventListener('click', () => goToSlide(activeSlide + 1));
dotsWrap.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-slide-dot]');
  if (btn) goToSlide(Number(btn.dataset.slideDot));
});

// Pack selector (custom dropdown) & quantity stepper + dynamic Add-to-Cart button
const packBtn = document.getElementById('pdpPackBtn');
const packBtnLabel = document.getElementById('pdpPackBtnLabel');
const packMenu = document.getElementById('pdpPackMenu');
const qtyValEl = document.getElementById('pdpQtyVal');
const priceEl = document.getElementById('pdpPrice');
const addBtn = document.getElementById('pdpAddBtn');
const addLabel = document.getElementById('pdpAddLabel');

const unit12 = getPackUnitPrice(product, 12);
const unit24 = getPackUnitPrice(product, 24);
const ml = product.id === 'java-mean-bean' ? '443ml' : '473ml';
const packOptions =
  product.id === 'variety-pack'
    ? [
        { size: 12, label: `12-Can Case — $${unit12.toFixed(2)}`, tag: '' },
        { size: 24, label: `24-Can Case — $${unit24.toFixed(2)}`, tag: 'Save 5%' },
      ]
    : [
        { size: 12, label: `12 × ${ml} — $${unit12.toFixed(2)}`, tag: '' },
        { size: 24, label: `24 × ${ml} — $${unit24.toFixed(2)}`, tag: 'Save 5%' },
      ];

addBtn.style.setProperty('--btn-bg', product.accent);
addBtn.style.setProperty('--btn-ink', product.accentInk);
addBtn.style.setProperty('--btn-shadow', product.shadow);

let selectedPack = 12;
let selectedQty = 1;

function renderPackMenu() {
  packMenu.innerHTML = packOptions
    .map(
      (opt) => `
        <button type="button" class="pdpPackOption ${opt.size === selectedPack ? 'is-selected' : ''}" role="option" aria-selected="${opt.size === selectedPack}" data-pack-val="${opt.size}">
          <span>${opt.label}</span>
          ${opt.tag ? `<span class="pdpPackOption__tag">${opt.tag}</span>` : ''}
        </button>`
    )
    .join('');
}

function closePackMenu() {
  packMenu.hidden = true;
  packBtn.setAttribute('aria-expanded', 'false');
}

function syncPurchaseUI() {
  const unit = getPackUnitPrice(product, selectedPack);
  const total = unit * selectedQty;
  const activeOpt = packOptions.find((o) => o.size === selectedPack) || packOptions[0];
  packBtnLabel.textContent = activeOpt.label;
  qtyValEl.textContent = String(selectedQty);
  priceEl.textContent = `$${unit.toFixed(2)}`;
  addLabel.textContent = `Add to cart — $${total.toFixed(2)}`;
  renderPackMenu();
}

packBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const willOpen = packMenu.hidden;
  packMenu.hidden = !willOpen;
  packBtn.setAttribute('aria-expanded', String(willOpen));
});
packMenu.addEventListener('click', (e) => {
  const opt = e.target.closest('[data-pack-val]');
  if (!opt) return;
  selectedPack = Number(opt.dataset.packVal);
  closePackMenu();
  syncPurchaseUI();
});
document.addEventListener('click', (e) => {
  if (!packMenu.hidden && !e.target.closest('.pdpPackSelectWrap')) closePackMenu();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !packMenu.hidden) closePackMenu();
});
document.getElementById('pdpQtyDec')?.addEventListener('click', () => {
  selectedQty = Math.max(1, selectedQty - 1);
  syncPurchaseUI();
});
document.getElementById('pdpQtyInc')?.addEventListener('click', () => {
  selectedQty = Math.min(12, selectedQty + 1);
  syncPurchaseUI();
});
addBtn.addEventListener('click', () => {
  addToCart(product.id, selectedQty, selectedPack);
  showToast(`Added ${selectedQty} × ${product.name} (${selectedPack}-pack) to cart`);
  document.getElementById('cartOpenBtn')?.click();
});
syncPurchaseUI();

// Benefit Icons Row
document.getElementById('pdpIcons').innerHTML = product.benefits
  .map(
    (b) => `
      <div class="pdpIconItem">
        ${BENEFIT_SVGS[b.icon] || BENEFIT_SVGS.bolt}
        <span>${b.label}</span>
      </div>`
  )
  .join('');

// Ingredients Checklist
document.getElementById('pdpIngredientList').innerHTML = product.ingredients
  .map(
    (item) => `
      <li class="ingredientRow">
        <span>${item}</span>
        <span class="ingredientCheck" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4l3 3 6.6-6.8"/></svg>
        </span>
      </li>`
  )
  .join('');

// Artwork Split Card
const artCard = document.getElementById('pdpArtCard');
if (product.stickers?.length) {
  artCard.innerHTML = `<img class="pdpArtHero" src="${product.stickers[0]}" alt="${product.name} illustration" />`;
} else {
  artCard.innerHTML = `<img class="pdpArtHero" src="${product.studio}" alt="${product.name}" />`;
}

// Nutrition Facts Table
document.getElementById('pdpNutritionBody').innerHTML = product.nutrition.rows
  .map(([label, amount, dv]) => `<tr><td>${label}</td><td>${amount}</td><td>${dv}</td></tr>`)
  .join('');

// Related Products Carousel (all other 5 flavors linking to their own PDP)
const others = PRODUCTS.filter((p) => p.id !== product.id);
const relTrack = document.getElementById('pdpRelatedTrack');
relTrack.innerHTML = others
  .map(
    (p) => `
      <article class="relCard" style="background:${p.bg};color:${p.cardInk};">
        <a class="relCard__link" href="./product.html?id=${p.id}" data-nav-page>
          <h3 class="titreProduit" style="margin:0;color:${p.cardInk};">${p.name}</h3>
          <div class="relCard__imgWrap">
            <img src="${p.studio}" alt="${p.name}" loading="lazy" />
          </div>
        </a>
        <button type="button" class="relCard__add" data-quick-add="${p.id}">
          Add to cart • $${p.price.toFixed(2)}
        </button>
      </article>`
  )
  .join('');

// ---------------------------------------------------------------------------
// 5. Scroll Choreography
// ---------------------------------------------------------------------------
if (!reducedMotion) {
  const curvedTextPath = document.getElementById('pdpCurvedTextPath');
  if (curvedTextPath) {
    gsap.fromTo(
      curvedTextPath,
      { attr: { startOffset: '55%' } },
      {
        attr: { startOffset: '45%' },
        ease: 'none',
        scrollTrigger: { trigger: '.pdpMarqueeWrap', start: 'top bottom', end: 'bottom top', scrub: 0.7 },
      }
    );
  }

  gsap.from('.ingredientRow', {
    y: 18,
    opacity: 0,
    duration: 0.36,
    stagger: 0.04,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '.ingredientList', start: 'top 88%', once: true },
  });
}

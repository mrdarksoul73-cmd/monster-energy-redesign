import { PRODUCTS } from './data.js';
import { addToCart, renderCartUI, onCartChange, setCartQty, removeFromCart, getCart } from './cart.js';

let toastTimer = null;
const CURTAIN_KEY = 'monster-curtain-exit';

export function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2600);
}

export function navigateWithCurtain(href) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const curtain = document.getElementById('transition');
  if (!curtain || reducedMotion) {
    window.location.href = href;
    return;
  }
  try { sessionStorage.setItem(CURTAIN_KEY, '1'); } catch {}
  curtain.classList.remove('is-leaving');
  void curtain.offsetWidth;
  curtain.classList.add('is-entering');
  // Navigate strictly after 0.36s curtainIn finishes covering 100% of viewport
  setTimeout(() => {
    window.location.href = href;
  }, 420);
}

function playCurtainExitIfNeeded() {
  let shouldExit = false;
  try {
    if (sessionStorage.getItem(CURTAIN_KEY) === '1') {
      sessionStorage.removeItem(CURTAIN_KEY);
      shouldExit = true;
    }
  } catch {}
  const curtain = document.getElementById('transition');
  if (!shouldExit || !curtain) {
    document.documentElement.classList.remove('curtain-hold');
    return;
  }
  // Keep curtain opaque through first frame, then wipe smoothly off bottom
  requestAnimationFrame(() => {
    curtain.classList.add('is-leaving');
    document.documentElement.classList.remove('curtain-hold');
    curtain.addEventListener('animationend', () => curtain.classList.remove('is-leaving'), { once: true });
  });
}

// Clean temporary inline SVG art for the 4 Learn mega-menu cards (swappable later via menu/)
const LEARN_CARDS = [
  {
    label: 'Points of sale',
    bg: '#acd084',
    note: 'Store locator page — coming next!',
    svg: `<svg viewBox="0 0 160 160" fill="none">
      <ellipse cx="80" cy="132" rx="44" ry="8" fill="#0e0e0e" opacity="0.22"/>
      <g transform="translate(22,42)">
        <path d="M22 0C10 0 0 10 0 22c0 17 22 44 22 44s22-27 22-44C44 10 34 0 22 0Z" fill="#fff" stroke="#0e0e0e" stroke-width="4"/>
        <circle cx="22" cy="22" r="8" fill="#acd084" stroke="#0e0e0e" stroke-width="3.5"/>
      </g>
      <g transform="translate(94,42)">
        <path d="M22 0C10 0 0 10 0 22c0 17 22 44 22 44s22-27 22-44C44 10 34 0 22 0Z" fill="#fff" stroke="#0e0e0e" stroke-width="4"/>
        <circle cx="22" cy="22" r="8" fill="#acd084" stroke="#0e0e0e" stroke-width="3.5"/>
      </g>
      <g transform="translate(52,18)">
        <path d="M28 0C12 0 0 12 0 28c0 24 28 60 28 60s28-36 28-60C56 12 44 0 28 0Z" fill="#ffd372" stroke="#0e0e0e" stroke-width="4.5"/>
        <circle cx="28" cy="28" r="11" fill="#f15b40" stroke="#0e0e0e" stroke-width="4"/>
      </g>
    </svg>`,
  },
  {
    label: 'Ingredients',
    bg: '#ffd372',
    href: './ingredients.html',
    svg: `<svg viewBox="0 0 160 160" fill="none">
      <ellipse cx="80" cy="134" rx="34" ry="6" fill="#0e0e0e" opacity="0.22"/>
      <path d="M80 132V30" stroke="#195e1c" stroke-width="7" stroke-linecap="round"/>
      <path d="M80 94C58 94 34 78 30 56c22-4 46 12 50 38Z" fill="#195e1c" stroke="#0e0e0e" stroke-width="3.5"/>
      <path d="M80 94C102 94 126 78 130 56c-22-4-46 12-50 38Z" fill="#195e1c" stroke="#0e0e0e" stroke-width="3.5"/>
      <path d="M80 54C64 38 64 20 80 12c16 8 16 26 0 42Z" fill="#95d600" stroke="#0e0e0e" stroke-width="3.5"/>
      <circle cx="68" cy="84" r="14" fill="#d62865" stroke="#0e0e0e" stroke-width="3.5"/>
      <circle cx="94" cy="70" r="13" fill="#d62865" stroke="#0e0e0e" stroke-width="3.5"/>
      <circle cx="80" cy="108" r="12" fill="#3c2216" stroke="#0e0e0e" stroke-width="3.5"/>
      <path d="M26 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill="#fff" stroke="#0e0e0e" stroke-width="2.5"/>
      <path d="M132 96l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#fff" stroke="#0e0e0e" stroke-width="2.5"/>
    </svg>`,
  },
  {
    label: 'FAQ',
    bg: '#88c1f8',
    href: './faq.html',
    svg: `<svg viewBox="0 0 160 160" fill="none">
      <rect x="34" y="54" width="96" height="68" rx="18" fill="#2b3d73"/>
      <path d="M52 120l-6 20 26-20Z" fill="#2b3d73"/>
      <rect x="28" y="48" width="96" height="68" rx="18" fill="#f6b1cf" stroke="#0e0e0e" stroke-width="4"/>
      <path d="M46 114l-6 20 26-20Z" fill="#f6b1cf" stroke="#0e0e0e" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="60" cy="36" r="14" fill="#fff" stroke="#0e0e0e" stroke-width="3.5"/>
      <circle cx="62" cy="38" r="6" fill="#0e0e0e"/>
      <circle cx="88" cy="36" r="14" fill="#fff" stroke="#0e0e0e" stroke-width="3.5"/>
      <circle cx="86" cy="38" r="6" fill="#0e0e0e"/>
      <text x="76" y="100" text-anchor="middle" font-family="Satoshi, sans-serif" font-weight="500" font-size="52" fill="#fff" stroke="#0e0e0e" stroke-width="2">?</text>
      <path d="M132 18l5 15 15-4-10 12 10 12-15-4-5 15-5-15-15 4 10-12-10-12 15 4Z" fill="#2b3d73"/>
    </svg>`,
  },
  {
    label: 'Contact',
    bg: '#f6b1cf',
    href: './contact.html',
    svg: `<svg viewBox="0 0 160 160" fill="none">
      <path d="M68 122v22M88 122v22M60 144h16M80 144h16" stroke="#e72f63" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="82" cy="90" rx="34" ry="30" fill="#2b3d73" stroke="#0e0e0e" stroke-width="4"/>
      <circle cx="66" cy="52" r="16" fill="#88c1f8" stroke="#0e0e0e" stroke-width="4"/>
      <path d="M51 50l-18 4 18 8Z" fill="#ffd372" stroke="#0e0e0e" stroke-width="3.5"/>
      <circle cx="62" cy="49" r="3.2" fill="#0e0e0e"/>
      <rect x="20" y="34" width="24" height="17" rx="2" transform="rotate(-18 20 34)" fill="#fff" stroke="#0e0e0e" stroke-width="3"/>
      <path d="M22 36l12 8 10-10" stroke="#0e0e0e" stroke-width="2.5" fill="none"/>
      <rect x="64" y="84" width="42" height="30" rx="5" fill="#e72f63" stroke="#0e0e0e" stroke-width="3.5"/>
      <path d="M64 94h42" stroke="#fff" stroke-width="4"/>
    </svg>`,
  },
];

export function initShell({ setLenisLocked, onSelectFlavor } = {}) {
  playCurtainExitIfNeeded();
  const shopBtn = document.getElementById('shopMenuBtn');
  const learnBtn = document.getElementById('learnMenuBtn');
  const shopMenu = document.getElementById('shopMenu');
  const learnMenu = document.getElementById('learnMenu');
  const shopOverlay = document.getElementById('shopOverlay');
  const learnOverlay = document.getElementById('learnOverlay');
  const cartOpenBtn = document.getElementById('cartOpenBtn');
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const pinkBackdrop = document.getElementById('pinkBackdrop');
  const creditsBtn = document.getElementById('creditsOpenBtn');
  const creditsCloseBtn = document.getElementById('creditsCloseBtn');
  const creditsModal = document.getElementById('creditsModal');
  const mobileOpenBtn = document.getElementById('mobileMenuBtn');
  const mobileCloseBtn = document.getElementById('mobileCloseBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  // Populate Shop Mega-Menu Cards
  const shopGrid = document.getElementById('shopMenuGrid');
  if (shopGrid) {
    shopGrid.innerHTML = PRODUCTS.map((p) => `
      <button type="button" class="menuCard" style="border:0;background:transparent;padding:0;text-align:left;cursor:pointer;" data-menu-flavor="${p.id}">
        <div class="menuCard__frame" style="background:${p.bg}">
          <img src="${p.studio}" alt="${p.name}" loading="lazy" />
        </div>
        <div class="menuCard__title">${p.name}</div>
        <div class="menuCard__meta">$${p.price.toFixed(2)} • ${p.packCount}-pack</div>
      </button>`).join('');
  }

  // Populate Learn Mega-Menu Cards
  const learnGrid = document.getElementById('learnMenuGrid');
  if (learnGrid) {
    learnGrid.innerHTML = LEARN_CARDS.map((c) =>
      c.href
        ? `<a class="learnCard" href="${c.href}" data-nav-page style="display:block;color:inherit;text-decoration:none;">
            <div class="learnCard__frame" style="background:${c.bg}">${c.svg}</div>
            <div class="learnCard__label">${c.label}</div>
          </a>`
        : `<button type="button" class="learnCard" style="border:0;background:transparent;padding:0;text-align:left;cursor:pointer;" data-learn-note="${c.note}">
            <div class="learnCard__frame" style="background:${c.bg}">${c.svg}</div>
            <div class="learnCard__label">${c.label}</div>
          </button>`
    ).join('');
  }

  // Populate Mobile Drawer Flavor Grid
  const mobileFlavors = document.getElementById('mobileFlavors');
  if (mobileFlavors) {
    mobileFlavors.innerHTML = PRODUCTS.map((p) => `
      <button type="button" class="menuMobile__flavorCard" style="background:${p.bg};color:${p.cardInk};cursor:pointer;" data-menu-flavor="${p.id}">
        <img src="${p.studio}" alt="${p.name}" loading="lazy" />
        <span>${p.shortName}</span>
      </button>`).join('');
  }

  function closeMenus() {
    shopMenu?.classList.remove('is-open');
    learnMenu?.classList.remove('is-open');
    shopOverlay?.classList.remove('is-open');
    learnOverlay?.classList.remove('is-open');
    shopBtn?.setAttribute('aria-expanded', 'false');
    learnBtn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  function closeAllOverlays() {
    closeMenus();
    cartDrawer?.classList.remove('is-open');
    creditsModal?.classList.remove('is-open');
    pinkBackdrop?.classList.remove('is-open');
    mobileMenu?.classList.remove('is-open');
    setLenisLocked?.(false);
  }

  function toggleMenu(which) {
    const isShop = which === 'shop';
    const menu = isShop ? shopMenu : learnMenu;
    const willOpen = !menu.classList.contains('is-open');
    closeAllOverlays();
    if (willOpen) {
      menu.classList.add('is-open');
      (isShop ? shopOverlay : learnOverlay).classList.add('is-open');
      (isShop ? shopBtn : learnBtn).setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      setLenisLocked?.(true);
    }
  }

  function openCart() {
    closeAllOverlays();
    renderCartUI(getCart());
    cartDrawer?.classList.add('is-open');
    pinkBackdrop?.classList.add('is-open');
    setLenisLocked?.(true);
  }

  function openCredits() {
    closeAllOverlays();
    creditsModal?.classList.add('is-open');
    pinkBackdrop?.classList.add('is-open');
    setLenisLocked?.(true);
  }

  shopBtn?.addEventListener('click', () => toggleMenu('shop'));
  learnBtn?.addEventListener('click', () => toggleMenu('learn'));
  shopOverlay?.addEventListener('click', closeAllOverlays);
  learnOverlay?.addEventListener('click', closeAllOverlays);

  cartOpenBtn?.addEventListener('click', openCart);
  cartCloseBtn?.addEventListener('click', closeAllOverlays);

  creditsBtn?.addEventListener('click', openCredits);
  creditsCloseBtn?.addEventListener('click', closeAllOverlays);
  pinkBackdrop?.addEventListener('click', closeAllOverlays);

  mobileOpenBtn?.addEventListener('click', () => {
    closeAllOverlays();
    mobileMenu?.classList.add('is-open');
    setLenisLocked?.(true);
  });
  mobileCloseBtn?.addEventListener('click', closeAllOverlays);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllOverlays();
  });

  // Global delegated actions (quick-add, menu flavor jump, cart qty, stub links)
  document.addEventListener('click', (e) => {
    const navLink = e.target.closest('a[data-nav-page]');
    if (navLink) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const href = navLink.getAttribute('href');
      if (href && !href.startsWith('#')) {
        e.preventDefault();
        // Do NOT close overlays before curtainIn completes — prevents hero flashing underneath
        navigateWithCurtain(href);
        return;
      }
    }

    const qAdd = e.target.closest('[data-quick-add]');
    if (qAdd) {
      const id = qAdd.getAttribute('data-quick-add');
      addToCart(id, 1);
      const p = PRODUCTS.find((x) => x.id === id);
      showToast(`Added ${p?.name || 'item'} to cart`);
      openCart();
      return;
    }

    const mf = e.target.closest('[data-menu-flavor]');
    if (mf) {
      const id = mf.getAttribute('data-menu-flavor');
      if (onSelectFlavor) {
        closeAllOverlays();
        onSelectFlavor(id);
      } else {
        // From any other page (including 3D homepage), route straight to that can on shop.html
        navigateWithCurtain(`./shop.html?product=${encodeURIComponent(id)}`);
      }
      return;
    }

    const ln = e.target.closest('[data-learn-note]');
    if (ln) {
      closeAllOverlays();
      showToast(ln.getAttribute('data-learn-note'));
      return;
    }

    const stepBtn = e.target.closest('[data-qty-step]');
    if (stepBtn) {
      const id = stepBtn.getAttribute('data-id');
      const pack = Number(stepBtn.getAttribute('data-pack') || 12);
      const cadence = stepBtn.getAttribute('data-cadence') || null;
      const delta = Number(stepBtn.getAttribute('data-qty-step'));
      const cur = getCart().find((i) => i.id === id && (i.pack || 12) === pack && (i.cadence || null) === cadence);
      if (cur) setCartQty(id, cur.qty + delta, pack, cadence);
      return;
    }

    const rmBtn = e.target.closest('[data-remove-id]');
    if (rmBtn) {
      const pack = Number(rmBtn.getAttribute('data-pack') || 12);
      const cadence = rmBtn.getAttribute('data-cadence') || null;
      removeFromCart(rmBtn.getAttribute('data-remove-id'), pack, cadence);
      return;
    }

    const stub = e.target.closest('[data-stub]');
    if (stub) {
      e.preventDefault();
      closeAllOverlays();
      showToast(stub.getAttribute('data-stub'));
    }
  });

  document.getElementById('cartPayBtn')?.addEventListener('click', () => {
    showToast('Portfolio demo — checkout simulated!');
  });

  const accountBtn = document.getElementById('accountBtn');
  if (accountBtn) {
    try {
      const saved = JSON.parse(localStorage.getItem('monster_yebramate_account_v1') || 'null');
      if (saved && saved.email) {
        accountBtn.classList.add('is-signed-in');
        accountBtn.setAttribute('aria-label', `Account (${saved.name || saved.email})`);
      }
    } catch {}
    accountBtn.addEventListener('click', () => {
      if (window.location.pathname.endsWith('/account.html') || window.location.pathname.endsWith('/account')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      navigateWithCurtain('./account.html');
    });
  }

  document.getElementById('backToTopBtn')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Wire cart live rendering
  onCartChange(renderCartUI);
  renderCartUI(getCart());

  return { openCart, closeAllOverlays };
}

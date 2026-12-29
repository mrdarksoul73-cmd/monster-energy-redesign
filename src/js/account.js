import Lenis from 'lenis';
import { HERO_FLAVORS, getProductById } from './data.js';
import { addToCart, getCart, getCartSummary, getPackLabel, getPackUnitPrice, onCartChange } from './cart.js';
import { initShell, showToast } from './header.js';

const ACCOUNT_KEY = 'monster_yebramate_account_v1';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis = reducedMotion
  ? null
  : new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

if (lenis) {
  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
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

const shell = initShell({ setLenisLocked });

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

function saveProfile(profile) {
  try {
    if (profile) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(profile));
    else localStorage.removeItem(ACCOUNT_KEY);
  } catch {}
  syncHeaderDot(profile);
}

function syncHeaderDot(profile) {
  const btn = document.getElementById('accountBtn');
  if (!btn) return;
  btn.classList.toggle('is-signed-in', Boolean(profile));
  btn.setAttribute('aria-label', profile ? `Account (${profile.name || profile.email})` : 'Account');
}

const authSection = document.getElementById('authSection');
const dashSection = document.getElementById('dashSection');
const accountLead = document.getElementById('accountLead');
const authForm = document.getElementById('authForm');
const authName = document.getElementById('authName');
const authEmail = document.getElementById('authEmail');
const authError = document.getElementById('authError');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const acctAvatar = document.getElementById('acctAvatar');
const acctGreeting = document.getElementById('acctGreeting');
const acctEmailText = document.getElementById('acctEmailText');
const favShowcase = document.getElementById('favShowcase');
const favPicker = document.getElementById('favPicker');
const acctCartBadge = document.getElementById('acctCartBadge');
const acctCartList = document.getElementById('acctCartList');
const acctSubList = document.getElementById('acctSubList');
const editName = document.getElementById('editName');
const editNote = document.getElementById('editNote');

let authMode = 'signin';

document.querySelectorAll('[data-auth-mode]').forEach((tab) => {
  tab.addEventListener('click', () => {
    authMode = tab.getAttribute('data-auth-mode');
    document.querySelectorAll('[data-auth-mode]').forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    const span = authSubmitBtn.querySelector('span');
    if (span) span.textContent = authMode === 'create' ? 'Create demo account →' : 'Enter demo account →';
    authError.textContent = '';
  });
});

function renderFavorite(profile) {
  const fav = getProductById(profile.favoriteFlavor || 'white-monster');
  const fg = fav.isDark ? '#fef7e6' : '#0e0e0e';
  favShowcase.style.background = fav.bg;
  favShowcase.style.color = fg;
  favShowcase.innerHTML = `
    <img src="${fav.studio}" alt="${esc(fav.name)}" />
    <div>
      <p class="favShowcase__name">${esc(fav.name)}</p>
      <p class="favShowcase__meta">${esc(fav.caffeine)} caffeine • ${esc(fav.sugar)} • $${fav.price.toFixed(2)}</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="acctPillBtn" id="favAddBtn">Add 12-pack</button>
        <a class="acctPillBtn" href="./product.html?id=${encodeURIComponent(fav.id)}" data-nav-page>Details →</a>
      </div>
    </div>`;

  document.getElementById('favAddBtn')?.addEventListener('click', () => {
    addToCart(fav.id, 1, 12, null);
    showToast(`Added ${fav.name} 12-pack to cart`);
    shell.openCart();
  });

  favPicker.innerHTML = HERO_FLAVORS.map(
    (p) => `
      <button type="button" class="favPickBtn${p.id === fav.id ? ' is-active' : ''}" data-pick-fav="${p.id}">
        <span class="favDot" style="background:${p.accent};"></span>
        ${esc(p.shortName)}
      </button>`
  ).join('');

  favPicker.querySelectorAll('[data-pick-fav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cur = loadProfile();
      if (!cur) return;
      cur.favoriteFlavor = btn.getAttribute('data-pick-fav');
      saveProfile(cur);
      renderFavorite(cur);
      showToast(`Pinned ${getProductById(cur.favoriteFlavor).shortName}`);
    });
  });
}

function renderCartAndSubs(items = getCart()) {
  const { count, subtotal } = getCartSummary(items);
  acctCartBadge.textContent = `${count} ${count === 1 ? 'item' : 'items'} • $${subtotal.toFixed(2)}`;

  if (items.length === 0) {
    acctCartList.innerHTML = `<p class="acctEmpty">Your cart is empty right now. Add any 12-can case to unlock free shipping.</p>`;
  } else {
    acctCartList.innerHTML = `
      <div class="acctList">
        ${items
          .slice(0, 4)
          .map((item) => {
            const p = getProductById(item.id);
            const pack = item.pack || 12;
            const unit = getPackUnitPrice(p, pack, item.cadence || null);
            return `
              <div class="acctListRow">
                <div>
                  <strong>${esc(p.name)} × ${item.qty}</strong>
                  <span class="acctListRow__sub">${esc(getPackLabel(p, pack, item.cadence || null))}</span>
                </div>
                <strong>$${(unit * item.qty).toFixed(2)}</strong>
              </div>`;
          })
          .join('')}
      </div>`;
  }

  const subs = items.filter((i) => Boolean(i.cadence));
  if (subs.length === 0) {
    acctSubList.innerHTML = `<p class="acctEmpty">No recurring drops in your cart yet. Set up a cadence to save 10% on every case.</p>`;
  } else {
    acctSubList.innerHTML = `
      <div class="acctList">
        ${subs
          .map((item) => {
            const p = getProductById(item.id);
            const pack = item.pack || 12;
            const unit = getPackUnitPrice(p, pack, item.cadence);
            return `
              <div class="acctListRow">
                <div>
                  <strong>${esc(p.name)} (${pack}-pack)</strong>
                  <span class="acctListRow__sub">${esc(item.cadence)} • −10% applied</span>
                </div>
                <strong>$${(unit * item.qty).toFixed(2)}</strong>
              </div>`;
          })
          .join('')}
      </div>`;
  }
}

function renderView() {
  const profile = loadProfile();
  syncHeaderDot(profile);
  if (!profile) {
    authSection.hidden = false;
    dashSection.hidden = true;
    accountLead.textContent = 'Pin your go-to can, track your cart and −10% recurring drops, and test the member flow — no password needed.';
    lenis?.resize();
    return;
  }

  const first = (profile.name || profile.email.split('@')[0] || 'Member').trim().split(/\s+/)[0];
  acctAvatar.textContent = first.charAt(0).toUpperCase();
  acctGreeting.textContent = `Hey, ${first}.`;
  acctEmailText.textContent = profile.email;
  editName.value = profile.name || first;
  editNote.value = profile.note || '';
  accountLead.textContent = 'Your local demo hub — synced live with your browser cart and recurring drops.';

  renderFavorite(profile);
  renderCartAndSubs(getCart());

  authSection.hidden = true;
  dashSection.hidden = false;
  lenis?.resize();
}

authForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = authEmail.value.trim();
  const rawName = authName.value.trim();
  authError.textContent = '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    authError.textContent = 'Enter a valid email address for your local demo profile.';
    return;
  }
  const existing = loadProfile();
  const name = rawName || (existing?.email === email ? existing.name : email.split('@')[0]);
  saveProfile({
    name,
    email,
    note: existing?.email === email ? existing.note || '' : '',
    favoriteFlavor: existing?.favoriteFlavor || 'white-monster',
  });
  showToast(authMode === 'create' ? 'Demo profile created locally' : 'Signed into demo profile');
  renderView();
});

document.getElementById('demoLoginBtn')?.addEventListener('click', () => {
  saveProfile({
    name: 'Demo Member',
    email: 'demo@firstpage-studio.example',
    note: 'Leave near the porch cooler',
    favoriteFlavor: 'white-monster',
  });
  showToast('Signed in as Demo Member');
  renderView();
});

document.getElementById('acctOpenCartBtn')?.addEventListener('click', () => shell.openCart());

document.getElementById('acctSettingsForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const cur = loadProfile();
  if (!cur) return;
  const nextName = editName.value.trim();
  if (!nextName) {
    showToast('Display name cannot be empty');
    return;
  }
  cur.name = nextName;
  cur.note = editNote.value.trim();
  saveProfile(cur);
  showToast('Profile saved locally');
  renderView();
});

document.getElementById('signOutBtn')?.addEventListener('click', () => {
  saveProfile(null);
  showToast('Signed out of local demo profile');
  renderView();
});

document.getElementById('clearDemoBtn')?.addEventListener('click', () => {
  saveProfile(null);
  authName.value = '';
  authEmail.value = '';
  showToast('Local demo profile cleared');
  renderView();
});

onCartChange((items) => {
  if (loadProfile()) renderCartAndSubs(items);
});

renderView();

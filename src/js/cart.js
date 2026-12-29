import { getProductById } from './data.js';

const STORAGE_KEY = 'monster_yebramate_cart_v1';
let listeners = [];

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* ignore storage errors */
  }
}

export function getCart() {
  return loadCart();
}

export function onCartChange(fn) {
  listeners.push(fn);
}

function emit(items) {
  saveCart(items);
  listeners.forEach((fn) => fn(items));
}

export function getPackUnitPrice(product, packSize = 12) {
  if (packSize === 24) return +(product.price * 2 * 0.95).toFixed(2);
  return product.price;
}

export function getPackLabel(product, packSize = 12) {
  if (packSize === 24) {
    return product.id === 'variety-pack' ? '24-Can Case (Save 5%)' : `24 x ${product.id === 'java-mean-bean' ? '443ml' : '473ml'} (Save 5%)`;
  }
  return product.packLabel;
}

export function addToCart(productId, qty = 1, packSize = 12) {
  const items = loadCart();
  const existing = items.find((i) => i.id === productId && (i.pack || 12) === packSize);
  if (existing) {
    existing.qty += qty;
  } else {
    items.push({ id: productId, qty, pack: packSize });
  }
  emit(items);
  return items;
}

export function setCartQty(productId, qty, packSize = 12) {
  let items = loadCart();
  if (qty <= 0) {
    items = items.filter((i) => !(i.id === productId && (i.pack || 12) === packSize));
  } else {
    const found = items.find((i) => i.id === productId && (i.pack || 12) === packSize);
    if (found) found.qty = qty;
  }
  emit(items);
  return items;
}

export function removeFromCart(productId, packSize = 12) {
  const items = loadCart().filter((i) => !(i.id === productId && (i.pack || 12) === packSize));
  emit(items);
  return items;
}

export function clearCart() {
  emit([]);
}

export function getCartSummary(items = loadCart()) {
  let count = 0;
  let subtotal = 0;
  for (const item of items) {
    const p = getProductById(item.id);
    const pack = item.pack || 12;
    count += item.qty;
    subtotal += getPackUnitPrice(p, pack) * item.qty;
  }
  return { count, subtotal };
}

export function renderCartUI(items = loadCart()) {
  const badges = document.querySelectorAll('.pastille');
  const listEl = document.getElementById('cartItems');
  const footEl = document.getElementById('cartFoot');
  const subEl = document.getElementById('cartSubtotal');

  const { count, subtotal } = getCartSummary(items);
  badges.forEach((b) => {
    b.textContent = String(count);
    b.dataset.count = String(count);
  });

  if (!listEl || !footEl || !subEl) return;

  if (items.length === 0) {
    listEl.innerHTML = `
      <div class="cartEmpty">
        <div class="h6">Your fridge is empty</div>
        <p>Pick a flavor or grab the 12-can Variety Pack to get rolling.</p>
        <button class="btnOmbre btnOmbre--sm" type="button" data-quick-add="og-monster">
          <span>Add OG Monster ($29.99)</span>
        </button>
      </div>`;
    footEl.style.display = 'none';
    return;
  }

  footEl.style.display = 'block';
  subEl.textContent = `$${subtotal.toFixed(2)}`;
  listEl.innerHTML = items
    .map((item) => {
      const p = getProductById(item.id);
      const pack = item.pack || 12;
      const unitPrice = getPackUnitPrice(p, pack);
      const packLbl = getPackLabel(p, pack);
      return `
        <div class="cartItem" data-id="${p.id}" data-pack="${pack}">
          <div class="cartItem__thumb" style="background:${p.bg}">
            <img src="${p.studio}" alt="${p.name}" loading="lazy" />
            <span class="cartItem__packBadge">${pack}</span>
          </div>
          <div>
            <div class="cartItem__name">${p.name}</div>
            <div class="cartItem__pack">${packLbl}</div>
            <div class="qtyStepper">
              <button type="button" aria-label="Decrease quantity" data-qty-step="-1" data-id="${p.id}" data-pack="${pack}">−</button>
              <span>${item.qty}</span>
              <button type="button" aria-label="Increase quantity" data-qty-step="1" data-id="${p.id}" data-pack="${pack}">+</button>
            </div>
          </div>
          <div class="cartItem__right">
            <button type="button" class="cartItem__rm" aria-label="Remove ${p.name}" data-remove-id="${p.id}" data-pack="${pack}">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3l10 10M13 3L3 13"/></svg>
            </button>
            <div class="cartItem__price">${unitPrice.toFixed(2)}$ × ${item.qty}</div>
          </div>
        </div>`;
    })
    .join('');
}

import Lenis from 'lenis';
import { HERO_FLAVORS } from './data.js';
import { initShell } from './header.js';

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

initShell({ setLenisLocked });

// Sample city hubs (stylized coordinates for editorial US map)
const HUBS = [
  { id: 'seattle', label: 'Seattle', x: 98, y: 78 },
  { id: 'la', label: 'Los Angeles', x: 114, y: 244 },
  { id: 'austin', label: 'Austin', x: 316, y: 296 },
  { id: 'chicago', label: 'Chicago', x: 426, y: 150 },
  { id: 'nyc', label: 'New York', x: 544, y: 136 },
];

// Clearly marked sample/demo stockists (no fabricated street numbers)
const STORES = [
  {
    id: 'sea-1',
    cityId: 'seattle',
    city: 'Seattle, WA',
    district: 'Capitol Hill',
    name: 'Pine Market & Cold Bar',
    type: 'Grocery',
    hours: 'Daily • 7 AM – 10 PM',
    flavors: ['og-monster', 'white-monster', 'ultra-rosa', 'java-mean-bean', 'ultra-red'],
  },
  {
    id: 'sea-2',
    cityId: 'seattle',
    city: 'Seattle, WA',
    district: 'Ballard',
    name: 'North Dock Espresso Mart',
    type: 'Coffee Shop',
    hours: 'Daily • 6 AM – 6 PM',
    flavors: ['java-mean-bean', 'white-monster'],
  },
  {
    id: 'la-1',
    cityId: 'la',
    city: 'Los Angeles, CA',
    district: 'Silver Lake',
    name: 'Sunset Bodega & Ice',
    type: 'Convenience',
    hours: 'Daily • 6 AM – 12 AM',
    flavors: ['og-monster', 'white-monster', 'ultra-rosa', 'ultra-red'],
  },
  {
    id: 'la-2',
    cityId: 'la',
    city: 'Los Angeles, CA',
    district: 'Venice Beach',
    name: 'Boardwalk Barbell Club',
    type: 'Gym & Fitness',
    hours: 'Mon–Sun • 5 AM – 11 PM',
    flavors: ['white-monster', 'ultra-rosa', 'ultra-red'],
  },
  {
    id: 'aus-1',
    cityId: 'austin',
    city: 'Austin, TX',
    district: 'South Congress',
    name: 'Congress Corner Grocer',
    type: 'Grocery',
    hours: 'Daily • 7 AM – 11 PM',
    flavors: ['og-monster', 'white-monster', 'ultra-rosa', 'java-mean-bean', 'ultra-red'],
  },
  {
    id: 'aus-2',
    cityId: 'austin',
    city: 'Austin, TX',
    district: 'East Austin',
    name: 'Redline Fuel & Grab',
    type: 'Convenience',
    hours: 'Open 24 hours',
    flavors: ['og-monster', 'java-mean-bean', 'ultra-red'],
  },
  {
    id: 'chi-1',
    cityId: 'chicago',
    city: 'Chicago, IL',
    district: 'Wicker Park',
    name: 'Milwaukee Ave Pantry',
    type: 'Grocery',
    hours: 'Daily • 7 AM – 10 PM',
    flavors: ['og-monster', 'white-monster', 'ultra-rosa', 'java-mean-bean'],
  },
  {
    id: 'chi-2',
    cityId: 'chicago',
    city: 'Chicago, IL',
    district: 'West Loop',
    name: 'Foundry Training Lab',
    type: 'Gym & Fitness',
    hours: 'Mon–Sun • 5 AM – 10 PM',
    flavors: ['white-monster', 'ultra-red'],
  },
  {
    id: 'nyc-1',
    cityId: 'nyc',
    city: 'New York, NY',
    district: 'SoHo',
    name: 'Mercer Street Mini-Mart',
    type: 'Convenience',
    hours: 'Daily • 6 AM – 12 AM',
    flavors: ['og-monster', 'white-monster', 'ultra-rosa', 'java-mean-bean', 'ultra-red'],
  },
  {
    id: 'nyc-2',
    cityId: 'nyc',
    city: 'New York, NY',
    district: 'Williamsburg',
    name: 'Bedford Roast & Chill',
    type: 'Coffee Shop',
    hours: 'Daily • 7 AM – 7 PM',
    flavors: ['java-mean-bean', 'white-monster', 'ultra-rosa'],
  },
];

const STORE_TYPES = ['All', 'Grocery', 'Convenience', 'Gym & Fitness', 'Coffee Shop'];

let state = {
  search: '',
  type: 'All',
  flavor: 'all',
  cityId: 'all',
  selectedId: STORES[0].id,
};

const searchInput = document.getElementById('locSearchInput');
const countEl = document.getElementById('locResultCount');
const typeWrap = document.getElementById('locTypeFilters');
const flavorWrap = document.getElementById('locFlavorFilters');
const pinsEl = document.getElementById('locMapPins');
const focusEl = document.getElementById('locMapFocus');
const listEl = document.getElementById('locList');
const resetCityBtn = document.getElementById('locResetCityBtn');

const flavorMap = new Map(HERO_FLAVORS.map((f) => [f.id, f]));

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getFilteredStores() {
  const q = state.search.trim().toLowerCase();
  return STORES.filter((s) => {
    if (state.cityId !== 'all' && s.cityId !== state.cityId) return false;
    if (state.type !== 'All' && s.type !== state.type) return false;
    if (state.flavor !== 'all' && !s.flavors.includes(state.flavor)) return false;
    if (q) {
      const hay = `${s.name} ${s.city} ${s.district} ${s.type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderFilterPills() {
  typeWrap.innerHTML = STORE_TYPES.map(
    (t) => `
      <button type="button" class="locPill${state.type === t ? ' is-active' : ''}" role="tab" aria-selected="${state.type === t}" data-type-pill="${esc(t)}">
        ${esc(t)}
      </button>`
  ).join('');

  const flavors = [{ id: 'all', shortName: 'All flavors', accent: '#0e0e0e' }, ...HERO_FLAVORS];
  flavorWrap.innerHTML = flavors
    .map(
      (f) => `
      <button type="button" class="locPill${state.flavor === f.id ? ' is-active' : ''}" role="tab" aria-selected="${state.flavor === f.id}" data-flavor-pill="${esc(f.id)}">
        ${f.id !== 'all' ? `<span class="locPill__dot" style="background:${f.accent};"></span>` : ''}
        ${esc(f.shortName)}
      </button>`
    )
    .join('');

  typeWrap.querySelectorAll('[data-type-pill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.type = btn.getAttribute('data-type-pill');
      render();
    });
  });

  flavorWrap.querySelectorAll('[data-flavor-pill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.flavor = btn.getAttribute('data-flavor-pill');
      render();
    });
  });
}

function renderFlavorChips(ids) {
  return ids
    .map((id) => {
      const f = flavorMap.get(id);
      if (!f) return '';
      return `<span class="flavorChip"><span class="flavorChip__dot" style="background:${f.accent};"></span>${esc(f.shortName)}</span>`;
    })
    .join('');
}

function renderMap(filtered) {
  const activeStore = filtered.find((s) => s.id === state.selectedId) || filtered[0] || null;
  if (activeStore) state.selectedId = activeStore.id;

  const counts = new Map();
  filtered.forEach((s) => counts.set(s.cityId, (counts.get(s.cityId) || 0) + 1));

  resetCityBtn.hidden = state.cityId === 'all';

  pinsEl.innerHTML = HUBS.map((h) => {
    const n = counts.get(h.id) || 0;
    const isActive = activeStore?.cityId === h.id || state.cityId === h.id;
    const pinFill = isActive ? '#ffd372' : '#ffffff';
    const dotFill = isActive ? '#f15b40' : '#acd084';
    const cls = `mapPin${isActive ? ' is-active' : ''}${n === 0 ? ' is-dimmed' : ''}`;
    return `
      <g class="${cls}" transform="translate(${h.x}, ${h.y})" role="button" tabindex="0" aria-label="${esc(h.label)} — ${n} sample spot${n === 1 ? '' : 's'}" data-hub-pin="${h.id}">
        <ellipse cx="0" cy="4" rx="11" ry="3.5" fill="rgba(14,14,14,0.2)" />
        <g class="mapPin__shape">
          <path d="M0 -34 C-11 -34 -18 -26 -18 -16 C-18 -4 0 2 0 2 C0 2 18 -4 18 -16 C18 -26 11 -34 0 -34 Z" fill="${pinFill}" stroke="#0e0e0e" stroke-width="2" />
          <circle cx="0" cy="-18" r="7" fill="${dotFill}" stroke="#0e0e0e" stroke-width="1.8" />
        </g>
        <text class="mapPin__label" y="18">${esc(h.label)}${n > 0 ? ` (${n})` : ''}</text>
      </g>`;
  }).join('');

  pinsEl.querySelectorAll('[data-hub-pin]').forEach((pin) => {
    const activate = () => {
      const id = pin.getAttribute('data-hub-pin');
      state.cityId = state.cityId === id ? 'all' : id;
      render();
    };
    pin.addEventListener('click', activate);
    pin.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  if (!activeStore) {
    focusEl.innerHTML = `<p class="locMapFocus__meta">No sample spots match those filters — clear a filter to view all 5 hubs.</p>`;
    return;
  }

  focusEl.innerHTML = `
    <div class="locMapFocus__top">
      <h3 class="locMapFocus__name">${esc(activeStore.name)}</h3>
      <span class="storeCard__type">${esc(activeStore.type)}</span>
    </div>
    <p class="locMapFocus__meta">${esc(activeStore.district)}, ${esc(activeStore.city)} • ${esc(activeStore.hours)} (sample)</p>
    <div class="flavorChipRow" style="margin:4px 0 0;">${renderFlavorChips(activeStore.flavors)}</div>`;
}

function renderList(filtered) {
  countEl.textContent = `${filtered.length} sample ${filtered.length === 1 ? 'spot' : 'spots'}`;

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="locEmpty">
        <h2>No matching spots</h2>
        <p>Try clearing your search, switching city, or choosing a different flavor.</p>
        <button id="locResetAllBtn" type="button" class="btnOmbre btnOmbre--sm" style="--btn-bg:#ffd372;--btn-ink:#0e0e0e;--btn-shadow:#0e0e0e;">
          <span>Reset filters</span>
        </button>
      </div>`;
    document.getElementById('locResetAllBtn')?.addEventListener('click', resetAll);
    return;
  }

  listEl.innerHTML = filtered
    .map((s) => `
      <article class="storeCard${s.id === state.selectedId ? ' is-active' : ''}" data-store-id="${esc(s.id)}">
        <div class="storeCard__head">
          <h3 class="storeCard__name">${esc(s.name)}</h3>
          <span class="storeCard__type">${esc(s.type)}</span>
        </div>
        <p class="storeCard__loc">${esc(s.district)} • ${esc(s.city)}</p>
        <div class="flavorChipRow">${renderFlavorChips(s.flavors)}</div>
        <div class="storeCard__foot">
          <span class="storeCard__hours">${esc(s.hours)}</span>
          <a class="storeCard__link" href="./shop.html" data-nav-page>Order online →</a>
        </div>
      </article>`)
    .join('');

  listEl.querySelectorAll('[data-store-id]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a[data-nav-page]')) return;
      state.selectedId = card.getAttribute('data-store-id');
      render();
    });
  });
}

function resetAll() {
  state = { search: '', type: 'All', flavor: 'all', cityId: 'all', selectedId: STORES[0].id };
  searchInput.value = '';
  render();
}

function render() {
  renderFilterPills();
  const filtered = getFilteredStores();
  renderMap(filtered);
  renderList(filtered);
  lenis?.resize();
}

searchInput?.addEventListener('input', (e) => {
  state.search = e.target.value;
  render();
});

resetCityBtn?.addEventListener('click', () => {
  state.cityId = 'all';
  render();
});

render();

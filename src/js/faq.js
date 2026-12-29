import Lenis from 'lenis';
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

const FAQ_GROUPS = [
  {
    id: 'drinks',
    label: 'The Drinks',
    items: [
      {
        q: 'Which flavors are in this Monster Energy lineup?',
        a: 'We feature five core cans plus a 12-can Variety Pack: OG Monster (Original Energy), White Monster (Zero Ultra), Ultra Rosa (Zero Ultra), Java Mean Bean (Coffee + Energy), and Ultra Red (Zero Ultra). Browse all six in the <a href="./shop.html" data-nav-page>Shop collection</a>.',
      },
      {
        q: 'Which flavors are actually Zero Sugar?',
        a: 'Only the three Zero Ultra cans are Zero Sugar: <strong>White Monster</strong>, <strong>Ultra Rosa</strong>, and <strong>Ultra Red</strong> — each has 10 kcal, 0 g sugar, and 150 mg caffeine per 473 mL can. <strong>OG Monster</strong> has 230 kcal / 54 g sugar / 160 mg caffeine, and <strong>Java Mean Bean</strong> has 200 kcal / 36 g sugar / 200 mg caffeine.',
      },
      {
        q: 'What comes inside the 12-can Variety Pack?',
        a: 'Each $31.99 Variety Pack includes all five flavors in one box: 3 × White Monster, 3 × OG Monster, 2 × Ultra Rosa, 2 × Ultra Red, and 2 × Java Mean Bean. It is the quickest way to sample both sparkling and coffee builds.',
      },
      {
        q: 'Is Java Mean Bean carbonated? Should I shake it?',
        a: 'No — Java Mean Bean is a non-carbonated, ready-to-drink coffee + energy tin brewed with 100% Arabica espresso and reduced-fat milk (443 mL / 15 fl oz). Give the can a gentle shake before cracking it cold.',
      },
      {
        q: 'How are the cans packaged and stored?',
        a: 'All five flavors come in recyclable aluminum cans. Store cases in a cool pantry and chill before opening — crisp sparkling citrus and creamy espresso both hit cleanest straight from the fridge.',
      },
    ],
  },
  {
    id: 'ingredients',
    label: 'Caffeine & Ingredients',
    items: [
      {
        q: 'How much caffeine is in each can?',
        a: 'White Monster, Ultra Rosa, and Ultra Red contain <strong>150 mg</strong> of caffeine per 473 mL can. OG Monster contains <strong>160 mg</strong> per 473 mL can. Java Mean Bean packs the highest kick at <strong>200 mg</strong> per 443 mL tin from brewed Arabica coffee plus added caffeine.',
      },
      {
        q: 'What is in the shared energy blend?',
        a: 'Across the lineup you will find caffeine paired with taurine, Panax ginseng extract, and stacked B-group vitamins (niacin, B5, B6, and B12, plus riboflavin on OG and Mean Bean). See the full breakdown on the <a href="./ingredients.html" data-nav-page>Ingredients page</a>.',
      },
      {
        q: 'Do any flavors contain dairy or allergens?',
        a: '<strong>Java Mean Bean</strong> contains reduced-fat milk (7 g protein per can). The sparkling cans (OG Monster, White Monster, Ultra Rosa, and Ultra Red) are dairy-free. Always verify the physical aluminum can for official allergen disclosures.',
      },
      {
        q: 'Are the nutrition numbers exact official figures?',
        a: 'Figures shown across this portfolio concept reflect approximate per-can nutrition so you can easily compare Zero Ultra (10 kcal, 0 g sugar), OG Monster (54 g sugar), and Java Mean Bean (36 g sugar). Treat the physical retail can as the final source of truth.',
      },
    ],
  },
  {
    id: 'delivery',
    label: 'Delivery & Orders',
    items: [
      {
        q: 'How do 12-pack and 24-pack pricing work?',
        a: 'Single-flavor 12-packs start at <strong>$29.99</strong> (Java Mean Bean 12-pack is <strong>$33.99</strong>, Variety Pack 12-can case is <strong>$31.99</strong>). Choosing a <strong>24-pack</strong> automatically takes <strong>5% off</strong> the double-case price right inside your cart.',
      },
      {
        q: 'When is shipping free?',
        a: 'Free shipping applies on orders of <strong>12+ cans</strong> — meaning every single 12-can case, 24-pack, or Variety Pack in this storefront qualifies immediately.',
      },
      {
        q: 'Will real cans ship if I check out here?',
        a: 'No — this is an <strong>unofficial portfolio concept</strong> built by Firstpage Studio. Cart totals, pack multipliers, and subscription discounts work live in your browser, while checkout and payment are simulated with zero real charges or shipments.',
      },
      {
        q: 'What is the returns and damaged-can policy?',
        a: 'On a live storefront, crushed or leaked cases would be replaced after a quick photo check. Because this site is a non-commercial demo with no real orders, no refunds or returns are processed.',
      },
    ],
  },
  {
    id: 'subscriptions',
    label: 'Subscriptions & Concept',
    items: [
      {
        q: 'How does the −10% recurring drop work?',
        a: 'Pick a flavor, choose a 12-pack or 24-pack, and set a delivery cadence on the <a href="./subscribe.html" data-nav-page>Subscription page</a>. Every recurring item receives <strong>10% off</strong> inside the cart drawer — and it stacks on top of the 24-pack 5% savings.',
      },
      {
        q: 'Can I swap flavors or pause a drop?',
        a: 'In the concept builder you can add, remove, or change pack sizes and cadences straight from the slide-over cart drawer at any time, with your picks saved in browser local storage.',
      },
      {
        q: 'Is this affiliated with Monster Beverage Corporation?',
        a: 'No. This is an unofficial neo-editorial concept redesign crafted strictly for portfolio purposes by <strong>Firstpage Studio</strong>. It is not affiliated with, sponsored by, or endorsed by Monster Beverage Corporation.',
      },
      {
        q: 'Who built the 3D cans, typography, and design?',
        a: 'Design and frontend development by <strong>Firstpage Studio</strong> (samalarohith01@gmail.com). The 3D aluminum can base mesh is credited to <strong>ForevereQ</strong> (Sketchfab, CC-BY-4.0), and typography uses <strong>Satoshi</strong> from Fontshare.',
      },
    ],
  },
];

const filtersEl = document.getElementById('faqFilters');
const groupsEl = document.getElementById('faqGroups');

const PLUS_ICON = `
  <svg class="uneQuestion__icon" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
    <path d="M11 3.5v15M3.5 11h15" />
  </svg>`;

let activeFilter = 'all';

function renderFilters() {
  if (!filtersEl) return;
  const defs = [{ id: 'all', label: 'All' }, ...FAQ_GROUPS.map((g) => ({ id: g.id, label: g.label }))];
  filtersEl.innerHTML = defs
    .map(
      (d) => `
      <button
        type="button"
        class="faqFilterBtn${d.id === activeFilter ? ' is-active' : ''}"
        role="tab"
        aria-selected="${d.id === activeFilter}"
        data-faq-filter="${d.id}">
        ${d.label}
      </button>`
    )
    .join('');

  filtersEl.querySelectorAll('[data-faq-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.faqFilter;
      renderFilters();
      applyFilter();
    });
  });
}

function renderGroups() {
  if (!groupsEl) return;
  groupsEl.innerHTML = FAQ_GROUPS.map(
    (g) => `
      <div class="faqGroup" data-faq-group="${g.id}">
        <h2 class="faqGroup__heading">${g.label}</h2>
        <div class="faqStack">
          ${g.items
            .map((item, idx) => {
              const panelId = `faq-panel-${g.id}-${idx}`;
              const btnId = `faq-btn-${g.id}-${idx}`;
              return `
                <article class="uneQuestion">
                  <button
                    id="${btnId}"
                    class="uneQuestion__trigger"
                    type="button"
                    aria-expanded="false"
                    aria-controls="${panelId}">
                    <span>${item.q}</span>
                    ${PLUS_ICON}
                  </button>
                  <div id="${panelId}" class="uneQuestion__panel" role="region" aria-labelledby="${btnId}">
                    <div class="uneQuestion__inner">
                      <p class="uneQuestion__body">${item.a}</p>
                    </div>
                  </div>
                </article>`;
            })
            .join('')}
        </div>
      </div>`
  ).join('');

  groupsEl.querySelectorAll('.uneQuestion__trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.uneQuestion');
      const isOpen = card.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
      lenis?.resize();
    });
  });
}

function applyFilter() {
  groupsEl?.querySelectorAll('.faqGroup').forEach((group) => {
    group.hidden = activeFilter !== 'all' && group.dataset.faqGroup !== activeFilter;
  });
  lenis?.resize();
}

renderFilters();
renderGroups();
initShell({ setLenisLocked });

// Honor optional ?cat= query param (e.g., faq.html?cat=delivery)
const paramCat = new URLSearchParams(window.location.search).get('cat');
if (paramCat && FAQ_GROUPS.some((g) => g.id === paramCat)) {
  activeFilter = paramCat;
  renderFilters();
  applyFilter();
}

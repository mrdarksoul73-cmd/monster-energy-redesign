import Lenis from 'lenis';
import { initShell, showToast } from './header.js';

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

const STUDIO_EMAIL = 'samalarohith01@gmail.com';
let selectedTopic = 'General';

// Copy email helper
document.getElementById('copyEmailBtn')?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(STUDIO_EMAIL);
    showToast(`Copied ${STUDIO_EMAIL}`);
  } catch {
    showToast(STUDIO_EMAIL);
  }
});

// Topic selector
document.querySelectorAll('[data-topic]').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedTopic = btn.getAttribute('data-topic');
    document.querySelectorAll('[data-topic]').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
    });
  });
});

// Client-side demo form
const form = document.getElementById('contactForm');
const formWrap = document.getElementById('contactFormWrap');
const successEl = document.getElementById('contactSuccess');
const summaryEl = document.getElementById('contactSuccessSummary');
const mailtoBtn = document.getElementById('mailtoLaunchBtn');
const nameInput = document.getElementById('contactName');
const emailInput = document.getElementById('contactEmail');
const msgInput = document.getElementById('contactMessage');
const errName = document.getElementById('errName');
const errEmail = document.getElementById('errEmail');
const errMessage = document.getElementById('errMessage');

// Pre-fill from local demo account if present
try {
  const saved = JSON.parse(localStorage.getItem('monster_yebramate_account_v1') || 'null');
  if (saved) {
    if (saved.name && nameInput) nameInput.value = saved.name;
    if (saved.email && emailInput) emailInput.value = saved.email;
  }
} catch {}

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = msgInput.value.trim();

  let valid = true;
  errName.textContent = '';
  errEmail.textContent = '';
  errMessage.textContent = '';

  if (name.length < 2) {
    errName.textContent = 'Please enter your name.';
    valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errEmail.textContent = 'Please enter a valid email address.';
    valid = false;
  }
  if (message.length < 8) {
    errMessage.textContent = 'Add a short note (at least 8 characters).';
    valid = false;
  }
  if (!valid) return;

  const subject = `[Monster Concept — ${selectedTopic}] Message from ${name}`;
  const body = `Name: ${name}\nEmail: ${email}\nTopic: ${selectedTopic}\n\n${message}`;
  summaryEl.textContent = `Topic: ${selectedTopic}\nFrom: ${name} <${email}>\n\n${message}`;
  mailtoBtn.setAttribute(
    'href',
    `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  );

  formWrap.hidden = true;
  successEl.hidden = false;
  showToast('Message preview ready (demo mode)');
  lenis?.resize();
});

document.getElementById('contactResetBtn')?.addEventListener('click', () => {
  msgInput.value = '';
  successEl.hidden = true;
  formWrap.hidden = false;
  lenis?.resize();
});

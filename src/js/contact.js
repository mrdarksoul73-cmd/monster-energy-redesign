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

document.getElementById('copyEmailBtn')?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(STUDIO_EMAIL);
    showToast(`Copied ${STUDIO_EMAIL}`);
  } catch {
    showToast(STUDIO_EMAIL);
  }
});

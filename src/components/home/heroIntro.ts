import './heroIntro.css';

/* ============================================================
   Homepage opening (first load of the homepage only).
   The site starts pitch black. "Code.", "Create." and "Connect."
   fade in one after another, exactly as they are written: each
   one comes out of a blur, wide-spaced and slightly oversized,
   and pulls tight into place. Then the rest of the page arrives
   in a timed sequence: copy, buttons, the photo collage, the
   background lines, the header.
   Any click, key, scroll or touch skips straight to the end.
   ============================================================ */

const WORD_AT = [0.35, 0.92, 1.49]; // s: when each word starts to fade in
const WORD_DUR = 0.95;              // s: matches the CSS transition
const REST_AT = 2.15;               // s: the rest of the page starts arriving
const SETTLE = 1.65;                // s: until everything has arrived

/** set before the first paint (main.tsx) when the homepage is the landing page */
export const heroIntroActive = () => document.documentElement.classList.contains('intro');

export function playHeroIntro(hero: HTMLElement): () => void {
  const root = document.documentElement;
  root.classList.add('intro');
  root.classList.remove('intro-rest');

  const lines = Array.from(hero.querySelectorAll<HTMLElement>('.hero__line'));
  const timers: number[] = [];
  let done = false;

  const cleanup = () => {
    root.classList.remove('intro', 'intro-rest');
    lines.forEach((l) => l.classList.remove('is-on'));
  };
  const showRest = () => {
    lines.forEach((l) => l.classList.add('is-on'));
    root.classList.add('intro-rest');
  };

  const skipKeys = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
  const detach = () => skipKeys.forEach((k) => window.removeEventListener(k, onSkip));
  const onSkip = () => {
    if (done) return;
    done = true;
    timers.forEach((id) => window.clearTimeout(id));
    timers.length = 0;
    detach();
    root.classList.add('intro-skip');
    showRest();
    timers.push(window.setTimeout(() => { root.classList.remove('intro-skip'); cleanup(); }, 1200));
  };
  skipKeys.forEach((k) => window.addEventListener(k, onSkip, { passive: true }));

  lines.forEach((l, i) => {
    timers.push(window.setTimeout(() => l.classList.add('is-on'), WORD_AT[i] * 1000));
  });
  timers.push(window.setTimeout(() => { done = true; detach(); showRest(); }, REST_AT * 1000));
  timers.push(window.setTimeout(cleanup, (Math.max(REST_AT, WORD_AT[2] + WORD_DUR) + SETTLE) * 1000));

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    detach();
    root.classList.remove('intro-skip');
    cleanup();
  };
}

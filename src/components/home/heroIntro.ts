import './heroIntro.css';

/* ============================================================
   Homepage opening (first load of the homepage only).
   The site starts pitch black. Stray pixels blink in the dark,
   then "Code." builds itself out of pixels that fly in from all
   over the screen and lock into place, each flashing white as it
   lands; then "Create." (its green block builds the same way, the
   letters left as dark gaps); then "Connect.". Each word hands
   over to the real text the moment it is complete. Then the rest
   of the page arrives in a timed sequence: copy, buttons, the
   photo collage, the background lines, the header.
   Any click, key, scroll or touch skips straight to the end.
   ============================================================ */

type P = {
  tx: number; ty: number;
  sx: number; sy: number;
  c: number;      // 0 white, 1 green, 2 ink (gaps inside the green block)
  w: number;      // which word
  delay: number;
  dur: number;
  seed: number;
};
type Spark = { x: number; y: number; seed: number; life: number };

const COLORS = ['#F5F7F5', '#1DB954', '#011a0a'];
const WORD_START = [0.3, 0.85, 1.4];   // s: when each word starts building
const SWEEP = 0.42;                     // s: left-to-right spread inside a word
const REST_AFTER = 0.15;                // s after the last word: the rest of the page
const SETTLE = 1.9;                     // s for the rest of the page to finish arriving

const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const blink = (seed: number, t: number, speed = 24) => (Math.sin(seed * 91.7 + t * speed) > -0.2 ? 1 : 0.15);

/** set before the first paint (main.tsx) when the homepage is the landing page */
export const heroIntroActive = () => document.documentElement.classList.contains('intro');

export function playHeroIntro(hero: HTMLElement): () => void {
  const root = document.documentElement;
  root.classList.add('intro');
  root.classList.remove('intro-rest');

  const lines = Array.from(hero.querySelectorAll<HTMLElement>('.hero__line'));
  const words = lines.map((l) => l.querySelector<HTMLElement>('.hero__word')!);

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-intro-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;

  let dead = false;
  let raf = 0;
  let parts: P[] = [];
  let sparks: Spark[] = [];
  const handoff: number[] = [];
  const timers: number[] = [];
  const W = window.innerWidth;
  const H = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;

  /* sample one word into cells, positioned exactly over the real text */
  const sample = (word: HTMLElement, wi: number) => {
    const r = word.getBoundingClientRect();
    const cs = getComputedStyle(word);
    const fs = parseFloat(cs.fontSize);
    const mark = word.classList.contains('hero__word--mark');
    const pad = Math.ceil(fs * 0.3);
    const mw = Math.ceil(r.width + pad * 2);
    const mh = Math.ceil(r.height + pad * 2);
    const m = document.createElement('canvas');
    m.width = mw;
    m.height = mh;
    const mc = m.getContext('2d', { willReadFrequently: true })!;

    // a zero-size marker sitting on the text baseline tells us where to draw
    const marker = document.createElement('i');
    marker.className = 'hero-intro-base';
    word.prepend(marker);
    const mr = marker.getBoundingClientRect();
    marker.remove();
    const baseY = mr.top - r.top + pad;
    const textX = mr.left - r.left + pad;

    if (mark) {
      mc.fillStyle = '#ff0000';
      mc.beginPath();
      mc.roundRect(pad, pad, r.width, r.height, 6);
      mc.fill();
    }
    mc.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const lc = mc as CanvasRenderingContext2D & { letterSpacing?: string };
    if ('letterSpacing' in lc) lc.letterSpacing = cs.letterSpacing;
    mc.textBaseline = 'alphabetic';
    mc.fillStyle = mark ? '#0000ff' : '#00ff00';
    mc.fillText(word.textContent ?? '', textX, baseY);

    const cell = Math.max(3, Math.round(fs / 22));
    const d = mc.getImageData(0, 0, mw, mh).data;
    let last = 0;
    for (let y = cell / 2; y < mh; y += cell) {
      for (let x = cell / 2; x < mw; x += cell) {
        const i = (Math.floor(y) * mw + Math.floor(x)) * 4;
        if (d[i + 3] < 110) continue;
        const c = d[i + 2] > 128 ? 2 : d[i] > 128 ? 1 : 0;
        const far = Math.random() < 0.65;
        const a = Math.random() * Math.PI * 2;
        const near = 30 + Math.random() * 70;
        const tx = r.left - pad + x - cell / 2;
        const ty = r.top - pad + y - cell / 2;
        const p: P = {
          tx, ty,
          sx: far ? Math.random() * W : tx + Math.cos(a) * near,
          sy: far ? Math.random() * H : ty + Math.sin(a) * near,
          c,
          w: wi,
          delay: WORD_START[wi] + (x / mw) * SWEEP + Math.random() * 0.2,
          dur: 0.45 + Math.random() * 0.25,
          seed: Math.random() * 1000,
        };
        last = Math.max(last, p.delay + p.dur);
        parts.push(p);
      }
    }
    handoff[wi] = last + 0.05;
    return cell;
  };

  const cells: number[] = [];

  /* everything after the words: the CSS takes over (see heroIntro.css) */
  const showRest = () => {
    lines.forEach((l) => l.classList.add('is-on'));
    root.classList.add('intro-rest');
  };
  const cleanup = () => {
    canvas.remove();
    root.classList.remove('intro', 'intro-rest');
    lines.forEach((l) => l.classList.remove('is-on'));
  };

  const frame = (now: number, start: number) => {
    if (dead) return;
    const t = (now - start) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    for (const s of sparks) {
      if (t > s.life) continue;
      ctx.globalAlpha = 0.5 * (1 - t / s.life) * blink(s.seed, t, 30);
      ctx.fillStyle = s.seed > 700 ? '#FFFFFF' : COLORS[1];
      ctx.fillRect(s.x, s.y, 2, 2);
    }

    for (const p of parts) {
      const ho = handoff[p.w];
      if (t > ho + 0.25) continue;
      const fadeOut = t > ho ? 1 - (t - ho) / 0.25 : 1;
      const local = t - p.delay;
      const cell = cells[p.w];
      if (local < -0.35) continue;
      if (local < 0) {
        ctx.globalAlpha = 0.6 * blink(p.seed, t, 34);
        ctx.fillStyle = p.c === 0 ? COLORS[0] : COLORS[1];
        ctx.fillRect(p.sx, p.sy, 2, 2);
        continue;
      }
      const k = clamp01(local / p.dur);
      const e = easeOut(k);
      const x = p.sx + (p.tx - p.sx) * e;
      const y = p.sy + (p.ty - p.sy) * e;
      const size = (cell - 1) * (0.3 + 0.7 * e);
      if (k < 1) {
        ctx.globalAlpha = (0.35 + 0.65 * e) * blink(p.seed, t) * fadeOut;
        // in flight every pixel is lit, even the ones that end up as gaps
        ctx.fillStyle = p.seed > 820 ? '#FFFFFF' : p.c === 0 ? COLORS[0] : COLORS[1];
      } else {
        ctx.globalAlpha = fadeOut;
        ctx.fillStyle = local - p.dur < 0.08 ? '#FFFFFF' : COLORS[p.c];
      }
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame((n) => frame(n, start));
  };

  const finishNow = () => {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    timers.forEach((id) => window.clearTimeout(id));
    timers.length = 0;
    canvas.style.opacity = '0';
    showRest();
    timers.push(window.setTimeout(cleanup, SETTLE * 1000));
    detach();
  };

  const skipKeys = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
  const onSkip = () => finishNow();
  const detach = () => {
    skipKeys.forEach((k) => window.removeEventListener(k, onSkip));
  };
  skipKeys.forEach((k) => window.addEventListener(k, onSkip, { passive: true }));

  // wait for the display face so the pixels land on the real letters
  const fonts = document.fonts
    ? Promise.all([document.fonts.load('800 100px "Cabinet Grotesk"'), document.fonts.ready]).catch(() => {})
    : Promise.resolve();
  fonts.then(() => {
    if (dead) return;
    words.forEach((w, i) => { cells[i] = sample(w, i); });
    sparks = Array.from({ length: Math.round((W * H) / 8000) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      seed: Math.random() * 1000,
      life: 0.3 + Math.random() * 2.2,
    }));
    const start = performance.now();
    raf = requestAnimationFrame((n) => frame(n, start));

    // each word becomes real text the moment its pixels are all in
    lines.forEach((l, i) => {
      timers.push(window.setTimeout(() => l.classList.add('is-on'), handoff[i] * 1000));
    });
    const restAt = Math.max(...handoff) + REST_AFTER;
    timers.push(window.setTimeout(() => {
      dead = true;
      cancelAnimationFrame(raf);
      canvas.style.opacity = '0';
      showRest();
      detach();
    }, (restAt + 0.25) * 1000));
    timers.push(window.setTimeout(cleanup, (restAt + 0.25 + SETTLE) * 1000));
  });

  // safety: never leave the site dark if something stalls
  const safety = window.setTimeout(() => { if (!dead) finishNow(); }, 7000);

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    window.clearTimeout(safety);
    timers.forEach((id) => window.clearTimeout(id));
    detach();
    cleanup();
  };
}

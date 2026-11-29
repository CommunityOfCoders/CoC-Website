import React, { useEffect, useRef } from 'react';
import './CodeVerse.css';

/* ============================================================
   CodeVerse teaser.
   The page opens pitch dark. Stray pixels blink on across the
   whole screen, then fly in from everywhere and lock into the
   word one by one, left to right, each flashing white as it
   lands. The pixel word closes its gaps and resolves into crisp
   type, then the date and tagline arrive. Point at the word
   (or tap it) and it bursts back into pixels and re-forms. Every
   few seconds a thin band of the word glitches sideways in pixels.
   Everything runs on one canvas; the final word is real text.
   ============================================================ */

const WORDS = [
  { text: 'CODE', kind: 'code' },
  { text: 'VERSE', kind: 'verse' },
] as const;

const COLORS = ['#F5F7F5', '#1DB954'];
const FLASH = '#FFFFFF';

type Particle = {
  tx: number; ty: number; // home cell (css px)
  sx: number; sy: number; // where it starts
  kind: number;           // 0 = CODE (white), 1 = VERSE (green)
  delay: number;          // s before it starts moving
  dur: number;            // s of flight
  seed: number;
};
type Spark = { x: number; y: number; seed: number; life: number };

const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
// cheap stable flicker: on/off pattern per particle
const blink = (seed: number, t: number, speed = 22) => (Math.sin(seed * 91.7 + t * speed) > -0.2 ? 1 : 0.15);

const CodeVerse: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const canvas = canvasRef.current!;
    const title = titleRef.current!;
    const ctx = canvas.getContext('2d')!;
    const setState = (s: string) => { root.dataset.state = s; };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) {
      setState('formed');
      return;
    }

    document.body.classList.add('cv-intro');
    setState('dark');

    let parts: Particle[] = [];
    let sparks: Spark[] = [];
    let W = 0, H = 0, dpr = 1, cell = 6;
    let raf = 0;
    let busy = false;
    let cooldownUntil = 0;
    let dead = false;
    const timers: number[] = [];

    /* lay the word out exactly where the real text sits, then sample it into cells */
    const build = () => {
      const r = root.getBoundingClientRect();
      W = Math.ceil(r.width);
      H = Math.ceil(r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;

      const fs = parseFloat(getComputedStyle(title).fontSize);
      cell = Math.max(4, Math.round(fs / 28));

      const mask = document.createElement('canvas');
      mask.width = W;
      mask.height = H;
      const m = mask.getContext('2d', { willReadFrequently: true })!;
      m.font = `800 ${fs}px "Cabinet Grotesk", sans-serif`;
      m.textBaseline = 'alphabetic';
      const words = title.querySelectorAll<HTMLElement>('.cv__word');
      words.forEach((w, wi) => {
        const base = w.querySelector('.cv__base')!.getBoundingClientRect().top - r.top;
        m.fillStyle = wi === 0 ? '#ff0000' : '#00ff00';
        w.querySelectorAll<HTMLElement>('.cv__ch').forEach((ch) => {
          m.fillText(ch.textContent ?? '', ch.getBoundingClientRect().left - r.left, base);
        });
      });

      const tr = title.getBoundingClientRect();
      const x0 = Math.max(0, Math.floor(tr.left - r.left - cell));
      const x1 = Math.min(W, Math.ceil(tr.right - r.left + cell));
      const y0 = Math.max(0, Math.floor(tr.top - r.top - cell));
      const y1 = Math.min(H, Math.ceil(tr.bottom - r.top + cell));
      const data = m.getImageData(0, 0, W, H).data;
      const span = Math.max(1, x1 - x0);

      parts = [];
      for (let y = y0 + cell / 2; y < y1; y += cell) {
        for (let x = x0 + cell / 2; x < x1; x += cell) {
          const i = (Math.floor(y) * W + Math.floor(x)) * 4;
          if (data[i + 3] < 110) continue;
          const kind = data[i] > data[i + 1] ? 0 : 1;
          const fromFar = Math.random() < 0.68;
          const a = Math.random() * Math.PI * 2;
          const near = 20 + Math.random() * 60;
          parts.push({
            tx: x - cell / 2,
            ty: y - cell / 2,
            sx: fromFar ? Math.random() * W : x + Math.cos(a) * near,
            sy: fromFar ? Math.random() * H : y + Math.sin(a) * near,
            kind,
            delay: 0.35 + ((x - x0) / span) * 1.05 + Math.random() * 0.45,
            dur: 0.7 + Math.random() * 0.4,
            seed: Math.random() * 1000,
          });
        }
      }
      sparks = Array.from({ length: Math.round((W * H) / 9000) }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        seed: Math.random() * 1000,
        life: 0.2 + Math.random() * 2.1,
      }));
    };

    const clear = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
    };

    /* the intro: dark, stray pixels, pixels fly in and lock, gaps close */
    const playForm = () => {
      busy = true;
      setState('forming');
      const last = parts.reduce((mx, p) => Math.max(mx, p.delay + p.dur), 0);
      const close = last + 0.1;       // gaps start closing
      const done = close + 0.35;      // hand over to real text
      const start = performance.now();
      // safety: if frames stall (hidden tab, throttling) never leave the page dark
      timers.push(window.setTimeout(() => { if (busy && root.dataset.state === 'forming') { cancelAnimationFrame(raf); finish(); } }, (done + 2.5) * 1000));

      const frame = (now: number) => {
        if (dead) return;
        const t = (now - start) / 1000;
        clear();

        // stray pixels blinking across the dark
        for (const s of sparks) {
          if (t > s.life) continue;
          const fade = 1 - t / s.life;
          ctx.globalAlpha = 0.55 * fade * blink(s.seed, t, 30);
          ctx.fillStyle = s.seed > 700 ? FLASH : COLORS[1];
          ctx.fillRect(s.x, s.y, 2, 2);
        }

        const gap = t < close ? 1 : Math.max(0, 1 - (t - close) / 0.25);
        for (const p of parts) {
          const local = t - p.delay;
          if (local < -0.4) continue;
          if (local < 0) {
            // waiting where it was born: a tiny blinking dot
            ctx.globalAlpha = 0.6 * blink(p.seed, t, 34);
            ctx.fillStyle = COLORS[1];
            ctx.fillRect(p.sx, p.sy, 2, 2);
            continue;
          }
          const k = clamp01(local / p.dur);
          const e = easeOut(k);
          const x = p.sx + (p.tx - p.sx) * e;
          const y = p.sy + (p.ty - p.sy) * e;
          const size = (cell - gap) * (0.3 + 0.7 * e);
          if (k < 1) {
            ctx.globalAlpha = (0.35 + 0.65 * e) * blink(p.seed, t);
            ctx.fillStyle = p.seed > 820 ? FLASH : COLORS[p.kind];
          } else {
            const since = local - p.dur;
            ctx.globalAlpha = 1;
            ctx.fillStyle = since < 0.09 ? FLASH : COLORS[p.kind];
          }
          ctx.fillRect(x, y, size, size);
        }
        ctx.globalAlpha = 1;

        if (t < done) {
          raf = requestAnimationFrame(frame);
        } else {
          finish();
        }
      };
      raf = requestAnimationFrame(frame);
    };

    /* hover / tap: the word bursts into pixels and pulls itself back together */
    const playReform = () => {
      if (busy || performance.now() < cooldownUntil) return;
      build();
      busy = true;
      setState('reform');
      const out = 0.42;
      const back = 0.75;
      const start = performance.now();
      const tr = title.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      const left = tr.left - rr.left;
      const width = Math.max(1, tr.width);
      const dirs = parts.map(() => {
        const a = Math.random() * Math.PI * 2;
        const d = 24 + Math.random() * Math.random() * 190;
        return [Math.cos(a) * d, Math.sin(a) * d * 0.7];
      });
      const lagOf = (p: Particle) => ((p.tx - left) / width) * 0.25 + (p.seed / 1000) * 0.12;
      const total = out + back + 0.4;

      const frame = (now: number) => {
        if (dead) return;
        const t = (now - start) / 1000;
        clear();
        parts.forEach((p, i) => {
          const [dx, dy] = dirs[i];
          let x = p.tx, y = p.ty, size = cell, flash = false, alpha = 1;
          if (t < out) {
            const e = easeOut(t / out);
            x += dx * e;
            y += dy * e;
            size = cell * (1 - 0.55 * e);
            alpha = blink(p.seed, t, 26);
          } else {
            const k = clamp01((t - out - lagOf(p)) / back);
            const e = easeInOut(k);
            x += dx * (1 - e);
            y += dy * (1 - e);
            size = cell * (0.45 + 0.55 * e);
            alpha = k < 1 ? 0.4 + 0.6 * blink(p.seed, t, 26) : 1;
            flash = k >= 1 && t - out - lagOf(p) - back < 0.08;
          }
          ctx.globalAlpha = alpha;
          ctx.fillStyle = flash ? FLASH : COLORS[p.kind];
          ctx.fillRect(x, y, size, size);
        });
        ctx.globalAlpha = 1;
        if (t < total) raf = requestAnimationFrame(frame);
        else finish();
      };
      raf = requestAnimationFrame(frame);
    };

    /* idle glitch: a thin horizontal band of the word slips sideways in
       pixels for a blink, twice, then snaps back */
    const glitch = () => {
      if (busy || dead || document.hidden || root.dataset.state !== 'formed' || !parts.length) return;
      build();
      const ys = parts.map((p) => p.ty);
      const top = Math.min(...ys), bottom = Math.max(...ys);
      const bandH = cell * (2 + Math.floor(Math.random() * 4));
      const y0 = top + Math.random() * Math.max(1, bottom - top - bandH);
      const band = parts.filter((p) => p.ty >= y0 && p.ty < y0 + bandH);
      const shift = (Math.random() < 0.5 ? -1 : 1) * cell * (2 + Math.random() * 4);
      canvas.style.transition = 'none';
      canvas.style.opacity = '1';
      const steps = [shift, 0, -shift * 0.5, null];
      steps.forEach((dx, i) => {
        timers.push(window.setTimeout(() => {
          if (busy || dead) return;
          clear();
          if (dx === null) {
            canvas.style.opacity = '';
            canvas.style.transition = '';
            return;
          }
          if (dx === 0) return;
          for (const p of band) {
            ctx.fillStyle = COLORS[1 - p.kind];
            ctx.fillRect(p.tx + dx, p.ty, cell, cell);
          }
        }, i * 70));
      });
    };
    const glitchTimer = window.setInterval(glitch, 3600);

    const finish = () => {
      setState('formed');
      document.body.classList.remove('cv-intro');
      busy = false;
      cooldownUntil = performance.now() + 900;
      // canvas fades out over the real text, then is wiped
      timers.push(window.setTimeout(() => { if (!busy) clear(); }, 700));
    };

    // wait for the type (so the pixels land on the real letters) and for the page curtain to lift
    const startDelay = document.querySelector('.curtain') ? 1000 : 300;
    const fontReady = document.fonts
      ? Promise.all([document.fonts.load('800 100px "Cabinet Grotesk"'), document.fonts.ready]).catch(() => {})
      : Promise.resolve();
    Promise.all([fontReady, new Promise((res) => timers.push(window.setTimeout(res, startDelay)))]).then(() => {
      if (dead) return;
      build();
      playForm();
    });

    const canHover = window.matchMedia('(hover: hover)');
    const onEnter = () => { if (canHover.matches) playReform(); };
    const onTap = () => { if (!canHover.matches) playReform(); };
    title.addEventListener('pointerenter', onEnter);
    title.addEventListener('click', onTap);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.clearInterval(glitchTimer);
      timers.forEach((t) => window.clearTimeout(t));
      title.removeEventListener('pointerenter', onEnter);
      title.removeEventListener('click', onTap);
      document.body.classList.remove('cv-intro');
    };
  }, []);

  return (
    <section className="cv" ref={rootRef} data-state="dark">
      <canvas className="cv__canvas" ref={canvasRef} aria-hidden="true" />
      <div className="cv__stage">
        <p className="cv__eyebrow">Community of Coders · Annual flagship fest</p>
        <h1 className="cv__title" ref={titleRef} aria-label="CodeVerse">
          {WORDS.map((w) => (
            <span key={w.text} className={`cv__word cv__word--${w.kind}`} aria-hidden="true">
              <i className="cv__base" />
              {w.text.split('').map((ch, i) => (
                <span key={i} className="cv__ch">{ch}</span>
              ))}
            </span>
          ))}
        </h1>
        <p className="cv__tag">Something big is compiling.</p>
        <p className="cv__date">
          <span>March 2027</span>
        </p>
      </div>
    </section>
  );
};

export default CodeVerse;

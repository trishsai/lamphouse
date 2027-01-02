// Two big moves between views.
// drum(): the whole page becomes a frame of film, the strip is pulled round a sprocket drum, the next page lands in the gate.
// push(): from the start page the camera goes through the frame you chose, and back out of it again.
import { reels } from '../reels.mjs';
const STOCK = '#04070f';
import { clamp, lerp } from './film.js';
const ramp = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const inOut = t => { t = clamp(t); return t < .5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4; };
let live = null;
export const finish = () => live?.end();
function play(ms, frame, done) {
  return new Promise(res => {
    let raf, t0, over = false;
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); live = null; frame(1); done(); res(); };
    live = { end }; frame(0);
    const go = now => { if (over) return; t0 ??= now; const t = (now - t0) / ms; if (t >= 1 || document.hidden) return end(); frame(t); raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go); setTimeout(end, ms + 900);
  });
}
const el = (c, p) => { const d = document.createElement('div'); d.className = c; p?.append(d); return d; };
// Holds a real page at a real scroll offset, inside a box the size of the window.
function hold(page, y, cls, parent) { const d = el(cls, parent); d.append(page); d.scrollTop = y; return d; }
const settle = (view, layer, page, y) => { view.replaceChildren(page); layer.remove(); scrollTo(0, y); };

export function drum({ view, from, to, a, b, y0, y1, release }) {
  const dir = Math.sign(b - a) || 1, n = Math.max(1, Math.abs(b - a)), vh = innerHeight, vw = innerWidth, phone = vw < 700, gap = vh * .1, pitch = vh + gap;
  const layer = el('transit'), strip = el('t-strip', layer), cells = [];
  layer.style.setProperty('--gap', gap + 'px');
  for (let k = 0; k <= n; k++) {
    const c = el('t-cell', strip), r = reels[a + dir * k]; el('t-edge l', c); el('t-edge r', c); cells.push(c);
    if (k === 0) c.inner = hold(from, y0, 't-win', c); else if (k === n) c.inner = hold(to, y1, 't-win', c);
    else { c.inner = el('t-win t-still', c); c.inner.style.backgroundImage = `url(/stills/${r.still}${innerWidth * devicePixelRatio <= 900 ? '-720' : ''}.webp)`; }
    c.shade = el('t-shade', c);
  }
  document.body.append(layer); cells[0].inner.scrollTop = y0; cells[n].inner.scrollTop = y1;
  const Z = phone ? .7 : .6; let freed = false;
  return play(1050 + (n - 1) * 90, t => {
    const out = ramp(0, .36, t), home = ramp(.6, 1, t), bump = out * (1 - home), p = inOut((t - .12) / .72) * n, th = bump * .5;
    strip.style.transform = `scale(${1 - (1 - Z) * bump}) rotateZ(${(-4.5 * bump * dir).toFixed(3)}deg) rotateY(${(9 * bump).toFixed(3)}deg)`;
    cells.forEach((c, k) => {
      const d = (k - p) * dir, w = d * th, hide = Math.abs(d) > 2.6; c.style.visibility = hide ? 'hidden' : 'visible'; if (hide) return;
      const R = th > .002 ? pitch / th : 0, y = R ? R * Math.sin(w) : d * pitch, z = R ? R * (Math.cos(w) - 1) : 0;
      c.style.transform = `translate3d(0,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateX(${(-w).toFixed(5)}rad)`;
      c.shade.style.opacity = Math.min(.6, Math.abs(w) * .75).toFixed(3);
      c.inner.style.borderRadius = `${(bump * vh * .03).toFixed(1)}px`;
    });
    if (t > .56 && !freed) { freed = true; release(); }
  }, () => settle(view, layer, to, y1));
}

export function push({ view, from, to, rect, y0, y1, back, release }) {
  const vw = innerWidth, vh = innerHeight, layer = el('transit'); layer.style.background = STOCK;
  const start = hold(back ? to : from, back ? y1 : y0, 't-full', layer), page = hold(back ? from : to, back ? y0 : y1, 't-full', layer);
  document.body.append(layer); start.scrollTop = back ? y1 : y0; page.scrollTop = back ? y0 : y1;
  const ox = rect.x + rect.w / 2, oy = rect.y + rect.h / 2, big = Math.max(vw / rect.w, vh / rect.h); let freed = false;
  page.style.transformOrigin = '0 0'; start.style.transformOrigin = `${ox}px ${oy}px`;
  return play(back ? 760 : 820, t => {
    const e = back ? 1 - inOut(t) : inOut(t), k = Math.exp(lerp(0, Math.log(big), e)), w = Math.min(vw, rect.w * k), h = Math.min(vh, rect.h * k), g = (k - 1) / (big - 1 || 1);
    const cx = lerp(ox, vw / 2, g), cy = lerp(oy, vh / 2, g), s = Math.max(w / vw, h / vh), ix = (vw - w / s) / 2, iy = (vh - h / s) / 2;
    start.style.transform = `translate(${cx - ox}px,${cy - oy}px) scale(${k})`;
    page.style.transform = `translate(${cx - vw * s / 2}px,${cy - vh * s / 2}px) scale(${s})`; page.style.clipPath = `inset(${iy}px ${ix}px round ${(1 - g) * 14}px)`;
    page.style.opacity = clamp(((back ? 1 - t : t) - .17) / .09); // a cut, not a dissolve: the two titles must not be read together
    if (t > .3 && !freed) { freed = true; release(); }
  }, () => settle(view, layer, to, y1));
}

export function fade({ view, from, to, y1, release }) {
  release(); view.replaceChildren(to); scrollTo(0, y1);
  to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }); return Promise.resolve();
}

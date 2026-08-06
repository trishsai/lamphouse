import { reels } from '../reels.mjs';
import { Film } from './film.js';
import { drum, push, fade, finish } from './transit.js';
import { mount } from './widgets.js';
const root = document.documentElement, view = document.getElementById('view'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const cache = new Map(); let first = true, film = null, undo = () => {}, path = location.pathname, token = 0;
history.scrollRestoration = 'manual';
const reelOf = p => +p.querySelector('[data-reel]').dataset.reel;
const key = p => p.replace(/index\.html$/, '');
const load = p => { p = key(p); if (!cache.has(p)) cache.set(p, fetch(p).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).catch(e => { cache.delete(p); throw e; })); return cache.get(p); };

function start(page) {
  const off = mount(page); film = null;
  if (page.querySelector('.track') && root.classList.contains('gl')) try { film = new Film(page, { play: first && !location.hash && !history.state?.y }); } catch { root.classList.remove('gl'); }
  const f = film; return () => { off(); f?.destroy(); };
}
function chrome(n, title) {
  document.title = title;
  document.querySelectorAll('[data-n][href]').forEach(a => +a.dataset.n === n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
const offset = (page, hash) => { const t = hash && page.querySelector(CSS.escape ? '#' + CSS.escape(hash.slice(1)) : hash); return t; };

async function go(url, { pop = false, y } = {}) {
  finish(); const id = ++token; let html;
  try { html = await load(url.pathname); } catch { location.href = url.href; return; }
  if (id !== token) return;
  const doc = new DOMParser().parseFromString(html, 'text/html'), to = document.adoptNode(doc.querySelector('.page')), from = view.firstElementChild;
  const a = reelOf(from), b = reelOf(to), y0 = scrollY, oldFilm = film, oldUndo = undo;
  if (!pop) { history.replaceState({ y: y0 }, ''); history.pushState({ y: 0 }, '', url); }
  path = url.pathname; let y1 = y ?? 0;
  const at = oldFilm?.frameAt(y0); oldFilm?.freeze(y0);
  const h1 = to.querySelector('h1');
  // The incoming page needs layout before anything can be measured or drawn in it.
  const probe = document.createElement('div'); probe.className = 't-full probe'; probe.append(to); document.body.append(probe);
  undo = start(to); const newFilm = film; newFilm?.freeze(y1); const back = !at && newFilm?.frameAt(y1) === a && a > 0;
  const opt = { view, from, to, a, b, y0, y1, release: () => {} };
  root.classList.add('moving'); chrome(b, doc.title); hideTop(false); if (sheet.open) sheet.close();
  const gl = root.classList.contains('gl');
  const run = calm.matches ? fade(opt) : at === b && b ? push({ ...opt, rect: oldFilm.rect() }) : back && gl ? push({ ...opt, rect: newFilm.rect(), back: true }) : drum(opt);
  probe.remove(); await run; oldUndo();
  newFilm?.freeze(null);
  if (id === token) root.classList.remove('moving');
  const hash = offset(to, url.hash); if (hash) hash.scrollIntoView();
  (hash || (newFilm?.frameAt(y1) && to.querySelector(`.frame[data-n="${newFilm.frameAt(y1)}"] a`)) || h1).focus({ preventScroll: true }); document.getElementById('say').textContent = doc.title;
}

addEventListener('click', e => {
  const l = e.target.closest('a[href]'); if (!l || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || l.target || l.hasAttribute('download')) return;
  const u = new URL(l.href); if (u.origin !== location.origin || !/\/$/.test(u.pathname)) return;
  if (u.pathname === path) { if (u.hash) return; e.preventDefault(); if (sheet.open) sheet.close(); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; }
  e.preventDefault(); go(u);
});
addEventListener('popstate', e => { if (location.pathname !== path) go(new URL(location.href), { pop: true, y: e.state?.y || 0 }); });
let sv; addEventListener('scroll', () => { clearTimeout(sv); sv = setTimeout(() => { if (!root.classList.contains('moving')) history.replaceState({ y: scrollY }, ''); }, 120); }, { passive: true });
const warm = e => { const l = e.target.closest?.('a[href^="/"]'); if (l && !l.hasAttribute('download')) { const p = new URL(l.href).pathname; if (p !== path && p.endsWith('/')) load(p).catch(() => {}); } };
addEventListener('pointerover', warm, { passive: true }); addEventListener('focusin', warm); addEventListener('touchstart', warm, { passive: true });

// Left and right step through the reels, unless something on the page is using those keys.
addEventListener('keydown', e => {
  if (film && e.target.closest('.dots')) return;
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || !/^Arrow(Left|Right)$/.test(e.key) || sheet.open || e.target.closest('input,select,textarea,pre,[data-tv],[tabindex="0"]')) return;
  if (film) { e.preventDefault(); film.act(e.key === 'ArrowRight' ? 'next' : 'prev'); return; }
  const n = reelOf(view.firstElementChild) + (e.key === 'ArrowRight' ? 1 : -1); if (!reels[n]) return;
  e.preventDefault(); if (!e.repeat) go(new URL(reels[n].slug ? `/${reels[n].slug}/` : '/', location));
});

// Header steps aside while reading down, returns on the way up.
const top = document.querySelector('.top'); let ly = scrollY;
function hideTop(h) { top.classList.toggle('away', h); }
addEventListener('scroll', () => { const y = scrollY, d = y - ly; if (Math.abs(d) < 8) return; ly = y; hideTop(d > 0 && y > innerHeight * .6 && !film && !root.classList.contains('moving') && !top.contains(document.activeElement?.closest(':focus-visible'))); }, { passive: true });
top.addEventListener('focusin', () => hideTop(false));

const sheet = document.querySelector('.sheet');
document.querySelector('.menu').addEventListener('click', () => { film?.stop(); sheet.showModal(); sheet.querySelector('[aria-current]')?.focus(); });
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.sheet-x')) sheet.close(); });

undo = start(view.firstElementChild); first = false;
if (history.state?.y && !location.hash) scrollTo(0, history.state.y);

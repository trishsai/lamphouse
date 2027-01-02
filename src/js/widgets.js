import { yaml } from './compose.js';
const say = t => { document.getElementById('say').textContent = t; };
export function mount(page) {
  const ac = new AbortController(), on = (el, k, f, o) => el?.addEventListener(k, f, { signal: ac.signal, ...o });
  // Copy buttons
  on(page, 'click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const l = b.querySelector('[data-label]'), text = b.closest('figure').querySelector('code').textContent;
    try { await navigator.clipboard.writeText(text); b.classList.add('done'); l.textContent = 'Copied'; say('Copied'); }
    catch { const r = document.createRange(); r.selectNodeContents(b.closest('figure').querySelector('code')); getSelection().removeAllRanges(); getSelection().addRange(r); l.textContent = 'Selected, press copy'; }
    clearTimeout(b.t); b.t = setTimeout(() => { b.classList.remove('done'); l.textContent = 'Copy'; }, 1800);
  });
  // Contents list follows the section being read
  const links = [...page.querySelectorAll('.toc a')], secs = links.map(l => page.querySelector(l.hash));
  if (secs.length) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach((l, i) => secs[i] === e.target ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); }), { rootMargin: '-25% 0px -65% 0px' }); secs.forEach(s => io.observe(s)); ac.signal.addEventListener('abort', () => io.disconnect()); }
  // Compose file
  const c = page.querySelector('[data-compose]');
  if (c) {
    const out = c.querySelector('[data-out]'); let old = [];
    const draw = () => { const t = yaml(new Set([...c.querySelectorAll('input[value]:checked')].map(i => i.value))).split('\n'); const was = new Set(old); out.replaceChildren(...t.map(l => { const s = document.createElement('span'); s.textContent = l + '\n'; if (old.length && l.trim() && !was.has(l)) s.className = 'fresh'; return s; })); old = t; };
    draw(); on(c, 'change', draw);
    on(c.querySelector('[data-save]'), 'click', () => { const u = URL.createObjectURL(new Blob([out.textContent], { type: 'text/yaml' })), a = document.createElement('a'); a.href = u; a.download = 'compose.yaml'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e3); });
  }
  // Space needed
  const s = page.querySelector('[data-space]');
  if (s) {
    const draw = () => {
      const n = +s.querySelector('[type=range]').value, tb = n * +s.querySelector('[name=q]:checked').value / 1000, drives = [2, 4, 8, 12, 16, 20, 24], d = drives.find(x => x * .9 > tb * 1.25);
      s.querySelector('output').textContent = n.toLocaleString('en'); s.querySelector('[data-tb]').textContent = tb < 1 ? `${Math.round(tb * 1000)} GB` : `${tb.toFixed(tb < 10 ? 1 : 0)} TB`;
      s.querySelector('[data-adv]').textContent = d ? `One ${d} TB drive leaves room to grow.` : `That is ${Math.ceil(tb * 1.25 / 18)} drives of 20 TB, with room to grow.`;
      s.querySelector('[data-fill]').style.transform = `scaleX(${d ? tb / d : 1})`; s.querySelector('[type=range]').style.setProperty('--p', (n - 10) / 1990);
    };
    draw(); on(s, 'input', draw); on(s, 'submit', e => e.preventDefault());
  }
  tv(page.querySelector('[data-tv]'), on);
  return () => ac.abort();
}
// The living-room demo: one focus, remembered per row, rows slide under it.
function tv(el, on) {
  if (!el) return;
  const scr = el.querySelector('.tv-screen'), rows = [...el.querySelectorAll('.tv-row')], mem = rows.map(() => 0), backs = [...el.querySelectorAll('.tv-back i')], info = el.querySelector('.tv-info'); let r = 0, side = 0, wait;
  const films = JSON.parse(el.dataset.films);
  const items = i => [...rows[i].querySelectorAll('button')];
  const show = focus => {
    rows.forEach((row, i) => { const bs = items(i), b = bs[mem[i]]; bs.forEach((x, k) => { x.tabIndex = i === r && k === mem[i] ? 0 : -1; x.classList.toggle('on', i === r && k === mem[i]); }); const step = bs[1].offsetLeft - bs[0].offsetLeft, ul = row.querySelector('ul'), max = Math.max(0, ul.scrollWidth - ul.clientWidth); ul.style.transform = `translateX(${-Math.min(max, Math.max(0, mem[i] - 1) * step)}px)`; if (i === r && focus) b.focus({ preventScroll: true }); });
    el.querySelector('.tv-rows').style.transform = `translateY(${-rows[r].offsetTop}px)`;
    const f = films[items(r)[mem[r]].dataset.i]; info.querySelector('[data-t]').textContent = f[0]; info.querySelector('[data-m]').textContent = `${f[1]}, ${f[2]}`; info.querySelector('[data-d]').textContent = f[3];
    clearTimeout(wait); wait = setTimeout(() => { side ^= 1; backs[side].style.backgroundImage = `url(/stills/${f[4]}-720.webp)`; backs[side].style.opacity = 1; backs[side ^ 1].style.opacity = 0; }, 0);
  };
  const move = (k, focus) => { const s = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[k]; if (!s) return false; r = Math.min(rows.length - 1, Math.max(0, r + s[0])); mem[r] = Math.min(items(r).length - 1, Math.max(0, mem[r] + s[1])); show(focus); return true; };
  const mode = m => { scr.dataset.mode = m; el.querySelectorAll('[data-mode][aria-pressed]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); el.querySelector('.tv-good').inert = m !== 'good'; };
  on(el.querySelector('.tv-good'), 'keydown', e => { if (move(e.key, true)) e.preventDefault(); });
  on(el.querySelector('.tv-remote'), 'click', e => { const b = e.target.closest('[data-k]'); if (b) { mode('good'); move(b.dataset.k, false); } });
  on(el.querySelector('.tv-remote'), 'keydown', e => { if (move(e.key, false)) e.preventDefault(); });
  on(el.querySelector('.tv-tabs'), 'click', e => { const b = e.target.closest('[data-mode]'); if (b) mode(b.dataset.mode); });
  rows.forEach((row, i) => on(row, 'click', e => { const b = e.target.closest('button'); if (b) { r = i; mem[i] = items(i).indexOf(b); show(true); } }));
  on(window, 'resize', () => show(false)); show(false);
}

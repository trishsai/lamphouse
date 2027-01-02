import { reels, href } from './reels.mjs';
import { MARK } from './art.mjs';
import { a } from './html.mjs';
import { trackHeight } from './js/film.js';
export const mark = (c = 'mark') => `<svg class="${c}" viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="${MARK}"/></svg>`;
const ico = { play: '<path d="M6.500 4.200v11.600L16 10Z"/>', pause: '<path d="M6 4.500h2.800v11H6zM11.200 4.500H14v11h-2.800z"/>', up: '<path class="ln" d="M10 16V4.500M5.500 9 10 4.500 14.500 9"/>', down: '<path class="ln" d="M10 4v11.500M5.500 11l4.500 4.500 4.500-4.500"/>', out: '<path class="ln" d="M6 14 14 6M7.500 6H14v6.500"/>' };
const i = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 20 20" aria-hidden="true">${ico[n]}</svg>`;
// Two sizes of each still, so a phone doesn't download the wide one.
const pic = (n, sizes) => `src="/stills/${n}.webp" srcset="/stills/${n}-720.webp 720w, /stills/${n}.webp 1441w" sizes="${sizes}"`;
const cells = cur => reels.map(r => `<li><a href="${href(r)}" data-n="${r.n}"${r.n === cur ? ' aria-current="page"' : ''}><img ${pic(r.still, '(max-width: 700px) 50vw, 20rem')} alt="" width="1440" height="838" loading="lazy"><span>${r.n ? r.title : 'Start'}</span></a></li>`).join('');
const N = reels.length - 1;

export const home = () => `<div class="page"><main class="home" id="main" data-reel="0">
<div class="track" style="--n:${trackHeight.toFixed(2)}"><div class="stage">
  <canvas class="film" aria-hidden="true"></canvas>
  <h1 class="hero" tabindex="-1"><span class="big">Lamphouse</span> <em class="script">at home</em></h1>
  <ol class="frames">
    <li class="frame words" data-g="0"><p class="kicker">The guide</p><h2>Build your own <em class="script">picture house</em></h2><p>A private movie server,<br>in your home, run by you.</p></li>
    <li class="frame words" data-g="1"><p class="kicker">${['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][N]} reels</p><h2>From the shelf <em class="script">to the sofa</em></h2><p>The box, the software, the films,<br>live channels and your own site.</p></li>
    ${reels.slice(1).map(r => `<li class="frame still" data-g="${r.n + 1}" data-n="${r.n}"><a href="${href(r)}" aria-label="${r.title}. ${r.line}"><img ${pic(r.still, '(max-width: 700px) 100vw, 42rem')} alt="" width="1440" height="838" loading="lazy"><span>${r.title}</span></a></li>`).join('')}
  </ol>
  <div class="hud" data-hud="hero"><button type="button" class="round-l" data-act="skip"><i>${i('play')}</i>Watch the reels</button><button type="button" class="hint" data-act="next">Scroll to explore${i('down')}</button></div>
  <div class="hud" data-hud="intro"><button type="button" class="hint l" data-act="skip">Skip intro${i('play')}</button><button type="button" class="hint" data-act="next">Continue${i('down')}</button></div>
  <div class="hud" data-hud="reels"><div class="which"><p>Reel <span class="count">1 / ${N}</span></p><a class="now" href="/box/"><b>The box</b>${i('out')}</a><span class="bar" aria-hidden="true"><i></i></span></div>
    <div class="keys"><button type="button" data-act="prev" aria-label="Previous reel">${i('up')}</button><button type="button" class="big-k" data-act="toggle" aria-label="Play">${i('play', 'a')}${i('pause', 'b')}</button><button type="button" data-act="next" aria-label="Next reel">${i('down')}</button></div>
    <div class="dots">${reels.slice(1).map(r => `<button type="button" data-act="to" data-to="${r.n + 1}" aria-label="Go to ${r.title}"></button>`).join('')}</div></div>
</div></div>
<section class="after" aria-labelledby="cr-h"><h2 id="cr-h">What it runs on</h2><dl>${[
  ['The player', [['https://jellyfin.org', 'Jellyfin']]], ['Your own TV channels', [['https://tunarr.com', 'Tunarr']]],
  ['Reaching it from anywhere', [['https://tailscale.com', 'Tailscale']]], ['Your own web address', [['https://caddyserver.com', 'Caddy']]],
  ['Downloads', [['https://www.qbittorrent.org', 'qBittorrent']]], ['Copying discs', [['https://www.makemkv.com', 'MakeMKV']]],
  ['Shrinking files', [['https://handbrake.fr', 'HandBrake']]], ['Broadcast TV', [['https://www.silicondust.com', 'HDHomeRun']]],
].map(([k, v]) => `<div><dt>${k}</dt><dd>${v.map(x => a(...x)).join('')}</dd></div>`).join('')}</dl>
<p class="fin">Lamphouse is an independent guide and isn’t connected to these projects. The film frames are public-domain stills from ${reels.slice(1).map(r => `<cite>${r.from.replace(/, \d+$/, '')}</cite>`).join(', ')}, taken from scans at the Internet Archive.</p></section></main></div>`;

export const reel = (r, sections) => {
  const next = reels[(r.n + 1) % reels.length];
  return `<div class="page"><main class="reel" id="main" data-reel="${r.n}">
<header class="rhero"><img ${pic(r.still, '100vw')} alt="Still from ${r.from}" width="1440" height="838" fetchpriority="high"><div class="rh"><p class="count">${r.n} / ${N}</p><h1 tabindex="-1">${r.title}</h1><p class="lede">${r.line}</p>${r.slug === 'films' ? '<a class="hero-shortcut" href="#sources">Explore the four search links <span aria-hidden="true">↓</span></a>' : ''}</div></header>
<div class="rbody"><nav class="toc" aria-label="On this page"><ol>${sections.map(s => `<li><a href="#${s.id}">${s.title}</a></li>`).join('')}</ol></nav><div class="secs">${sections.map(s => s.html).join('')}</div></div>
</main><a class="next" href="${href(next)}"><img ${pic(next.still, '100vw')} alt="" width="1440" height="838" loading="lazy"><span class="next-in"><span>${next.n ? `Next, ${next.n} / ${N}` : 'Rewind'}</span><b>${next.n ? next.title : 'Back to the start'}</b></span></a></div>`;
};

export const shell = (r, body, v) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${r.n ? `${r.title} | Lamphouse` : 'Lamphouse | Build your own movie server'}</title>
<meta name="description" content="${r.line || 'A guide to building your own movie server: the hardware, the software, the films, live channels and an interface worth using.'}">
<meta name="theme-color" content="#060a14"><meta property="og:title" content="${r.n ? r.title : 'Lamphouse'}"><meta property="og:type" content="website"><meta property="og:image" content="${process.env.SITE_URL || ''}/brand/og.png">
<link rel="icon" href="/brand/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/brand/icon-180.png">
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>${r.n ? '' : '<link rel="preload" href="/fonts/script.woff2" as="font" type="font/woff2" crossorigin>'}
<link rel="stylesheet" href="/app.css?${v}">
<script>(function(d){d.classList.add('js');var c=document.createElement('canvas');if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.WebGL2RenderingContext&&c.getContext('webgl2'))d.classList.add('gl')})(document.documentElement)</script>
<script type="module" src="/app.js?${v}"></script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="/" aria-label="Lamphouse, start">${mark()}<span>Lamphouse</span></a>
<nav aria-label="Site"><button class="menu" type="button" aria-haspopup="dialog">Index<sup>${N}</sup></button><a class="pill" href="/box/">Start building${i('out')}</a></nav></header>
<div id="view">${body}</div>
<dialog class="sheet" aria-label="Index"><div class="sheet-top"><p>Index</p><button class="sheet-x" type="button">Close</button></div><ol>${cells(r.n)}</ol></dialog>
<p class="vh" role="status" id="say"></p></body></html>`;

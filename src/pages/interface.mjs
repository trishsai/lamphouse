import fs from 'node:fs';
import { sec, table, steps, defs, more, note, code, copyBtn, esc, a } from '../html.mjs';
const skill = fs.readFileSync(new URL('../../static/skill/lamphouse-tv-ui/SKILL.md', import.meta.url), 'utf8');
const films = [
  ['Metropolis', 1927, 'Fritz Lang', 'A city of towers, and the people underneath who keep it running.', 'metropolis'],
  ['Nosferatu', 1922, 'F. W. Murnau', 'An estate agent takes a long trip to meet a very unusual client.', 'orlok'],
  ['Sherlock Jr.', 1924, 'Buster Keaton', 'A projectionist falls asleep and walks into the film.', 'sherlock'],
  ['A Trip to the Moon', 1902, 'Georges Méliès', 'Six astronomers, one cannon, no plan for getting home.', 'moon'],
  ['Safety Last!', 1923, 'Fred Newmeyer, Sam Taylor', 'A shop clerk climbs a building. The clock is not helping.', 'safety'],
  ['The General', 1926, 'Buster Keaton, Clyde Bruckman', 'He has two loves, and one of them is a steam engine.', 'general'],
  ['Joan of Arc', 1928, 'Carl Theodor Dreyer', 'A trial told almost entirely in faces.', 'joan'],
  ['Dr. Caligari', 1920, 'Robert Wiene', 'A sleepwalker, a showman, and streets that refuse to stand up straight.', 'cesare'],
  sec('design-references', 'A design loop that keeps its promises', `<p>Critly’s repo is useful as a method for making design decisions repeatable. Take the checks and working habits; choose Lamphouse’s own visual direction and keep the controls suited to a TV remote.</p>` + steps([
    ['Set the look first', 'Write down the audience, viewing distance, mood, type, color roles and shape language. Compare two simple screens before adding effects. Keep the chosen direction stable while you tune interaction and spacing.'],
    ['Make the rules concrete', 'For each decision, record what it solves and a value or behavior to reuse: focus visibility, tap target, type scale, spacing steps, motion timing and image sizing. Keep the rules in one project-owned place.'],
    ['Build a real example', 'Show the rule in a working screen or small demo. A written rule alone will not catch a remote-navigation trap or a badly timed transition.'],
    ['Check what can be measured', 'Run automated checks for contrast, hit areas, labels, overflow, type and image stability. Keep the policy fixed while you fix the interface; changing thresholds just to green the check hides defects.'],
    ['Review what tools cannot judge', 'Look at screenshots at phone and desktop sizes. Squint for hierarchy, count nested boxes and edges, and name the screen’s main job. Review open, focus, empty, loading, error and reduced-motion states too.'],
    ['Measure performance separately', 'Check load, interaction delay and animation smoothness on a real device. A clean visual audit does not prove that scrolling or playback feels fast.'],
  ]) + `<h3>What the audit cannot decide</h3>` + `<p>An automated check can identify measurable problems and point out uncertain cases, such as text over an image. It cannot decide whether the visual direction is distinctive, whether a phrase is clear, or whether a screen feels right. Review those cases in screenshots and keep a short note when an exception is intentional.</p>` + `<h3>What Critly builds on</h3>` + table('Critly source projects and standards', ['Source', 'Useful contribution'], [
    [a('https://github.com/gustavo-fior/craft', 'Craft'), 'The project’s notice says its original site, design language, demo framework, skill generator and early concepts build on Craft. Critly separately credits its own additions.'],
    [a('https://github.com/gholtzap/lintapple', 'lintapple'), 'Helpers used by Critly’s checker; useful precedent for turning design guidance into measurable checks.'],
    [a('https://github.com/shadcn-ui/lint', '@shadcn/lint'), 'Another credited source for checker helpers.'],
    [a('https://developer.apple.com/design/human-interface-guidelines/', 'Apple HIG'), 'Interaction, controls, accessibility and platform behavior.'],
    [a('https://m3.material.io/', 'Material Design'), 'State layers, motion and cross-device interaction patterns.'],
    [a('https://www.nngroup.com/', 'Nielsen Norman Group'), 'Hierarchy, readability and usability research used by several concepts.'],
    [a('https://developer.mozilla.org/', 'MDN'), 'Browser behavior and web-platform references for focus, motion and layout.'],
    [a('https://web.dev/', 'web.dev'), 'Loading, image, animation and performance guidance.'],
    [a('https://motion.dev/', 'Motion'), 'Animation primitives and shared-layout examples in Critly’s implementation.'],
    [a('https://audio.raphaelsalaja.com', '@web-kits/audio'), 'Synthesized UI sound examples. Use sound only for a clear confirmation and keep it quiet and optional.'],
  ]) + `<h3>Keep the project’s own character</h3>` + `<p>Critly’s published concepts span direction, identity, layout, color, typography, interaction, motion, sound, mobile behavior, content, data and performance. Translate a principle to the screen’s job instead of transplanting a component or aesthetic. For Lamphouse, the useful checks are sofa-distance readability, remote focus, predictable back behavior, fast poster browsing, quiet feedback and reduced-motion support.</p>` + note('Critly’s implementation uses Next.js, Tailwind CSS, typed MDX, Base UI, Motion and next-themes. Those are implementation choices for Critly, not requirements for this guide. Krida is a personal portfolio reference, so it informs project-page clarity rather than the TV interface.')),
];
const poster = ([t, y, , , img], i) => `<li><button type="button" tabindex="${i ? -1 : 0}" data-i="${i}" aria-label="${t}, ${y}"><img src="/stills/${img}-720.webp" alt="" loading="lazy" width="1440" height="838"><span>${t}</span></button></li>`;
const row = (name, order) => `<div class="tv-row"><h4>${name}</h4><ul>${order.map((n, i) => poster(films[n], n)).join('')}</ul></div>`;
export default [
  sec('why', 'Why most IPTV apps feel bad', `<p>They show you the plumbing. Ten thousand rows, sorted by country code, each with a stretched logo and a codec name. The server’s filing system became the interface.</p><p>You own the library, so you can start from the evening instead. Try both below. Click the screen, then use your arrow keys or the remote.</p>
<div class="tv" data-tv data-films='${esc(JSON.stringify(films)).replace(/'/g, '&#39;')}'>
  <div class="tv-tabs" role="group" aria-label="Interface style"><button type="button" aria-pressed="false" data-mode="plain">The usual list</button><button type="button" aria-pressed="true" data-mode="good">Designed for a sofa</button></div>
  <div class="tv-set"><div class="tv-screen" data-mode="good">
    <div class="tv-good" role="group" aria-label="Demo TV interface, use the arrow keys">
      <div class="tv-back" aria-hidden="true"><i></i><i></i></div>
      <div class="tv-info" aria-live="polite"><p data-t>Metropolis</p><p data-m>1927, Fritz Lang</p><p data-d>${films[0][3]}</p></div>
      <div class="tv-rows">${row('Pick up where you stopped', [0, 1, 2, 3, 4, 5, 6, 7])}${row('Under an hour and a half', [7, 5, 4, 6, 2, 1, 3, 0])}</div>
    </div>
    <ol class="tv-plain" aria-hidden="true">${['US| CINEMA 1 FHD ◉ HEVC', 'US| CINEMA 1 HD (BACKUP)', 'US| CINEMA 1 SD', 'UK: MOVIES 24 ᴿᴬᵂ 60FPS', 'UK: MOVIES 24 +1', '##### CLASSIC #####', 'XX| Metropolis.1927.1080p', 'XX| Metropolis_1927_(1)', 'XX| nosferatu FINAL', 'DE| KINO 4K UHD ³⁸⁴⁰ᴾ', 'DE| KINO 4K UHD (2)', 'FR| CINE+ [NO EPG]', 'FR| CINE+ [NO EPG] 2'].map((t, i) => `<li><span>${1041 + i}</span><b>TV</b>${t}<em>No information</em></li>`).join('')}</ol>
  </div></div>
  <div class="tv-remote" role="group" aria-label="Remote"><button type="button" data-k="ArrowUp" aria-label="Up">${arrow(0)}</button><button type="button" data-k="ArrowLeft" aria-label="Left">${arrow(-90)}</button><button type="button" data-k="ArrowRight" aria-label="Right">${arrow(90)}</button><button type="button" data-k="ArrowDown" aria-label="Down">${arrow(180)}</button></div>
</div>`, 'wide'),
  sec('levels', 'Three ways to do it, by effort', defs([
    ['An evening: restyle Jellyfin', 'Paste your own CSS into its web interface. It changes browsers and any app built on the web client, but not native TV apps.'],
    ['A few weekends: write your own client', 'Jellyfin keeps doing the hard work. You build a web app that asks it what to show and plays the result.'],
    ['Somewhere between: a Stremio add-on', 'Publish your library as a small web service and let Stremio’s apps display it. You get every platform, and give up control of the look.'],
  ])),
  sec('css', 'Restyle Jellyfin', `<p>Go to Dashboard, Branding, and paste this under Custom CSS. Then change the values until it feels like yours.</p>` + code('Custom CSS', `/* Bigger, calmer posters with an unmistakable focus */
.cardScalable, .cardImageContainer { border-radius: 14px; overflow: hidden; }
.card { transition: transform 160ms cubic-bezier(.23, 1, .32, 1); }
.card:focus-within, .card:hover { transform: scale(1.06); z-index: 2; }
.card:focus-within .cardScalable { outline: 4px solid #fff; outline-offset: 4px; }

/* Hide the clutter */
.cardOverlayContainer .cardOverlayButton { opacity: 0; }
.card:hover .cardOverlayButton { opacity: 1; }

@media (prefers-reduced-motion: reduce) { .card { transition: none; } }`) + note('Class names change between Jellyfin versions. If a rule stops working after an update, inspect the page and use the new name.')),
  sec('client', 'Write your own client', `<p>The official kit handles signing in and talking to the server. Version 1.0 matches Jellyfin 12.</p>` + code('Install', `npm create vite@latest my-cinema -- --template vanilla-ts
cd my-cinema && npm i @jellyfin/sdk axios hls.js`) + code('library.ts', `import { Jellyfin } from '@jellyfin/sdk';
import { getAuthenticationApi } from '@jellyfin/sdk/lib/utils/api/authentication-api';
import { getImageApi } from '@jellyfin/sdk/lib/utils/api/image-api';
import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api/library-api';

const jellyfin = new Jellyfin({
  clientInfo: { name: 'My Cinema', version: '1.0.0' },
  deviceInfo: { name: 'Living room', id: 'living-room-1' },
});
export const api = jellyfin.createApi('http://192.168.1.20:8096');

export async function signIn(name: string, password: string) {
  const { data } = await getAuthenticationApi(api).authenticateUserByName({
    authenticateUserByName: { Username: name, Pw: password },
  });
  return data.User!.Id!;
}

export async function resume(userId: string) {
  const { data } = await getLibraryApi(api).getItems({
    userId, recursive: true, limit: 12,
    includeItemTypes: ['Movie'], filters: ['IsResumable'],
    sortBy: ['DatePlayed'], sortOrder: ['Descending'],
  });
  return data.Items!.map(film => ({
    id: film.Id!, title: film.Name!, year: film.ProductionYear,
    poster: getImageApi(api).getItemImageUrl(film, 'Primary', { fillWidth: 440 }),
  }));
}`) + code('player.ts, for films and live channels', `import Hls from 'hls.js';

export function play(video: HTMLVideoElement, url: string) {
  if (!Hls.isSupported()) { video.src = url; return () => {}; }
  const hls = new Hls({ maxBufferLength: 30 });
  hls.loadSource(url);
  hls.attachMedia(video);
  hls.on(Hls.Events.ERROR, (_, e) => {
    if (!e.fatal) return;
    if (e.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
    else if (e.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
  });
  return () => hls.destroy();
}`) + note('Ask Jellyfin’s PlaybackInfo endpoint for the URL to play. It compares the film with what your player supports and only converts when it must.')),
  sec('remote', 'Make the arrow keys feel right', `<p>This is the part most home-made apps get wrong, and the demo above runs on it. Each row remembers where you were, and focus moves the instant a key goes down.</p>` + code('remote.ts', `const rows = [...document.querySelectorAll('.row')];
const memory = rows.map(() => 0);
let r = 0;

addEventListener('keydown', e => {
  const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
  if (!step) return;
  e.preventDefault();
  r = clamp(r + step[0], 0, rows.length - 1);
  const items = rows[r].querySelectorAll('button');
  memory[r] = clamp(memory[r] + step[1], 0, items.length - 1);
  items[memory[r]].focus({ preventScroll: true });
  slide(rows[r], memory[r]);          // the row moves, focus stays put
});`)),
  sec('stremio', 'Or appear inside Stremio', `<p>A Stremio add-on is a small web service that answers questions like “what do you have?” and “where is it?”. This one offers a single film from your own server.</p>` + code('addon.js', `const { addonBuilder, serveHTTP } = require('stremio-addon-sdk');

const builder = new addonBuilder({
  id: 'home.lamphouse', version: '1.0.0', name: 'My shelf',
  description: 'Films from my own server',
  resources: ['catalog', 'stream'], types: ['movie'], idPrefixes: ['tt'],
  catalogs: [{ type: 'movie', id: 'shelf', name: 'My shelf' }],
});

const films = {
  tt0017136: { name: 'Metropolis', url: 'https://films.example.com/metropolis.mp4' },
};

builder.defineCatalogHandler(async () => ({
  metas: Object.entries(films).map(([id, f]) => ({ id, type: 'movie', name: f.name })),
}));
builder.defineStreamHandler(async ({ id }) => ({
  streams: films[id] ? [{ title: 'Home server', url: films[id].url }] : [],
}));

serveHTTP(builder.getInterface(), { port: 7000 });`) + note('Stremio needs the add-on served over https, except on the same computer. Keep it private to your household.')),
  sec('skill', 'A skill for your coding assistant', `<p>If you build with an AI assistant, give it this file. It holds the sizes, focus rules and checks from this reel, so the result starts out feeling like a cinema and not like a channel list.</p>
<figure class="code tall"><figcaption><span>SKILL.md</span><a class="copy" href="/skill/lamphouse-tv-ui/SKILL.md" download="SKILL.md">Download</a>${copyBtn()}</figcaption><pre tabindex="0" aria-label="SKILL.md"><code>${esc(skill)}</code></pre></figure>` + code('Where it goes, for Claude Code', `mkdir -p .claude/skills/lamphouse-tv-ui
mv ~/Downloads/SKILL.md .claude/skills/lamphouse-tv-ui/

# then ask for what you want:
# "Use lamphouse-tv-ui to design a home screen for my Jellyfin library.
#  Mostly film noir. It should feel like a late-night video shop."`)),
];
function arrow(r) { return `<svg viewBox="0 0 20 20" aria-hidden="true" style="transform:rotate(${r}deg)"><path d="M10 5l6 9H4Z"/></svg>`; }

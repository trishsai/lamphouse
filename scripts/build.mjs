import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url'; import esbuild from 'esbuild';
const root = fileURLToPath(new URL('..', import.meta.url)), out = path.join(root, 'dist'), p = (...a) => path.join(root, ...a);
async function build() {
  const { reels } = await import('../src/reels.mjs'), { home, reel, shell } = await import('../src/layout.mjs');
  // Files are written over the old ones and leftovers go last, so the site stays whole while it rebuilds.
  fs.mkdirSync(out, { recursive: true });
  // Skip the "._" sidecar files macOS writes on external drives.
  const list = d => fs.readdirSync(d, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(d, path.join(e.parentPath, e.name)));
  const own = list(p('static')).filter(f => !path.basename(f).startsWith('._'));
  for (const f of own) { const a = p('static', f), b = path.join(out, f); if (fs.existsSync(b) && fs.statSync(b).size === fs.statSync(a).size && fs.readFileSync(b).equals(fs.readFileSync(a))) continue; fs.mkdirSync(path.dirname(b), { recursive: true }); fs.writeFileSync(b, fs.readFileSync(a)); }
  fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
  for (const [f, t] of [['-variable/archivo/files/archivo-latin-standard-normal', 'archivo'], ['-variable/martian-mono/files/martian-mono-latin-wght-normal', 'martian'], ['/mrs-saint-delafield/files/mrs-saint-delafield-latin-400-normal', 'script']])
    fs.copyFileSync(p('node_modules', '@fontsource' + f + '.woff2'), path.join(out, 'fonts', t + '.woff2'));
  await esbuild.build({ entryPoints: { app: p('src/js/main.js') }, outdir: out, bundle: true, minify: true, format: 'esm', target: 'es2022' });
  await esbuild.build({ entryPoints: { app: p('src/css/app.css') }, outdir: out, bundle: true, minify: true, external: ['/fonts/*'], target: ['chrome111', 'safari16.4', 'firefox115'] });
  const v = Date.now().toString(36);
  for (const r of reels) {
    const body = r.n ? reel(r, (await import(`../src/pages/${r.slug}.mjs`)).default) : home();
    fs.mkdirSync(path.join(out, r.slug), { recursive: true });
    fs.writeFileSync(path.join(out, r.slug, 'index.html'), shell(r, body, v));
  }
  fs.writeFileSync(path.join(out, '404.html'), shell(reels[0], `<div class="page"><main class="lost" id="main" data-reel="0"><h1>Missing reel</h1><p>There is no page at this address.</p><p><a class="btn" href="/">Go to the start</a></p></main></div>`, v));
  const keep = new Set([...own, 'app.js', 'app.css', '404.html', ...['archivo', 'martian', 'script'].map(f => `fonts/${f}.woff2`), ...reels.map(r => path.join(r.slug, 'index.html'))]);
  for (const f of list(out)) if (!keep.has(f)) fs.rmSync(path.join(out, f), { force: true });
}
if (process.argv.includes('--child')) { await build(); process.exit(); }
if (!process.argv.includes('--serve')) { await build(); console.log('Built dist/'); }
else {
  const make = () => spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--child'], { stdio: 'inherit' });
  make(); let t; for (const d of ['src', 'static']) fs.watch(p(d), { recursive: true }, (_, f) => { if (path.basename(f || '').startsWith('._')) return; clearTimeout(t); t = setTimeout(make, 120); });
  const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg', py: 'text/x-python; charset=utf-8', md: 'text/markdown; charset=utf-8' };
  const port = +process.env.PORT || 4321;
  http.createServer((q, s) => {
    let f = path.join(out, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))), code = 200;
    if (!f.startsWith(out)) { s.writeHead(403).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { f = path.join(out, '404.html'); code = 404; }
    s.writeHead(code, { 'content-type': types[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(s);
  }).listen(port, () => console.log(`Lamphouse: http://localhost:${port}`));
}

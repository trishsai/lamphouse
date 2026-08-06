// Reads the built pages and fails on broken links, missing files, duplicate ids and missing basics.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dist = fileURLToPath(new URL('../dist', import.meta.url)), bad = [];
const pages = fs.readdirSync(dist, { recursive: true }).filter(f => f.endsWith('.html') && !path.basename(f).startsWith('._'));
const read = f => fs.readFileSync(path.join(dist, f), 'utf8'), ids = h => [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
for (const f of pages) {
  const h = read(f), own = ids(h), say = m => bad.push(`${f}: ${m}`);
  own.filter((x, i) => own.indexOf(x) !== i).forEach(x => say(`duplicate id ${x}`));
  if ((h.match(/<h1/g) || []).length !== 1) say('needs exactly one h1');
  if (!/<title>.+<\/title>/.test(h) || !/name="description" content=".+"/.test(h)) say('title or description missing');
  if (/undefined|\[object|NaN/.test(h.replace(/<code>[\s\S]*?<\/code>/g, ''))) say('leaked value');
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]*)"/g)) {
    if (/^https?:/.test(u)) { if (!u.startsWith('https:')) say(`insecure link ${u}`); continue; }
    const [p, hash] = u.replace(/\?[^#]*/, '').split('#'); let t = p ? path.join(dist, p) : path.join(dist, f);
    if (p.endsWith('/')) t = path.join(t, 'index.html');
    if (!fs.existsSync(t)) say(`missing ${u}`); else if (hash && !ids(fs.readFileSync(t, 'utf8')).includes(hash)) say(`no target for ${u}`);
  }
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`${pages.length} pages checked, no problems.`);

// Writes the logo files in static/brand. Needs Python with fonttools and brotli; PNG export uses macOS.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { MARK } from '../src/art.mjs'; import { reels } from '../src/reels.mjs';
const root = fileURLToPath(new URL('..', import.meta.url)), out = path.join(root, 'static/brand'), NAVY = '#060a14', INK = '#eef3fa', AMBER = '#ffb45e';
const py = `
import sys,json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
f=instantiateVariableFont(TTFont(sys.argv[1]),{"wght":650,"wdth":100})
g=f.getGlyphSet();cm=f.getBestCmap();u=f["head"].unitsPerEm;x=0;d="";b=BoundsPen(g)
for c in "Lamphouse":
  n=cm[ord(c)];t=(100/u,0,0,-100/u,x,0);p=SVGPathPen(g,lambda v:("%.2f"%v).rstrip("0").rstrip("."));g[n].draw(TransformPen(p,t));g[n].draw(TransformPen(b,t));d+=p.getCommands();x+=g[n].width*100/u-3
print(json.dumps([d,b.bounds]))`;
const [word, [x0, y0, x1, y1]] = JSON.parse(execFileSync('python3', ['-c', py, path.join(root, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2')], { encoding: 'utf8' }));
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const markAt = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" fill-rule="evenodd" d="${MARK}"/>`;
const wordAt = (x, base, s, c) => `<path transform="translate(${x - x0 * s} ${base}) scale(${s})" fill="${c}" d="${word}"/>`;
const save = (n, s) => fs.writeFileSync(path.join(out, n), s);
const plate = r => `<rect width="64" height="64" rx="${r}" fill="${NAVY}"/>${markAt(9, 8.5, .72, INK)}`;
save('icon.svg', svg(64, 64, plate(13))); save('icon-square.svg', svg(64, 64, plate(0)));
save('mark.svg', svg(64, 64, markAt(0, 0, 1, NAVY))); save('mark-light.svg', svg(64, 64, markAt(0, 0, 1, INK)));
const lockW = Math.ceil(118 + (x1 - x0) * 1.08), lock = c => `${markAt(0, 4, 1.5, c)}${wordAt(112, 94, 1.08, c)}`, LH = 122;
save('lockup.svg', svg(lockW, LH, lock(NAVY))); save('lockup-light.svg', svg(lockW, LH, lock(INK)));
const at = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 64})"><rect width="64" height="64" rx="13" fill="${INK}"/>${markAt(9, 8.5, .72, NAVY)}</g>`;
save('sheet.svg', svg(1200, 420, `<rect width="1200" height="420" fill="${NAVY}"/><g transform="translate(80 70) scale(${760 / lockW})">${lock(INK)}</g>${at(80, 280, 80)}${at(190, 312, 48)}${at(268, 328, 32)}${at(330, 344, 16)}`));
// Share picture: the wordmark on the dusk sky, over a pulled strip of film.
const W = 430, H = 250, still = n => `data:image/jpeg;base64,${fs.readFileSync(path.join(root, 'static/stills', n + '.jpg')).toString('base64')}`;
let holes = '', frames = ''; for (let x = 8; x < 1500; x += 36) holes += `<rect x="${x}" y="-36" width="20" height="24" rx="4"/><rect x="${x}" y="${H + 12}" width="20" height="24" rx="4"/>`;
['nosferatu', 'sherlock', 'metropolis'].forEach((n, i) => { frames += `<image x="${i * (W + 18)}" y="0" width="${W}" height="${H}" preserveAspectRatio="none" href="${still(n)}"/>`; });
const ws = 1000 / (x1 - x0);
save('og.svg', svg(1200, 630, `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1f3f"/><stop offset=".45" stop-color="#4f86b8"/><stop offset=".58" stop-color="#a9c8e0"/><stop offset=".64" stop-color="#1b3557"/><stop offset="1" stop-color="${NAVY}"/></linearGradient></defs><rect width="1200" height="630" fill="url(#s)"/>${wordAt(100, 200, ws, '#fff')}<g transform="translate(-50 390) rotate(-5)"><rect x="-100" y="-50" width="1700" height="${H + 100}" fill="#0b080c"/><g fill="#6f9cc4">${holes}</g>${frames}</g>`));
const swift = `import AppKit
let a=CommandLine.arguments,im=NSImage(contentsOfFile:a[1])!,w=Int(a[3])!,h=Int(a[4])!
let r=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:w,pixelsHigh:h,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:r);NSGraphicsContext.current!.imageInterpolation = .high
im.draw(in:NSRect(x:0,y:0,width:w,height:h));try! r.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:a[2]))`;
if (process.platform === 'darwin') { const t = path.join(fs.mkdtempSync('/tmp/lamp-'), 'p.swift'); fs.writeFileSync(t, swift);
  for (const [i, o, w, h] of [['icon-square.svg', 'icon-180.png', 180, 180], ['icon.svg', 'icon-512.png', 512, 512], ['og.svg', 'og.png', 1200, 630], ['lockup.svg', 'lockup.png', lockW * 2, LH * 2], ['sheet.svg', 'logo-sheet.png', 1200, 420]]) execFileSync('swift', [t, path.join(out, i), path.join(out, o), w, h].map(String)); fs.rmSync(path.dirname(t), { recursive: true }); }
for (const f of ['og.svg', 'sheet.svg', 'icon-square.svg']) fs.rmSync(path.join(out, f));

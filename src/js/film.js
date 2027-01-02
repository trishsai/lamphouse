// The reel on the start page. One strip of film, drawn on the GPU.
// p = 0: the strip hangs across the sky. p = 1: it has turned upright and one frame sits in the gate.
// After that, `at` is the number of the frame in the gate. Every measurement along the way is in KEYS.
import { reels } from '../reels.mjs';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const AMBIENT = 80;                                  // ms between pictures while only the clouds and the strip's sway move
const step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const INTRO = 2;                              // text frames before the first chapter
const GATES = INTRO + reels.length - 1, FLY = 1.5, SEG = .9, REST = .35, SUB = 26, E = .115, G = .035, RATIO = 1440 / 838, RAD = Math.PI / 180;
export const trackHeight = 1 + FLY + (GATES - 1) * SEG + REST;
// p, anchor x, anchor y, strip width, frame length, heading, wave size, place of the steepest fall
const KEYS = [
  [0,   1.42, .735, .415, 1.45,   2, 25,  -.6],
  [.17, 1.35, .74, .405, 1.45,   0, 26,  -.9],
  [.30, 1.13, .80, .365, 1.45,  -5, 30, -1.6],
  [.40,  .84, .83, .32,  1.36,  -9, 33, -1.5],
  [.50,  .67, .76, .30,  1.30, -20, 32, -1.4],
  [.60,  .60, .67, .38,  1.12, -45, 12, -1.3],
  [.68,  .57, .61, .52,   .92, -61,  7, -1.2],
  [.82,  .52, .53, .84,   .66, -78,  3, -1.1],
  [1,    .50, .50, 1.1,   .545, -90, 0, -1],
];
const slopes = KEYS[0].map((_, c) => { const d = KEYS.slice(1).map((k, i) => (k[c] - KEYS[i][c]) / (k[0] - KEYS[i][0])); return KEYS.map((_, i) => !i || i === KEYS.length - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); });
function key(p, c) { let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1], h = b[0] - a[0], t = clamp((p - a[0]) / h), u = t * t, v = u * t; return (2 * v - 3 * u + 1) * a[c] + (v - 2 * u + t) * h * slopes[c][i] + (3 * u - 2 * v) * b[c] + (v - u) * h * slopes[c][i + 1]; }

const QUAD = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const COMMON = `#version 300 es
precision highp float;uniform vec2 res,sun;uniform float p,time,fade;out vec4 o;
float hash(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 q){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(q);q=q*2.03+7.1;a*=.5;}return s;}`;
const SKY = COMMON + `
void main(){vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);float y=f.y/res.y;vec2 d=(f-sun)/res.y;float r=length(d*vec2(.72,1.));
 vec3 c=mix(vec3(.045,.125,.27),vec3(.17,.40,.68),smoothstep(-.02,.42,y));
 c=mix(c,vec3(.60,.77,.90),smoothstep(.32,.66,y)*.85);
 c=mix(c,vec3(.045,.10,.20),smoothstep(sun.y/res.y+.005,.93,y));
 if(p<.92){float cl=fbm(vec2(f.x/res.y*1.7+time*.006,y*8.5-f.x/res.y*.35));c+=vec3(.62,.72,.8)*pow(max(0.,cl-.42),1.4)*1.1*smoothstep(.02,.4,y)*(1.-smoothstep(.62,.9,y));}
 c+=vec3(1.,.93,.82)*(exp(-r*r*42.)*.85+exp(-r*4.4)*.40)*(1.-p*.35)*(1.-.72*smoothstep(-.01,.16,d.y));
 float b=exp(-pow((y-.5)/.21,2.));vec3 g=mix(vec3(.010,.018,.036),vec3(.165,.355,.60),b);g+=vec3(.35,.5,.65)*(exp(-abs(y-.5)*26.)*.16);
 g*=1.-.35*smoothstep(.25,.75,abs(f.x/res.x-.5));
 c=mix(c,g,smoothstep(.5,.92,p));
 c*=1.-.45*smoothstep(.84,1.,y)*(1.-p);c+=(hash(f+fract(time)*91.)-.5)*.018;o=vec4(c*fade,1.);}`;
const FLARE = COMMON + `
void main(){vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),d=(f-sun)/res.y;float r=length(d),k=(1.-smoothstep(.5,.84,p))*fade;
 float a=atan(d.y,d.x),ray=pow(abs(cos(a*3.+.4)),40.)*exp(-r*16.)*.35;
 vec3 c=vec3(1.,.95,.86)*(exp(-r*r*2600.)*1.1+exp(-r*26.)*.46+ray)+vec3(1.,.72,.46)*exp(-r*7.)*.20+vec3(.75,.88,1.)*exp(-abs(d.y)*340.)*exp(-abs(d.x)*6.)*.5;
 o=vec4(c*k,0.);}`;
const VS = `#version 300 es
in vec2 pos;in vec3 t;uniform vec2 res;out vec2 uv;out float dd;out vec2 px;
void main(){uv=t.xy;dd=t.z;px=pos;gl_Position=vec4(pos.x/res.x*2.-1.,1.-pos.y/res.y*2.,0.,1.);}`;
const FS = COMMON + `
in vec2 uv;in float dd;in vec2 px;uniform sampler2D tex,ink;uniform float len,soft,gate,cell,at,head,has;
float box(vec2 q,vec2 b,float r){q=abs(q)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 float w=max(fwidth(uv.x),1e-4),s=max(w,soft),x=min(uv.x,1.-uv.x),al=(uv.y-.5)*len;
 float a=smoothstep(0.,s*1.5,x);if(dd>head)discard;
 float hy=(fract(uv.y*8.)-.5)*len/8.,h=box(vec2(x-.066,hy),vec2(.0235,min(len/8.*.29,.05)),.009);
 float hole=1.-smoothstep(-s,s,h),k=box(vec2(uv.x-.5,al),vec2(.5-${E},len*.5-${G}),.012),win=1.-smoothstep(-s,s,k);
 vec2 q=vec2((uv.x-${E})/(1.-2.*${E}),(al+len*.5-${G})/(len-2.*${G}));float wa=(1.-2.*${E})/(len-2.*${G});
 if(gate<.5){q=vec2(q.y,1.-q.x);wa=1./wa;}
 vec2 z=wa>${RATIO.toFixed(4)}?vec2(1.,${RATIO.toFixed(4)}/wa):vec2(wa/${RATIO.toFixed(4)},1.);q=(q-.5)*z+.5;
 vec2 sd=(px-sun)/res.y;float r=length(sd),back=exp(-r*r*9.)*(1.-smoothstep(.55,.9,p)),hero=1.-smoothstep(.35,.8,p);
 vec3 stock=vec3(.030,.020,.030)+vec3(.55,.20,.07)*back*.16;
 float ln=uv.x<.5?uv.y:fract(uv.y+.37),iy=(x-.006)/.030;
 float pr=iy>0.&&iy<1.?texture(ink,vec2(ln,uv.x<.5?1.-iy:iy)).r:0.;
 stock+=vec3(1.,.50,.17)*pr*(.55+back)*(1.-step(.001,soft));
 vec3 im=soft>0.?textureLod(tex,q,5.).rgb:texture(tex,q).rgb;im=mix(vec3(.12,.14,.22),im,has);
 float l=dot(im,vec3(.3,.59,.11)),hu=uv.x*.62+dd*.24+.08*sin(dd*2.1)+time*.012;
 vec3 ir=vec3(.66,.66,.74)+vec3(.30,.27,.24)*cos(6.2832*(hu+vec3(.05,.44,.62)));
 vec3 film=mix(vec3(.055,.06,.14),vec3(.80,.88,.96),pow(l,.85))*mix(vec3(.9),ir*1.25,.8);
 film=film*(.62+.5*back)+ir*vec3(1.,.95,.9)*back*(.10+.36*l)+vec3(1.,.93,.82)*back*back*.17;film*=mix(.34,1.,hero);
 if(soft>0.){film=mix(film*.42,vec3(.10,.12,.34),.45)+ir*.07;}
 float on=1.-smoothstep(.28,.72,abs(cell-.5+uv.y-at));
 vec3 g=im*mix(.10,1.,on)*mix(.25,1.,smoothstep(.5,.92,p));
 vec3 c=mix(stock,gate>.5?g:film,win);
 float yy=px.y/res.y,v=smoothstep(-.02,.24,yy)*(1.-smoothstep(.80,1.02,yy));c*=mix(1.,mix(.12,1.,v),smoothstep(.6,1.,p));c*=1.-.6*smoothstep(.84,1.,yy)*hero;
 a*=mix(.985,gate>.5?1.:.93,win)*(1.-hole);
 if(soft>0.){a*=(1.-smoothstep(.45,.85,p))*.94;}
 a*=fade;o=vec4(c*a,a);}`;

export class Film {
  constructor(root, { play = false, quiet = false } = {}) {
    this.root = root; const $ = s => root.querySelector(s);
    this.stage = $('.stage'); this.hero = $('.hero'); this.canvas = $('.film'); this.frames = [...root.querySelectorAll('.frame')]; this.hud = [...root.querySelectorAll('[data-hud]')];
    this.t = this.goal = 0; this.mx = this.tx = 0; this.frozen = null; this.ac = new AbortController(); this.born = performance.now(); this.enter = play ? 0 : 1; this.quiet = quiet;
    const gl = this.gl = this.canvas.getContext('webgl2', { antialias: true, alpha: false, premultipliedAlpha: true });
    if (!gl) throw new Error('no webgl');
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const make = (v, f, names) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, v)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(pr, 0, 'pos'); gl.bindAttribLocation(pr, 1, 't'); gl.linkProgram(pr); const u = {}; for (const n of ['res', 'sun', 'p', 'time', 'fade', ...names]) u[n] = gl.getUniformLocation(pr, n); return { pr, u }; };
    this.sky = make(QUAD, SKY, []); this.flare = make(QUAD, FLARE, []); this.strip = make(VS, FS, ['tex', 'ink', 'len', 'soft', 'gate', 'cell', 'at', 'head', 'has']);
    this.empty = gl.createVertexArray(); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.buf = new Float32Array(20 * (SUB + 1) * 2 * 5); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
    gl.enable(gl.BLEND); this.tex = new Map(); this.ink = this.print();
    this.on(window, 'scroll', () => { if (this.frozen == null) this.kick(); });
    this.ro = new ResizeObserver(() => { this.size(); this.dirty = 1; this.kick(); }); this.ro.observe(this.stage);
    this.on(this.stage, 'pointermove', e => { if (e.pointerType === 'mouse') { this.tx = e.clientX / this.vw * 2 - 1; this.kick(); } });
    // Tabbing to a frame brings that frame into the gate.
    this.on(this.stage, 'focusin', e => { const f = e.target.closest('.frame'); if (f && e.target.matches(':focus-visible')) { this.stop(); scrollTo(0, this.scrollFor(+f.dataset.g)); } });
    this.on(document, 'visibilitychange', () => { if (document.hidden) { this.hold(); clearTimeout(this.idle); } else this.kick(); });
    this.on(this.canvas, 'webglcontextlost', e => { e.preventDefault(); document.documentElement.classList.remove('gl'); this.destroy(); });
    // Anything the visitor does takes the reel out of autoplay.
    const halt = e => { if (!e.target.closest?.('[data-act]')) this.stop(); };
    for (const k of ['wheel', 'touchmove']) this.on(window, k, halt); this.on(window, 'keydown', e => { if (/^(Arrow|Page|Home|End| |Tab)/.test(e.key)) halt(e); }, { capture: true });
    this.on(root, 'click', e => { const b = e.target.closest('[data-act]'); if (b) this.act(b.dataset.act, +b.dataset.to); });
    this.size(); this.t = this.goal = this.read(); this.draw(); this.kick(); if (play) this.play(); else this.label();
  }
  on(el, k, f, o) { el.addEventListener(k, f, { signal: this.ac.signal, passive: k !== 'webglcontextlost', ...o }); }
  size() {
    const vw = this.vw = this.stage.clientWidth || innerWidth, vh = this.vh = this.stage.clientHeight || innerHeight, tall = this.tall = vw / vh < .85;
    this.W = Math.min(1.1 * vh, vw * (tall ? 1.1 : .9)); this.len = tall ? clamp(.6 * vh / this.W, .6, 1.3) : .545; // strip width and frame length, in the gate
    this.fw = this.W * (1 - 2 * E); this.fh = this.W * (this.len - 2 * G);
    const dpr = Math.min(devicePixelRatio || 1, 1.75), w = Math.round(vw * dpr), h = Math.round(vh * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; this.gl.viewport(0, 0, w, h); }
    for (const f of this.frames) { f.style.width = this.fw + 'px'; f.style.height = this.fh + 'px'; }
    this.stage.style.setProperty('--fh', this.fh + 'px'); this.stage.style.setProperty('--fw', this.fw + 'px');
  }
  upload(src, mip) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mip ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  // Edge print: the maker's name, frame numbers and a bar code, exposed into the margin of the film.
  print() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '600 23px ui-monospace,Menlo,monospace'; x.textBaseline = 'middle';
    x.fillText('LAMPHOUSE 5219', 30, 17); x.fillText('24', 400, 17); x.fillText('▸ 24A', 640, 17); for (let i = 0; i < 26; i++) if (i * 7 % 5 > 1) x.fillRect(800 + i * 6, 5, i % 3 ? 3 : 5, 22);
    return this.upload(c, false);
  }
  // What is on frame j. Before the gate come loose film stills, then two text frames, then the chapters.
  picture(j) { const loose = ['nosferatu', 'joan', 'safety', 'orlok', 'cesare', 'metropolis', 'sherlock']; return j < 0 ? loose[(-j - 1) % loose.length] : j < INTRO ? 'haze' + j : reels[j - INTRO + 1]?.still || 'haze1'; }
  texture(name) {
    if (this.tex.has(name)) return this.tex.get(name);
    const slot = { t: this.ink, has: 0 }; this.tex.set(name, slot);
    if (name.startsWith('haze')) {
      const c = document.createElement('canvas'), n = +name[4]; c.width = 720; c.height = 420; const x = c.getContext('2d'); x.fillStyle = '#070d1c'; x.fillRect(0, 0, 720, 420);
      for (const [px, py, r, col] of n ? [[40, 400, 420, '#7f83c9cc'], [700, 20, 380, '#56639fb0'], [640, 420, 300, '#3d4f8a88']] : [[20, 330, 430, '#7d86cfcc'], [720, 120, 340, '#3b62a8bb'], [420, 440, 260, '#48598f77']]) { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); x.fillStyle = g; x.fillRect(0, 0, 720, 420); }
      slot.t = this.upload(c, true); slot.has = 1;
    } else { const i = new Image(); i.src = `/stills/${name}${this.fw * Math.min(devicePixelRatio || 1, 1.75) <= 760 ? '-720' : ''}.webp`; i.decode().then(() => { if (!this.dead) { slot.t = this.upload(i, true); slot.has = 1; this.dirty = 1; this.kick(); } }, () => {}); }
    return slot;
  }
  read() { return (this.frozen ?? scrollY) / this.vh; }
  freeze(y) { this.frozen = y; if (y != null) { this.stop(); this.enter = 1; this.t = this.goal = y / this.vh; this.draw(); } else this.kick(); }
  scrollFor(g) { return g < 0 ? 0 : Math.round((FLY + g * SEG) * this.vh); }
  gate() { return clamp(Math.round((this.read() - FLY) / SEG), -1, GATES - 1); }
  // Which chapter is sitting in the gate at this scroll offset, if any.
  frameAt(y) { const k = (y / this.vh - FLY) / SEG, g = Math.round(k); return g >= INTRO && g < GATES && Math.abs(k - g) < .27 ? g - INTRO + 1 : 0; }
  rect() { return { x: (this.vw - this.fw) / 2, y: (this.vh - this.fh) / 2, w: this.fw, h: this.fh }; }

  // Autoplay. It moves the real scroll position, so letting go of it anywhere leaves the page in a normal state.
  play(from) { this.auto = { g: from ?? this.gate(), wait: from == null && this.gate() < 0 ? 2500 : 0, due: 0 }; this.label(); this.kick(); }
  stop() { if (this.auto) { this.hold(); this.auto = null; this.label(); } this.enter = Math.max(this.enter, .0001); }
  glide(g, ms) { this.move = { a: scrollY, b: this.scrollFor(g), t: 0, ms }; this.last = performance.now(); this.kick(); }
  act(k, to) {
    const g = this.gate();
    if (k === 'skip') { this.enter = 1; this.auto = { g: INTRO, wait: 4200, due: 0 }; this.glide(INTRO, g < 0 ? 1500 : 900); }
    else if (k === 'next') { this.stop(); this.go(g + 1); } else if (k === 'prev') { this.stop(); this.go(g - 1); } else if (k === 'to') { this.stop(); this.go(to); }
    else if (k === 'toggle') { if (this.auto) { this.stop(); this.move = null; } else this.play(g >= GATES - 1 ? INTRO - 1 : g); }
    this.label();
  }
  go(g) { g = clamp(g, -1, GATES - 1); this.glide(g, this.gate() < 0 || g < 0 ? 1900 : Math.min(1500, 750 + 120 * Math.abs(g - this.gate()))); }
  label() { const b = this.root.querySelector('[data-act=toggle]'); if (b) { b.setAttribute('aria-label', this.auto ? 'Pause' : 'Play'); b.classList.toggle('on', !!this.auto); } }
  runAuto(ms) {
    const m = this.move;
    if (m) { m.t += ms / m.ms; const t = clamp(m.t), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; scrollTo(0, lerp(m.a, m.b, e)); if (t >= 1) this.move = null; return; }
    const a = this.auto; if (!a) return;
    const now = performance.now(); if (!a.due) a.due = now + a.wait;
    const bar = this.root.querySelector('.bar i'); if (bar) bar.style.transform = `scaleX(${a.g >= INTRO ? clamp(1 - (a.due - now) / 4200) : 0})`;
    if (now < a.due) return; if (a.g >= GATES - 1) return this.stop();
    a.g++; this.glide(a.g, a.g ? 950 : 2500); a.wait = a.g >= INTRO ? 4200 : a.g ? 1900 : 1700; a.due = 0;
  }
  // Stops the clock on a waiting frame, keeping what is left of the wait.
  hold() { const a = this.auto; if (a?.due) { a.wait = Math.max(0, a.due - performance.now()); a.due = 0; } }
  kick() { if (!this.raf && !this.dead) { clearTimeout(this.idle); this.last = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)); } }
  tick(now) {
    this.raf = 0; const ms = clamp(now - this.last, 1, 50), dt = ms / 1000; this.last = now;
    if (this.frozen == null) this.runAuto(ms); this.goal = this.read();
    if (this.enter < 1) this.enter = this.goal > .25 ? 1 : clamp(this.enter + ms / 1900); // scrolling on ends the entrance
    this.t += (this.goal - this.t) * (1 - Math.exp(-dt * (this.move ? 30 : 11))); this.mx += (this.tx - this.mx) * (1 - Math.exp(-dt * 4));
    const live = this.t < FLY * .9 && this.frozen == null, moving = Math.abs(this.goal - this.t) > .0004 || Math.abs(this.tx - this.mx) > .003 || this.move || this.enter < 1;
    if (!moving) this.t = this.goal;
    // While a frame rests in the gate the picture is left alone.
    const sig = `${this.t.toFixed(5)},${this.mx.toFixed(3)}`; if (live || this.enter < 1 || this.dirty || sig !== this.sig) { this.sig = sig; this.dirty = 0; this.draw(); }
    if (document.hidden) return;
    if (moving) this.raf = requestAnimationFrame(t => this.tick(t));
    else { // Nothing is travelling: the sky drifts a few pixels a second, so a few pictures a second show all of it.
      const a = this.frozen == null ? this.auto : null, left = a ? Math.max(0, a.due - performance.now()) : Infinity; // a chapter's progress bar steps at the same pace
      const wait = Math.min(live || a?.g >= INTRO ? AMBIENT : Infinity, left);
      if (wait < Infinity) this.idle = setTimeout(() => this.kick(), wait);
    }
  }
  draw() {
    const { gl, vw, vh } = this, t = this.t; if (t > trackHeight) return;
    const p = this.p = clamp(t / FLY), q = clamp((t - FLY) / SEG, 0, GATES - 1), qi = Math.floor(q), f = smooth((q - qi - .22) / .56), at = this.at = p < 1 ? 0 : qi + f, pull = p < 1 ? 0 : Math.sin(Math.PI * f);
    const now = (performance.now() - this.born) / 1000, loose = 1 - step(.3, .95, p), sway = Math.sin(now * .5) * loose;
    const ent = 1 - (1 - this.enter) ** 3, fade = step(0, .3, this.enter), K = key(p, 3), grow = this.tall ? lerp(1.62, 1, step(0, .85, p)) : 1, W = K / 1.1 * this.W * grow, U = W / K, L = lerp(key(p, 4), this.len, step(.6, 1, p));
    const ax = vw / 2 + (key(p, 1) - .5) * 1.6 * U, ay = vh / 2 + (key(p, 2) - .5) * U + sway * .006 * vh, M = key(p, 5), A = key(p, 6), m = key(p, 7) + sway * .1 + this.mx * .12 * loose;
    const sx = vw / 2 + .075 * 1.6 * U * lerp(1, .9, p), sy = vh / 2 + .165 * U, aim = at + (1 - ent) * 6, head = this.enter < 1 ? (1.45 - aim) * L : 99; // on load the film is threaded across the sky
    const ang = d => (M - A * Math.cos(1.3 * (d - m)) + pull * (3.2 + 8 * Math.sin(2.1 * d + .5)) + this.mx * .5 * (1 - loose)) * RAD;
    const wide = d => 1 - loose * .2 * step(-2.7, -5.4, d);
    // Walk the centre line out from the anchor in both directions.
    const far = d => d / L + aim, reach = Math.min(8, (vw * 1.35 + W) / W), fwd = Math.max(1.6, vh / W * .8 + .8), j0 = Math.floor(far(-(p < .8 ? reach : fwd))), j1 = Math.min(j0 + 19, Math.ceil(far(p > .35 && p < .8 ? fwd + 1.4 : fwd))), ds = L / SUB;
    const line = (ax, ay, ang, n0 = Math.floor((j0 - .5 - aim) * SUB), n1 = Math.ceil((j1 + .5 - aim) * SUB)) => { const pts = [], from = Math.min(0, n0) - 1, to = Math.max(0, n1) + 1; let x = ax, y = ay; pts[-from] = [x, y]; for (let i = 0; i < to; i++) { const a = ang((i + .5) * ds); x += Math.cos(a) * ds * W; y -= Math.sin(a) * ds * W; pts[i + 1 - from] = [x, y]; } x = ax; y = ay; for (let i = 0; i > from; i--) { const a = ang((i - .5) * ds); x -= Math.cos(a) * ds * W; y += Math.sin(a) * ds * W; pts[i - 1 - from] = [x, y]; }
      return d => { const g = clamp(d / ds - from, 0, to - from - 1e-4), k = Math.floor(g), e = g - k; return [lerp(pts[k][0], pts[k + 1][0], e), lerp(pts[k][1], pts[k + 1][1], e)]; }; };
    const main = line(ax, ay, ang), pt = (d, u, c = main, g = ang, s = 1) => { const [x, y] = c(d), a = g(d), o = (u - .5) * W * wide(d) * s; return [x - Math.sin(a) * o, y - Math.cos(a) * o]; };
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const common = ({ pr, u }) => { gl.useProgram(pr); gl.uniform2f(u.res, vw, vh); gl.uniform2f(u.sun, sx, sy); gl.uniform1f(u.p, p); gl.uniform1f(u.time, now % 600); gl.uniform1f(u.fade, fade); return u; };
    // gl_FragCoord is in device pixels, so the full-screen passes get device-pixel sizes.
    const k = this.canvas.width / vw, full = s => { const u = common(s); gl.uniform2f(u.res, vw * k, vh * k); gl.uniform2f(u.sun, sx * k, sy * k); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    gl.blendFunc(gl.ONE, gl.ZERO); full(this.sky); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = common(this.strip); gl.bindVertexArray(this.vao); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.ink); gl.uniform1i(u.ink, 1); gl.uniform1i(u.tex, 0); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(u.len, L); gl.uniform1f(u.at, at);
    const lay = (a, b, soft, P, hd, c0) => {
      let i = 0; const B = this.buf; for (let j = a; j <= b; j++) for (let s = 0; s <= SUB; s++) { const v = s / SUB, d = (j - .5 + v - c0) * L; for (const e of [0, 1]) { const [x, y] = P(d, e); B[i++] = x; B[i++] = y; B[i++] = e; B[i++] = v; B[i++] = d; } }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, B, 0, i); gl.uniform1f(u.soft, soft); gl.uniform1f(u.head, hd); const n = (SUB + 1) * 2;
      for (let j = a; j <= b; j++) { const c = this.texture(soft ? ['orlok', 'cesare', 'safety'][Math.abs(j) % 3] : this.picture(j)); gl.bindTexture(gl.TEXTURE_2D, c.t); gl.uniform1f(u.has, c.has); gl.uniform1f(u.gate, !soft && j >= 0 ? 1 : 0); gl.uniform1f(u.cell, j); gl.drawArrays(gl.TRIANGLE_STRIP, (j - a) * n, n); }
    };
    // The second reel, far behind and out of focus: up over a hump on the left, then away to the right.
    if (p < .84) { const bx = vw / 2 - .34 * 1.6 * U - p * .25 * U, by = vh / 2 + .19 * U + p * .52 * U + sway * .012 * vh, ba = d => d < 0 ? (88 * Math.min(1, -d / 1.15)) * RAD : (d < 1.5 ? -62 * step(0, 1.5, d) : lerp(-62, 8, step(1.5, 3.4, d))) * RAD, bl = line(bx, by, ba, -2 * SUB, 5 * SUB); lay(-1, 3, .034, (d, e) => pt(d, e, bl, ba, 1.12), 99, 0); }
    lay(j0, j1, 0, (d, e) => pt(d, e), head, aim);
    if (p < .84) { gl.blendFunc(gl.ONE, gl.ONE); full(this.flare); }

    // Page state that follows the film.
    const ti = step(.2, .75, this.enter), h = clamp(1 - (p - .1) / .34) * ti; this.hero.style.opacity = h; this.hero.style.transform = `translateY(${(-p * vh * .1 + (1 - ti) * 26).toFixed(1)}px) scale(${1 + p * .12})`; this.hero.style.visibility = h ? 'visible' : 'hidden';
    const g = p < .3 ? -1 : Math.round(at), phase = g < 0 ? 'hero' : g < INTRO ? 'intro' : 'reels', ready = this.enter > .7 && (g >= 0 ? p > .8 : p < .12);
    if (phase + ready !== this.phase) { this.phase = phase + ready; for (const el of this.hud) { const on = el.dataset.hud === phase && ready; el.classList.toggle('on', on); el.inert = !on; } }
    if (g !== this.shown) { this.shown = g; const r = reels[g - INTRO + 1]; if (g >= INTRO) { const L = this.root.querySelector('.now'); L.href = `/${r.slug}/`; L.querySelector('b').textContent = r.title; this.root.querySelector('.count').textContent = `${r.n} / ${reels.length - 1}`; } this.root.querySelectorAll('.dots [data-to]').forEach(b => +b.dataset.to === g ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
    for (const el of this.frames) {
      const id = +el.dataset.g, near = Math.abs(id - at), show = clamp((p - .66) / .2) * clamp((1 - near) * 2.2);
      if (show <= 0) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue; }
      el.style.visibility = 'visible'; el.style.opacity = show; el.style.pointerEvents = near < .3 && p === 1 ? 'auto' : 'none';
      const c = (id - at) * L, y = L / 2 - G; el.style.transform = quad(this.fw, this.fh, pt(c - y, E), pt(c - y, 1 - E), pt(c + y, 1 - E), pt(c + y, E));
    }
  }
  destroy() { if (this.dead) return; this.dead = 1; cancelAnimationFrame(this.raf); clearTimeout(this.idle); this.ac.abort(); this.ro.disconnect(); this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
// matrix3d that maps a w×h box onto four screen points.
function quad(w, h, p0, p1, p2, p3) {
  const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], sx = p0[0] - p1[0] + p2[0] - p3[0], dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], sy = p0[1] - p1[1] + p2[1] - p3[1];
  const d = dx1 * dy2 - dx2 * dy1 || 1, g = (sx * dy2 - dx2 * sy) / d, i = (dx1 * sy - sx * dy1) / d;
  const a = p1[0] - p0[0] + g * p1[0], b = p3[0] - p0[0] + i * p3[0], c = p1[1] - p0[1] + g * p1[1], e = p3[1] - p0[1] + i * p3[1];
  return `matrix3d(${[a / w, c / w, 0, g / w, b / h, e / h, 0, i / h, 0, 0, 1, 0, p0[0], p0[1], 0, 1].map(v => v.toFixed(8)).join()})`;
}

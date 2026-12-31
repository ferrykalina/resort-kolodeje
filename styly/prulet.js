// Průlet resortem: každá fotka je rozložená do prostoru (stěny, podlaha, strop) a kamera jí letí k dalšímu průchodu.
{
const sec = document.querySelector('.fly'), cv = sec.querySelector('canvas'), arts = [...sec.querySelectorAll('article')], dots = [...sec.querySelectorAll('.stops a')];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const line = pts => x => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++; const [a, b] = [pts[i - 1], pts[i]]; return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1))); };
const plane = (h, d) => d > 1e-4 ? h / d : 99;

/* ---------- scény: u,v = místo na fotce (0–1), depth = jak je daleko, hole = průchod do další scény ---------- */
const roof = line([[0, .54], [.165, .5], [.29, .44], [.345, .4], [.35, .17], [.42, .125], [.49, .12], [.492, .045], [.915, .055], [.935, .45], [.94, .2], [1, .06]]);
const boatTop = line([[.08, .62], [.12, .56], [.2, .52], [.215, .33], [.3, .34], [.41, .43], [.5, .45], [.565, .56]]);
const gable = line([[0, .3], [.17, .57], [.2, .5], [.35, .115], [.66, .25], [1, .44]]);
const SC = [
  { img: 'hero-hotel-vizualizace', s: .62, focus: [.565, .5], hole: [[.508, .623], [.618, .623], [.622, .785], [.507, .785]], door: .5645, blur: 1,
    depth(u, v) {
      if (v < roof(u)) return 34;
      const slope = v < .56 ? (u > .93 ? 12 : 10) : v < .83 ? mix(10, 6, (v - .56) / .27) : mix(6, 4, (v - .83) / .17);
      const w = clamp(u < .5645 ? (.507 - u) / .065 : (u - .62) / .12), top = u < .5645 ? mix(.61, .78, w) : mix(.61, .78, w);
      if (v < top || w >= 1) return slope;
      return Math.max(slope, v < .785 ? mix(9.5, 6.1, w) : Math.min(mix(9.5, 6.1, w), mix(9.5, 6.1, (v - .785) / .05)));
    } },
  { img: 'bowling-vizualizace', s: .95, focus: [.48, .5], hole: [[.402, .285], [.532, .285], [.528, .405], [.406, .405]],
    depth(u, v) {
      const rx = (u - .465) * 1.333, ry = .3 - v, fl = plane(1, -ry);
      return u > .27 && u < .685 && v > .215 ? Math.min(fl, plane(1.275, rx), plane(1.13, -rx), plane(.37, ry), 10) : Math.min(fl, plane(1.275, rx), plane(1.09, ry), 4.35);
    } },
  { img: 'bazen-vizualizace', s: .95, focus: [.56, .5], water: 1, hole: [[.769, .26], [.87, .245], [.867, .39], [.769, .39]],
    depth: (u, v) => Math.min(plane(.533, v - .39), plane(.466, .39 - v), 1 / (.225 + (u > .365 ? (u - .365) * .441 : (.365 - u) * .2466))) },
  { img: 'hero-reka', s: .8, focus: [.42, .5], water: 1, soft: 1, hole: [[.4, .06], [.6, .06], [.6, .24], [.4, .24]], blur: 5,
    depth(u, v) {
      const w = Math.min(plane(1, v - .2), 7), base = .72 - (u - .1) * .31;
      return u > .08 && u < .565 && v > boatTop(u) && v < base ? Math.min(w, plane(1, base - .2)) : w;
    } },
  { img: 'chata-modra', s: 1, focus: [.45, .5], hole: [[.443, .357], [.478, .342], [.478, .437], [.443, .45]], blur: 1,
    depth(u, v) {
      const g = plane(.39, v - .75);
      if (v < gable(u)) return u > .45 ? 7 : 16;
      return u < .2 ? Math.min(g, 7) : Math.min(g, 1 / (u < .665 ? .27 + (u - .2) * .409 : .46 - (u - .665) * .3));
    } },
  { img: 'chatky-loznice', s: .8, focus: [.52, .5], hole: [[.548, .02], [.605, .02], [.482, .325], [.434, .325]],
    depth: (u, v) => Math.min(v < .45 ? mix(2.7, 5, v / .45) : 5, plane(1.6, v - .4)) },
  { img: 'sal-vizualizace', s: .95, focus: [.42, .5], hole: [[.04, .205], [.342, .2], [.342, .372], [.04, .372]],
    depth: (u, v) => u < .345 && v < .375 && v > .19 ? 5.6 : Math.min(plane(.29, v - .37), plane(.71, .37 - v), 1 / (.24 + Math.max(0, u - .4) * .35)) },
];

const still = matchMedia('(prefers-reduced-motion:reduce)').matches, gl = !still && cv.getContext('webgl2', { antialias: true, alpha: false });
if (!gl) sec.classList.add('flat'); else {
const VS = `#version 300 es
layout(location=0) in vec3 p; uniform vec3 cam,fit; uniform vec2 hf,sh; uniform vec4 dr; out vec3 r;
void main(){ r=p; vec3 q=p; if(dr.w!=0.){float d=q.x-dr.x; q.x=dr.x+d*cos(dr.y); q.z=q.z-abs(d)*sin(abs(dr.y));}
 float w=cam.z-q.z; vec2 n=(q.xy-cam.xy-sh*w)/hf; gl_Position=vec4(n*fit.x+fit.yz*w,w*1.001-.04,w); }`;
const FS = `#version 300 es
precision highp float; in vec3 r; out vec4 o; uniform sampler2D tx; uniform vec2 sz; uniform vec2 h[4]; uniform vec2 hc; uniform vec4 fx; uniform float blr,wat,tm,lit; uniform vec4 dr;
float edge(vec2 a,vec2 b,vec2 p){vec2 d=normalize(b-a);return d.x*(p.y-a.y)-d.y*(p.x-a.x);}
void main(){ vec2 u=vec2(.5+r.x/-r.z/sz.x,.5-r.y/-r.z/sz.y); float asp=sz.x/sz.y; vec2 k=vec2(asp,1.);
 float a=1.;
 if(dr.w==0.&&fx.x>0.){vec2 q=u*k; float d=min(min(edge(h[0]*k,h[1]*k,q),edge(h[1]*k,h[2]*k,q)),min(edge(h[2]*k,h[3]*k,q),edge(h[3]*k,h[0]*k,q))); a=1.-fx.x*smoothstep(-fx.y,fx.y*.4,d);}
 a*=1.-fx.z; if(a<.004)discard;
 vec3 c=texture(tx,u).rgb;
 if(wat>0.){float m=smoothstep(.02,.22,c.b-c.r)*smoothstep(wat,wat+.12,u.y); vec2 z=r.xz*vec2(9.,5.); u+=m*.0035*vec2(sin(z.y*3.+tm*1.7)+sin(z.x*2.+tm),cos(z.y*4.+tm*1.3+z.x)); c=texture(tx,u).rgb; c+=m*.05*max(0.,sin(z.y*5.+tm*2.+sin(z.x*4.)));}
 if(blr>.001){vec3 t=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);for(int i=0;i<12;i++)t+=texture(tx,u+(hc-u)*blr*(float(i)+j)/12.).rgb;c=t/12.;}
 o=vec4(c*lit,a); }`;
const P = gl.createProgram();
for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(P, x); }
gl.linkProgram(P); gl.useProgram(P);
const U = {}; for (const n of ['cam', 'fit', 'hf', 'sh', 'dr', 'sz', 'h', 'hc', 'fx', 'blr', 'wat', 'tm', 'lit']) U[n] = gl.getUniformLocation(P, n);
gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(.016, .07, .09, 1);

const mesh = (pos, idx) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); return { v, n: idx.length }; };
function build(c, im) {
  const A = im.naturalWidth / im.naturalHeight, X = 256, Y = 180; c.w = A * c.s; c.t = Array.from({ length: (X + 1) * (Y + 1) }, (_, i) => 1 / c.depth((i % (X + 1)) / X, Math.floor(i / (X + 1)) / Y));
  for (let k = c.blur || 0; k--;) { const o = c.t.slice(); for (let y = 1; y < Y; y++) for (let x = 1; x < X; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += o[(y + j) * (X + 1) + x + i]; c.t[y * (X + 1) + x] = s / 9; } }
  const at = (u, v, t) => [(u - .5) * c.w * t, (.5 - v) * c.s * t, -t], pos = [], idx = [];
  c.t.forEach((q, i) => pos.push(...at((i % (X + 1)) / X, Math.floor(i / (X + 1)) / Y, 1 / q)));
  for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const a = y * (X + 1) + x, b = a + X + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  c.m = mesh(pos, idx);
  c.hc = [0, 1].map(i => c.hole.reduce((s, h) => s + h[i], 0) / 4); const T = c.depth(...c.hc); c.P = at(...c.hc, T);
  c.hr = [(Math.max(...c.hole.map(h => h[0])) - Math.min(...c.hole.map(h => h[0]))) / 2 * c.w, (Math.max(...c.hole.map(h => h[1])) - Math.min(...c.hole.map(h => h[1]))) / 2 * c.s];
  if (c.door) { const [a, b, d, e] = c.hole, z = T * .998; c.doors = [[a, [c.door, a[1]], [c.door, d[1]], e, a[0]], [[c.door, b[1]], b, d, [c.door, d[1]], b[0]]].map(q => ({ m: mesh(q.slice(0, 4).flatMap(p => at(...p, z)), [0, 3, 1, 1, 3, 2]), x: at(q[4], .5, z)[0] })); }
  c.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}
const load = i => { const c = SC[i]; if (!c || c.im) return; c.im = new Image(); c.im.src = `img/${c.img}.webp`; c.im.decode().then(() => { build(c, c.im); if (!i) sec.classList.add('on'); load(i + 1); }, () => { if (!i) sec.classList.add('flat'); }); };
load(0);

let W = 0, H = 0, cur = 0, vel = 0, last = 0, mx = 0, my = 0, sx = 0, sy = 0, seen = false, run = false;
const N = SC.length, size = () => { const d = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.6); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); };
const goal = () => clamp(-sec.getBoundingClientRect().top / (sec.offsetHeight - innerHeight)) * (N + .35);
new ResizeObserver(size).observe(cv);
new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !run) { run = true; requestAnimationFrame(tick); } }).observe(sec);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } });

/* poloha kamery ve scéně: q 0 = stojíme na místě, odkud se fotilo, 1 = jsme v průchodu */
function view(c, q) {
  const va = W / H, hh = Math.min(c.s / 2, c.w / 2 / va) * .95, hw = hh * va;
  const Zm = Math.max(1.12 * Math.max(hw / c.hr[0], hh / c.hr[1]) * .62, 3), Z = Math.pow(Math.min(Zm, 26), q), k = 1 - 1 / Z, e = sm(0, .75, q);
  const f0 = [clamp((c.focus[0] - .5) * c.w, hw - c.w / 2, c.w / 2 - hw), clamp((.5 - c.focus[1]) * c.s, hh - c.s / 2, c.s / 2 - hh)], ray = [c.P[0] / -c.P[2], c.P[1] / -c.P[2]];
  const near = -c.P[2] * .012 / Z;
  // výřez nikdy nevyjede za okraj fotky
  const keep = (x, r, full, half) => clamp(x, (-full / 2 - r * k) * Z + half, (full / 2 - r * k) * Z - half);
  return { hf: [hw, hh], sh: [keep(mix(f0[0], ray[0], e), ray[0], c.w, hw), keep(mix(f0[1], ray[1], e), ray[1], c.s, hh)], cam: [c.P[0] * k + sx * near * 2, c.P[1] * k - sy * near, c.P[2] * k], Z, ray };
}
function draw(c, V, fit, o) {
  gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.uniform3fv(U.cam, V.cam); gl.uniform3fv(U.fit, fit); gl.uniform2fv(U.hf, V.hf); gl.uniform2fv(U.sh, V.sh); gl.uniform2f(U.sz, c.w, c.s); gl.uniform2fv(U.h, c.hole.flat()); gl.uniform2fv(U.hc, c.hc);
  gl.uniform1f(U.wat, c.water ? (c.s === .8 ? .26 : .5) : 0); gl.uniform1f(U.blr, o.blur || 0); gl.uniform4f(U.fx, o.open || 0, c.soft ? .12 : .006, o.fade || 0, 0); gl.uniform4f(U.dr, 0, 0, 0, 0); gl.uniform1f(U.lit, o.lit ?? 1);
  gl.bindVertexArray(c.m.v); gl.drawElements(gl.TRIANGLES, c.m.n, gl.UNSIGNED_SHORT, 0);
  if (c.doors) c.doors.forEach((d, i) => { const a = o.door * 1.75; gl.uniform4f(U.dr, d.x, i ? a : -a, 0, 1); gl.uniform1f(U.lit, mix(1, .45, sm(0, 1.2, a))); gl.bindVertexArray(d.m.v); gl.drawElements(gl.TRIANGLES, d.m.n, gl.UNSIGNED_SHORT, 0); });
}
function tick(now) {
  if (!seen) { run = false; return; }
  requestAnimationFrame(tick);
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  const g = goal(), old = cur; cur = Math.abs(g - cur) > 3 ? g : cur + (g - cur) * (1 - Math.exp(-dt * 6)); vel = mix(vel, Math.abs(cur - old) / dt, .15);
  sx += (mx - sx) * .05; sy += (my - sy) * .05;
  const i = Math.min(N - 1, Math.floor(cur)), p = clamp(cur - i), A = SC[i], B = SC[i + 1]; load(i);
  arts.forEach((a, n) => { const d = cur - n, o = n === N ? sm(-.12, .2, d) : n ? sm(-.1, .1, d) * (1 - sm(.42, .62, d)) : 1 - sm(.18, .42, d); a.style.opacity = o; a.style.visibility = o < .02 ? 'hidden' : 'visible'; a.style.transform = `translateY(${(n === N ? Math.min(d, 0) : d) * -9}vh)`; });
  const act = Math.min(N, Math.floor(cur + .1)); dots.forEach((d, n) => n === act ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'));
  sec.classList.toggle('fin', act === N);
  if (!A.m || !W) return;
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.tm, now / 1000);
  const q = .38 * p + .62 * p * p * p, V = view(A, q), open = A.door ? 1 : sm(.3, .62, p), fade = sm(.78, .97, p), full = sm(.6, .86, p), door = sm(.3, .74, p);
  if (B?.m && (A.door ? door : open) > 0) {
    // další scéna je vidět průchodem a roste spolu s ním
    const pc = [(V.ray[0] - V.sh[0]) / V.hf[0], (V.ray[1] - V.sh[1]) / V.hf[1]], m = Math.max(A.hr[0] / V.hf[0], A.hr[1] / V.hf[1]) * V.Z, k = clamp(Math.max(m * 1.25, A.soft ? 1 : .34, mix(.34, 1, full)), 0, 1), w = 1 - sm(.7, 1, k);
    draw(B, view(B, 0), [k, pc[0] * w, pc[1] * w], { door: 0, open: 0, lit: mix(.75, 1, sm(.4, .9, p)) }); gl.clear(gl.DEPTH_BUFFER_BIT);
  }
  cv.dataset.at = cur.toFixed(2);
  draw(A, V, [1, 0, 0], { open, door, fade, blur: clamp(vel * .035, 0, .09) * sm(.1, .5, q) + .05 * sm(.55, 1, q) });
}
const jump = n => scrollTo({ top: sec.offsetTop + (n + (n ? .1 : 0)) / (N + .35) * (sec.offsetHeight - innerHeight), behavior: 'smooth' });
dots.forEach((d, n) => d.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); jump(n); }));
}
const past = () => document.documentElement.classList.toggle('past', sec.getBoundingClientRect().bottom < 90);
addEventListener('scroll', past, { passive: true }); addEventListener('hashchange', () => setTimeout(past)); past();
}

/* Golden Hammer: scroll-driven build of a London villa.
   House.create(canvas) returns { set(p), resize(), render() } where p runs 0..9, one unit per build stage. */
(function () {
'use strict';
const T = window.THREE;
if (!T) return;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const lin = (p, a, b) => clamp((p - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + rnd() * (b - a);

/* ---------- drawn textures ---------- */
function canvasTex(w, h, draw, rx, ry, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  if (rx) t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  return t;
}
/* a texture with the company logo on it: drawn once straight away, then again when the logo has loaded */
const LOGO = new Image(); if (window.GH_LOGO) LOGO.src = window.GH_LOGO;
const logoReady = Promise.all([LOGO.src ? LOGO.decode().catch(() => {}) : 0, document.fonts.ready]);
function logoTex(w, h, draw) {
  const paint = g => { g.clearRect(0, 0, w, h); draw(g, w, h, (x, y, s) => { const k = s * LOGO.naturalHeight / LOGO.naturalWidth; if (k) g.drawImage(LOGO, x - s / 2, y - k / 2, s, k); }); };
  const t = canvasTex(w, h, paint); logoReady.then(() => { paint(t.image.getContext('2d')); t.needsUpdate = true; }); return t;
}
const shade = (hex, k) => { const c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
function speckle(g, w, h, n, cols, a, b) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[(rnd() * cols.length) | 0]; g.globalAlpha = rr(.08, .4);
    const r = rr(a, b); g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * rr(.5, 1), rnd() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
function brickTex(cols, mortar) {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = mortar; g.fillRect(0, 0, w, h);
    const rows = 24, bw = w / 8, bh = h / rows;
    for (let r = 0; r < rows; r++) for (let i = -1; i < 9; i++) {
      seed = 1000 + r * 97 + ((i + 8) % 8) * 31;
      const x = i * bw + (r % 2) * bw / 2, y = r * bh;
      g.fillStyle = shade(cols[(rnd() * cols.length) | 0], rr(.8, 1.12));
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 3, y + bh - 8, bw - 6, 4);
      g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(x + 3, y + 3, bw - 6, 4);
    }
    speckle(g, w, h, 2500, ['#000', '#fff', '#5b3a20'], 1, 4);
  }, 1 / 1.8, 1 / 1.8);
}
const TX = {};
function makeTextures() {
  TX.stock = brickTex(['#b9925a', '#c4a068', '#a57f4d', '#bd9a66', '#94714a'], '#b9ae9b');
  TX.red = brickTex(['#9c4a33', '#a9553b', '#8c3f2c', '#b0604a'], '#b5a493');
  TX.slate = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#2b323c'; g.fillRect(0, 0, w, h);
    const R = 16, C = 12, bw = w / C, bh = h / R;
    for (let r = 0; r < R; r++) for (let i = -1; i < C + 1; i++) {
      seed = 500 + r * 53 + ((i + C) % C) * 17;
      const x = i * bw + (r % 2) * bw / 2, y = r * bh;
      g.fillStyle = shade('#6d7887', rr(.72, 1.1)); g.fillRect(x + 1.5, y, bw - 3, bh - 4);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y + bh - 8, bw, 5);
    }
  }, 1 / 3, 1 / 3);
  TX.wood = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#e2b574'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(130,78,28,${rr(.05, .28)})`; g.lineWidth = rr(.5, 3); const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rr(-9, 9), w * .7, y + rr(-9, 9), w, y); g.stroke(); }
  });
  TX.soil = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#9a7552'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1300, ['#6f4f33', '#b58c63', '#7d5b3c'], 12, 70);
    speckle(g, w, h, 6000, ['#5a3f28', '#c9a57d', '#8a6646', '#e0c7a4'], 1, 6);
  }, 1 / 11, 1 / 11);
  TX.grass = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#6a7d45'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 300, ['#4c6e2c', '#6f9145'], 15, 50);
    for (let i = 0; i < 9000; i++) { g.strokeStyle = ['#566b36', '#83975a', '#667c42', '#9cab70'][i % 4]; g.globalAlpha = .5; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-3, 3), y - rr(3, 8)); g.stroke(); }
    g.globalAlpha = 1;
  }, 1 / 4, 1 / 4);
  TX.concrete = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b9b7b1'; g.fillRect(0, 0, w, h); speckle(g, w, h, 500, ['#9d9b95', '#cfcdc7'], 10, 45); speckle(g, w, h, 4000, ['#8a8882', '#dddbd5'], .6, 2); }, 1 / 5, 1 / 5);
  TX.road = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#55585d'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, ['#3d4045', '#787b80', '#666'], .6, 2.4); }, 1 / 5, 1 / 5);
  TX.pave = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#8f8a80'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 6; r++) for (let i = -1; i < 5; i++) { seed = 90 + r * 41 + ((i + 4) % 4) * 13; g.fillStyle = shade('#cfc7b8', rr(.86, 1.05)); g.fillRect(i * 256 + (r % 2) * 128 + 3, r * 170.7 + 3, 250, 164.7); }
    speckle(g, w, h, 3500, ['#8b8579', '#e8e1d4'], .8, 3);
  }, 1 / 4, 1 / 4);
  TX.check = canvasTex(512, 512, (g, w) => {
    const n = 4, s = w / n; g.fillStyle = '#ece7dc'; g.fillRect(0, 0, w, w); g.fillStyle = '#20242c';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.beginPath(); g.moveTo((i + .5) * s, j * s); g.lineTo((i + 1) * s, (j + .5) * s); g.lineTo((i + .5) * s, (j + 1) * s); g.lineTo(i * s, (j + .5) * s); g.fill(); }
  }, 1 / 1.6, 1 / 1.6);
  TX.felt = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#7fa3c9'; g.fillRect(0, 0, w, h); speckle(g, w, h, 300, ['#6b90b8', '#9bbada'], 10, 40);
    g.fillStyle = 'rgba(30,70,140,.55)'; g.font = '700 34px Poppins, Arial, sans-serif';
    for (let i = 0; i < 4; i++) g.fillText('BREATHER', 40 + (i % 2) * 230, 70 + i * 128);
    g.fillStyle = 'rgba(40,60,90,.35)'; g.fillRect(0, 250, w, 4); g.fillRect(0, 506, w, 4);
  }, 1 / 2.6, 1 / 2.6);
  const glass = lit => canvasTex(256, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (lit) { gr.addColorStop(0, '#ffcf80'); gr.addColorStop(.55, '#ffb658'); gr.addColorStop(1, '#a85f1f'); }
    else { gr.addColorStop(0, '#37495e'); gr.addColorStop(1, '#0f1722'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (lit) { const r = g.createRadialGradient(w / 2, h * .3, 4, w / 2, h * .3, 130); r.addColorStop(0, '#fff4d2'); r.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }
    for (const s of [0, 1]) for (let i = 0; i < 6; i++) { g.fillStyle = lit ? ['#e8a552', '#c98238'][i % 2] : ['#8d8f90', '#74777a'][i % 2]; const cw = 9; g.fillRect(s ? w - (i + 1) * cw : i * cw, 0, cw, h); }
  });
  TX.glass = glass(false); TX.lit = glass(true);
  TX.leaf = canvasTex(512, 512, (g, w) => {
    for (let i = 0; i < 330; i++) {
      const a = rnd() * 6.3, d = Math.sqrt(rnd()) * 222; g.fillStyle = ['#a3b872', '#84a052', '#b9c882', '#6d8a45', '#93aa62'][i % 5];
      g.save(); g.translate(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); g.rotate(rnd() * 6.3); g.beginPath(); g.ellipse(0, 0, rr(11, 20), rr(6, 10), 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,45,15,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke(); g.restore();
    }
  });
  TX.banner = logoTex(1024, 480, (g, w, h, logo) => {
    g.fillStyle = '#12113b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d2a02a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); logo(w / 2, h / 2, 860);
  });
}

/* ---------- materials that can be revealed by a moving line ---------- */
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}`;
const GRIME = `
vec3 grime(vec3 c,vec3 w){float u=w.x+w.z;float run=smoothstep(.5,.85,fbm(vec2(u*4.2,w.y*.22)));float blot=fbm(vec2(u,w.y)*.55);float fine=vn(vec2(u,w.y)*34.);
  c*=.9+.17*blot;c*=.965+.06*fine;c=mix(c,c*vec3(.80,.78,.73),run*.42);return mix(c*vec3(.72,.72,.66),c,smoothstep(.05,1.5+blot,w.y));}`;
function patch(m, U, o) {
  m.onBeforeCompile = s => {
    s.uniforms.uLo = U.lo; s.uniforms.uHi = U.hi; s.uniforms.uSt = U.st || { value: 99 };
    s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vWP=(modelMatrix*wq).xyz;`);
    let cut = `float ax=vWP.${o.axis || 'y'};`;
    if (o.jag === 'brick') cut += `float cj=(h21(vec2(floor((vWP.x*1.01+vWP.z*.99)/.9),3.))-.5)*1.1; if(ax>floor((uHi+cj)/.15)*.15||ax<uLo) discard;`;
    else if (o.jag === 'soft') cut += `float cj=(fbm(vWP.${o.axis === 'x' ? 'zy' : 'xz'}*.7)-.5)*2.4; if(ax>uHi+cj||ax<uLo+cj) discard;`;
    else cut += `if(ax>uHi||ax<uLo) discard;`;
    s.fragmentShader = 'varying vec3 vWP;uniform float uLo,uHi,uSt;float stK=0.;' + NOISE + GRIME + '\n' + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + cut);
    if (o.stucco) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float edge=uSt+(fbm(vec2(vWP.x+vWP.z,vWP.y)*1.1)-.5)*1.5;
        float k=smoothstep(edge-.02,edge+.05,vWP.y);
        vec3 sc=vec3(.74,.70,.615)*(.94+.1*fbm(vec2(vWP.x+vWP.z,vWP.y)*.8));
        float wet=1.-smoothstep(edge,edge+1.3,vWP.y); sc*=1.-.2*wet;
        if(vWP.y<4.6) sc*=1.-.34*smoothstep(.455,.475,abs(fract(vWP.y/.46)-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb*(.82+.36*fbm(vec2(vWP.x+vWP.z,vWP.y)*.6)),grime(sc,vWP),k); stK=k; }`)
      .replace('#include <normal_fragment_maps>', 'vec3 flatN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,flatN,stK));');
    if (o.grime) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb=grime(diffuseColor.rgb,vWP);`);
    if (o.ground) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb*=.78+.42*fbm(vWP.xz*.16);`);
    if (o.ao) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb*=mix(.72,1.,smoothstep(0.,1.3,vWP.y));`);
  };
  m.customProgramCacheKey = () => JSON.stringify(o) + m.type;
  return m;
}

/* ---------- geometry helpers ---------- */
function box(w, h, d) {
  const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) u.setXY(f * 4 + i, u.getX(f * 4 + i) * s[f][0], u.getY(f * 4 + i) * s[f][1]);
  return g;
}
function quad(a, b, c, d) { // bottom-left, bottom-right, top-right, top-left
  const g = new T.BufferGeometry(), w0 = a.distanceTo(b), w1 = d.distanceTo(c), h = a.clone().add(b).distanceTo(c.clone().add(d)) / 2, o = (w0 - w1) / 2;
  g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, a, c, d].flatMap(v => [v.x, v.y, v.z]), 3));
  g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, w0, 0, w0 - o, h, 0, 0, w0 - o, h, o, h], 2));
  g.computeVertexNormals(); return g;
}
function merge(list) {
  const n = list.reduce((s, g) => s + g.attributes.position.count, 0), out = new T.BufferGeometry();
  for (const [k, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const arr = new Float32Array(n * size); let o = 0;
    for (const g of list) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new T.BufferAttribute(arr, size));
  }
  return out;
}
const flat = g => (g.index ? g.toNonIndexed() : g);

/* Instanced parts that arrive one after another */
class Parts {
  constructor(scene, geo, mat, items, o = {}) {
    this.items = items; this.o = Object.assign({ mode: 'drop', w: .25 }, o); this.t = -1;
    this.m = new T.InstancedMesh(geo, mat, items.length);
    this.m.castShadow = o.shadow !== false; this.m.receiveShadow = true; this.m.frustumCulled = false;
    if (o.tint) { const c = new T.Color(); items.forEach((it, i) => this.m.setColorAt(i, c.setScalar(rr(1 - o.tint, 1 + o.tint * .4)))); }
    scene.add(this.m); this.M = new T.Matrix4(); this.P = V(); this.S = V(); this.set(0);
  }
  set(t, hide = 0) {
    const key = t + hide * 10; if (key === this.t) return; this.t = key;
    this.m.visible = t > 0 && hide < 1; if (!this.m.visible) return;
    const { mode, w } = this.o;
    this.items.forEach((it, i) => {
      const u = clamp((t - it.d * (1 - w)) / w), k = 1 - Math.pow(1 - u, 3), k2 = u > 0 ? (1 - hide) : 0;
      this.P.copy(it.p); this.S.copy(it.s);
      if (mode === 'drop') { this.P.y += (1 - k) * 2.6; this.S.multiplyScalar(u > 0 ? Math.min(1, k * 1.6) * k2 : 0); }
      else if (mode === 'slide') { this.P.addScaledVector(it.n, (1 - k) * 1.5); this.S.multiplyScalar(u > 0 ? Math.min(1, .5 + k) : 0); }
      else { if (it.v) this.P.lerpVectors(it.v, it.p, k); this.S.multiplyScalar(k * k2); }
      this.M.compose(this.P, it.q, this.S); this.m.setMatrixAt(i, this.M);
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
}
const Q0 = new T.Quaternion(), X = V(1, 0, 0), ONE = V(1, 1, 1);
const yaw = a => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
function beam(a, b, h, w, d) { const v = b.clone().sub(a), L = v.length(); return { p: a.clone().add(b).multiplyScalar(.5), q: new T.Quaternion().setFromUnitVectors(X, v.normalize()), s: V(L, h, w), d }; }

/* ====================================================================== */
function create(canvas, opts = {}) {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.debug });
  R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.autoClear = false;
  makeTextures(); seed = 11;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .5, 1500);
  scene.fog = new T.Fog('#cfe0ea', 45, 330);

  /* sky */
  const skyU = { uD: { value: 0 }, uL: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(900, 40, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float uD,uL;${NOISE}
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);
      vec3 day=mix(vec3(.74,.86,.95),vec3(.2,.46,.8),pow(smoothstep(0.,.55,y),.7));
      vec3 dusk=mix(vec3(.98,.76,.5),vec3(.2,.3,.56),pow(smoothstep(0.,.42,y),.62));
      vec3 c=mix(day,dusk,uD);
      vec2 q=n.xz/(y+.16)*1.25;float f=smoothstep(.47,.78,fbm(q+vec2(3.,1.)))*smoothstep(.015,.16,y);
      c=mix(c,mix(vec3(1.),vec3(1.,.72,.55),uD),f*.8);
      gl_FragColor=vec4(mix(c,pow(c,vec3(2.2))*1.45,uL),1.);}`
  }));
  const envS = new T.Scene(); envS.add(sky);
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(envS, 0, .1, 1500).texture; skyU.uL.value = 1; scene.add(sky);

  /* light */
  const sun = new T.DirectionalLight('#fff1d8', 3), hemi = new T.HemisphereLight('#cfe3ff', '#8a745a', .75);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1536 : 3072); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035;
  Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 24, bottom: -20, near: 1, far: 110 });
  sun.target.position.set(0, 4, 2); scene.add(sun, sun.target, hemi);

  /* reveal lines, one pair per group of parts */
  const U = {}; for (const k of ['wall', 'chim', 'trench', 'slab', 'rebar', 'form', 'scaf', 'felt', 'slate', 'trim', 'port', 'lawn', 'path', 'rail', 'fix']) U[k] = { lo: { value: -99 }, hi: { value: 99 } };
  U.wall.st = { value: 99 };
  const S = (o, u, p = {}) => patch(new T.MeshStandardMaterial(Object.assign({ roughness: .9, envMapIntensity: .45 }, o)), U[u], p);
  const stuccoC = '#e0d9ca';
  const M = {
    wall: S({ map: TX.stock, bumpMap: TX.stock, bumpScale: -.05 }, 'wall', { jag: 'brick', stucco: 1 }),
    chim: S({ map: TX.stock, bumpMap: TX.stock, bumpScale: -.05 }, 'chim', { jag: 'brick' }),
    chimTop: S({ color: stuccoC }, 'chim'),
    pot: S({ color: '#b9653f' }, 'chim'),
    trench: S({ map: TX.soil, color: '#6d5a4c' }, 'trench', { axis: 'x', jag: 'soft' }),
    slab: S({ map: TX.concrete, roughness: .75 }, 'slab', { axis: 'x', jag: 'soft' }),
    rebar: S({ color: '#8a5236', metalness: .4, roughness: .6 }, 'rebar', { axis: 'x' }),
    form: S({ map: TX.wood }, 'form', { axis: 'x' }),
    scaf: S({ color: '#b4bac2', metalness: .75, roughness: .38, envMapIntensity: .9 }, 'scaf'),
    board: S({ map: TX.wood, color: '#e6cfa6' }, 'scaf'),
    banner: S({ map: TX.banner, side: T.DoubleSide }, 'scaf'),
    felt: S({ map: TX.felt, roughness: .7 }, 'felt'),
    slate: S({ map: TX.slate, bumpMap: TX.slate, bumpScale: .06, roughness: .5, envMapIntensity: .8 }, 'slate'),
    lead: S({ color: '#87909b', roughness: .5, metalness: .25 }, 'slate'),
    dorm: S({ color: '#f4f0e7' }, 'slate'),
    trim: S({ color: stuccoC }, 'trim', { grime: 1 }),
    port: S({ color: stuccoC }, 'port', { ao: 1, grime: 1 }),
    step: S({ map: TX.concrete, color: '#f3ecdf' }, 'port'),
    door: S({ color: '#0d1f4a', roughness: .22, envMapIntensity: 1 }, 'port'),
    brass: S({ color: '#e0ab35', metalness: 1, roughness: .25, envMapIntensity: 1.3 }, 'port'),
    iron: S({ color: '#15181d', roughness: .4, metalness: .4, envMapIntensity: .8 }, 'rail'),
    railWall: S({ color: stuccoC }, 'rail', { ao: 1, grime: 1 }),
    lawn: S({ map: TX.grass }, 'lawn', { axis: 'z', jag: 'soft', ground: 1 }),
    path: S({ map: TX.check, roughness: .55 }, 'path', { axis: 'z' }),
    flag: S({ map: TX.pave, color: '#efe6d6' }, 'path', { axis: 'z' }),
    // surroundings, always there
    soil: S({ map: TX.soil, bumpMap: TX.soil, bumpScale: .3 }, 'fix', { ground: 1 }), grass: S({ map: TX.grass }, 'fix', { ground: 1 }),
    road: S({ map: TX.road }, 'fix', { ground: 1 }), pave: S({ map: TX.pave }, 'fix', { ground: 1 }), kerb: S({ map: TX.concrete }, 'fix'),
    nSt: S({ color: '#d6cebd' }, 'fix', { ao: 1, grime: 1 }), nBr: S({ map: TX.red, bumpMap: TX.red, bumpScale: -.05 }, 'fix', { ao: 1 }), nStock: S({ map: TX.stock, bumpMap: TX.stock, bumpScale: -.05 }, 'fix', { ao: 1 }), nRoof: S({ map: TX.slate, bumpMap: TX.slate, bumpScale: .06, roughness: .55 }, 'fix'),
    nFr: S({ color: '#fbfaf6' }, 'fix'), nPot: S({ color: '#b9653f' }, 'fix'), nIron: S({ color: '#15181d', roughness: .5 }, 'fix'), nDoor: S({ color: '#142b5c', roughness: .3 }, 'fix'),
    line: S({ color: '#d9ab2b' }, 'fix', { ground: 1 }), bark: S({ color: '#6d5f4e' }, 'fix'), red: S({ color: '#c01f1f', roughness: .32, envMapIntensity: .8 }, 'fix'), nBrick: S({ map: TX.red }, 'fix')
  };
  const glassMat = () => new T.MeshStandardMaterial({ map: TX.glass, emissiveMap: TX.lit, emissive: '#ffffff', emissiveIntensity: 0, roughness: .06, metalness: .35, envMapIntensity: 1.15 });
  M.glass = glassMat(); M.nGl = glassMat();
  M.lamp = new T.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf80', emissiveIntensity: 0, roughness: .3 });
  const noCast = new Set(['soil', 'grass', 'road', 'pave', 'trench', 'lawn', 'path', 'flag', 'nGl', 'lamp', 'line']);
  const reveal = { wall: 'wall', chim: 'chim', chimTop: 'chim', pot: 'chim', slab: 'slab', form: 'form', scaf: 'scaf', board: 'scaf', banner: 'scaf', felt: 'felt', slate: 'slate', lead: 'slate', dorm: 'slate', trim: 'trim', port: 'port', step: 'port', door: 'port', brass: 'port', iron: 'rail', railWall: 'rail', rebar: 'rebar' };

  /* collect geometry, one mesh per material */
  const B = {}, E = []; let G = new T.Matrix4();
  const tmp = new T.Matrix4();
  function add(key, geo, x = 0, y = 0, z = 0, q, line) {
    geo = flat(geo); geo.applyMatrix4(tmp.compose(V(x, y, z), q || Q0, ONE)); geo.applyMatrix4(G);
    (B[key] = B[key] || []).push(geo); if (line) edges(geo); return geo;
  }
  function edges(geo) { const a = new T.EdgesGeometry(geo, 25).attributes.position; for (let i = 0; i < a.count; i += 2) E.push([a.getX(i), a.getY(i), a.getZ(i), a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)]); }

  /* windows */
  const WT = {
    A: [1.15, 2.4, 2, 4], B: [1.05, 1.5, 2, 2], C: [1.3, 2.7, 3, 4], D: [.75, 2.7, 1, 4], S: [1.05, 2.1, 2, 3], E: [.95, 1.2, 2, 2]
  }, wins = {};
  function winGeo([w, h, c, r]) {
    const L = [], t = .07, put = (a, b, d, x, y, z) => { const g = flat(box(a, b, d)); g.translate(x, y, z); L.push(g); };
    put(w, t, .1, 0, h / 2 - t / 2, 0); put(w, t, .1, 0, -h / 2 + t / 2, 0); put(t, h, .1, -w / 2 + t / 2, 0, 0); put(t, h, .1, w / 2 - t / 2, 0, 0); put(w, .06, .08, 0, 0, 0);
    for (let i = 1; i < c; i++) put(.032, h, .05, -w / 2 + w * i / c, 0, 0);
    for (let i = 1; i < r; i++) if (i * 2 !== r) put(w, .032, .05, 0, -h / 2 + h * i / r, 0);
    const gl = flat(new T.PlaneGeometry(w, h)); gl.translate(0, 0, -.015); return [merge(L), gl];
  }
  function win(type, x, y, z, a) { (wins[type] = wins[type] || []).push({ p: V(x, y, z), q: yaw(a + rr(-.012, .012)), s: ONE, n: V(Math.sin(a), 0, Math.cos(a)), d: rnd() }); }

  /* a brick wall from a to b (plan view), seen from its right-hand side, with openings */
  function wall(ax, az, bx, bz, y0, y1, holes, o = {}) {
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, a = Math.atan2(-dz, dx), nx = -dz, nz = dx, t = o.t || .35;
    const s = new T.Shape(); s.moveTo(0, y0); s.lineTo(L, y0); s.lineTo(L, y1); s.lineTo(0, y1);
    for (const h of holes) {
      const p = new T.Path(), w = h.w / 2; p.moveTo(h.s - w, h.y0); p.lineTo(h.s - w, h.y1); p.lineTo(h.s + w, h.y1); p.lineTo(h.s + w, h.y0); s.holes.push(p);
      const at = (off, k = 0) => [ax + dx * (h.s + k) + nx * off, az + dz * (h.s + k) + nz * off], q = yaw(a);
      if (h.type) { const [x, z] = at(-.13); win(h.type, x, (h.y0 + h.y1) / 2, z, a); }
      if (h.trim !== false) {
        const hh = h.y1 - h.y0, f = .15, pr = .09; let c;
        c = at(pr / 2, -w - f / 2); add('trim', box(f, hh + f, pr), c[0], (h.y0 + h.y1 + f) / 2, c[1], q);
        c = at(pr / 2, w + f / 2); add('trim', box(f, hh + f, pr), c[0], (h.y0 + h.y1 + f) / 2, c[1], q);
        c = at(pr / 2); add('trim', box(h.w, f, pr), c[0], h.y1 + f / 2, c[1], q);
        c = at(.08); add('trim', box(h.w + .5, .11, .34), c[0], h.y0 - .055, c[1], q);
        if (h.hood) { c = at(.17); add('trim', box(h.w + .62, .12, .4), c[0], h.y1 + .5, c[1], q); c = at(.12); add('trim', box(h.w + .42, .2, .28), c[0], h.y1 + .34, c[1], q);
          for (const e of [-1, 1]) { c = at(.13, e * (w + .1)); add('trim', box(.13, .34, .24), c[0], h.y1 + .08, c[1], q); } }
        if (h.ped) { const sh = new T.Shape(); sh.moveTo(-w - .33, 0); sh.lineTo(w + .33, 0); sh.lineTo(0, .5); const pg = new T.ExtrudeGeometry(sh, { depth: .32, bevelEnabled: false }); c = at(0); add('trim', pg, c[0], h.y1 + .56, c[1], q); }
      }
    }
    const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t);
    add(o.key || 'wall', g, ax, 0, az, yaw(a), false);
    // clean outline for the drawing: outer face only
    const P = (u, y) => [ax + dx * u, y, az + dz * u], seg = (u0, v0, u1, v1) => E.push([...P(u0, v0), ...P(u1, v1)]);
    const rect = (u0, v0, u1, v1) => { seg(u0, v0, u1, v0); seg(u1, v0, u1, v1); seg(u1, v1, u0, v1); seg(u0, v1, u0, v0); };
    rect(0, y0, L, y1);
    for (const h of holes) { rect(h.s - h.w / 2, h.y0, h.s + h.w / 2, h.y1); if (h.type) { seg(h.s, h.y0, h.s, h.y1); seg(h.s - h.w / 2, (h.y0 + h.y1) / 2, h.s + h.w / 2, (h.y0 + h.y1) / 2); } }
  }

  /* ---------- the villa ---------- */
  const Y0 = .35, YP = 11.8;
  { // walls
    const fr = [], xs = [-4.6, -2.5, 0, 2.5, 4.6];
    fr.push({ s: 6 - 3.55, w: 2.5, y0: 1.5, y1: 4.2, trim: false }, { s: 6 + 3.55, w: 2.5, y0: 1.5, y1: 4.2, trim: false }, { s: 6, w: 1.5, y0: .9, y1: 4.05, trim: false });
    for (const x of xs) { fr.push({ s: x + 6, w: 1.15, y0: 5.1, y1: 7.5, type: 'A', hood: 1, ped: x === 0 }); fr.push({ s: x + 6, w: 1.05, y0: 8.75, y1: 10.25, type: 'B' }); }
    wall(-6, 5, 6, 5, Y0, YP, fr);
    const side = []; for (const s of [2.4, 5, 7.6]) side.push({ s, w: 1.05, y0: 1.7, y1: 3.8, type: 'S' }, { s, w: 1.05, y0: 5.3, y1: 7.4, type: 'S' }, { s, w: 1.05, y0: 8.75, y1: 10.25, type: 'B' });
    wall(6, 5, 6, -5, Y0, YP, side); wall(-6, -5, -6, 5, Y0, YP, side); wall(6, -5, -6, -5, Y0, YP, side);
    for (const x of [-2, 2]) add('wall', box(.25, 10.4, 9.3), x, 5.55, 0);
    add('wall', box(11.3, 10.4, .25), 0, 5.55, -.6);
    for (const c of [-3.55, 3.55]) { // canted bays
      const pts = [[-1.75, 5], [-.95, 6.3], [.95, 6.3], [1.75, 5]];
      pts.slice(0, 3).forEach((p, i) => { const n = pts[i + 1], L = Math.hypot(n[0] - p[0], n[1] - p[1]);
        wall(c + p[0], p[1], c + n[0], n[1], Y0, 4.75, [{ s: L / 2, w: i === 1 ? 1.3 : .75, y0: 1.5, y1: 4.2, type: i === 1 ? 'C' : 'D' }], { t: .25 }); });
      const poly = (k, h) => { const s = new T.Shape(); pts.forEach((p, i) => { const x = p[0] * (1 + k * .6), y = p[1] + (p[1] > 5 ? k : 0); i ? s.lineTo(x, -y) : s.moveTo(x, -y); }); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; };
      add('trim', poly(.1, .14), c, 4.55, 0); add('trim', poly(.24, .16), c, 4.69, 0);
      pts.slice(0, 3).forEach((p, i) => { const n = pts[i + 1]; balus('trim', c + p[0], p[1], c + n[0], n[1], 4.85, .72); });
    }
  }
  function lathe(pts, seg = 14) { return new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg); }
  function balus(key, ax, az, bx, bz, y, h) {
    const L = Math.hypot(bx - ax, bz - az), a = Math.atan2(-(bz - az), bx - ax), q = yaw(a), mx = (ax + bx) / 2, mz = (az + bz) / 2, n = Math.max(2, Math.round(L / .24));
    add(key, box(L, .12, .24), mx, y + .06, mz, q); add(key, box(L + .06, .12, .28), mx, y + h - .06, mz, q, true);
    for (let i = 0; i < n; i++) { const k = (i + .5) / n; add(key, lathe([[.05, 0], [.075, (h - .24) * .3], [.035, (h - .24) * .62], [.055, h - .24]], 7), mix(ax, bx, k), y + .12, mix(az, bz, k)); }
    for (const [x, z] of [[ax, az], [bx, bz]]) add(key, box(.3, h + .06, .3), x, y + (h + .06) / 2, z, q);
  }
  { // mouldings
    const band = (y, h, p) => { add('trim', box(12 + 2 * p, h, p + .02), 0, y, 5 + p / 2); add('trim', box(12 + 2 * p, h, p + .02), 0, y, -5 - p / 2); for (const s of [-1, 1]) add('trim', box(p + .02, h, 10 + 2 * p), s * (6 + p / 2), y, 0); };
    band(.75, .8, .1); band(4.68, .16, .1); band(8.15, .22, .13); band(8.3, .08, .2);
    band(10.72, .2, .14); band(11.02, .16, .42); band(11.17, .12, .54); band(11.82, .12, .1);
    for (let i = 0; i < 38; i++) add('trim', box(.14, .16, .24), -5.95 + i * (11.9 / 37), 10.89, 5.2);
    for (let i = 0; i < 32; i++) for (const s of [-1, 1]) add('trim', box(.24, .16, .14), s * 6.2, 10.89, -4.95 + i * (9.9 / 31));
    for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { const w = i % 2 ? .62 : .4; add('trim', box(w, .4, .07), s * (6.03 - w / 2), 4.98 + i * .43 - (i > 6 ? 0 : 0), 5.035); add('trim', box(.07, .4, 1.02 - w), s * 6.035, 4.98 + i * .43, 5.03 - (1.02 - w) / 2); if (4.98 + i * .43 > 10.3) break; }
  }
  // slab, trenches, formwork, reinforcement
  add('slab', box(12.4, .36, 10.4), 0, .18, 0); for (const c of [-3.55, 3.55]) add('slab', box(3.7, .35, 1.7), c, .175, 5.75); add('slab', box(3.6, .34, 2.6), 0, .17, 6.3);
  const pl = (k, w, d, x, y, z) => { const g = new T.PlaneGeometry(w, d); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * d); g.rotateX(-Math.PI / 2); add(k, g, x, y, z); };
  pl('trench', 13.6, 11.6, 0, .03, 0); pl('trench', 11.6, 3, 0, .032, 6.6);
  for (const [w, d, x, z] of [[12.7, .08, 0, -5.28], [.08, 10.6, -6.28, 0], [.08, 10.6, 6.28, 0], [3.9, .08, -3.55, 6.68], [3.9, .08, 3.55, 6.68], [3.8, .08, 0, 7.68]]) add('form', box(w, .42, d), x, .21, z);
  for (let i = 0; i < 24; i++) { add('rebar', box(12, .03, .03), 0, .2, -5 + i * .43); add('rebar', box(.03, .03, 10), -5.8 + i * .504, .23, 0); }

  /* roof */
  const rf = (o) => { const b = [5.4 + o, 4.4 + o], t = [4.2 + o, 3.2 + o], y0 = 11.25, y1 = 13.75 + o * .5; return { b, t, y0, y1 }; };
  function roofSkin(key, o, line) {
    const { b, t, y0, y1 } = rf(o), c = (h, s1, s2, y) => V(h[0] * s1, y, h[1] * s2), qd = (a1, a2) => { const g = quad(c(b, ...a1, y0), c(b, ...a2, y0), c(t, ...a2, y1), c(t, ...a1, y1)); add(key, g, 0, 0, 0, null, line); };
    qd([-1, 1], [1, 1]); qd([1, 1], [1, -1]); qd([1, -1], [-1, -1]); qd([-1, -1], [-1, 1]);
    const k2 = key === 'slate' ? 'lead' : key, r = 2.2, yr = y1 + .55;
    add(k2, quad(c(t, -1, 1, y1), c(t, 1, 1, y1), V(r, yr, 0), V(-r, yr, 0)), 0, 0, 0, null, line); add(k2, quad(c(t, 1, -1, y1), c(t, -1, -1, y1), V(-r, yr, 0), V(r, yr, 0)), 0, 0, 0, null, line);
    add(k2, quad(c(t, 1, 1, y1), c(t, 1, -1, y1), V(r, yr, 0), V(r, yr, 0)), 0, 0, 0); add(k2, quad(c(t, -1, -1, y1), c(t, -1, 1, y1), V(-r, yr, 0), V(-r, yr, 0)), 0, 0, 0);
    if (key === 'slate') for (const [w, d, x, z] of [[2 * t[0] + .3, .2, 0, t[1]], [2 * t[0] + .3, .2, 0, -t[1]], [.2, 2 * t[1] + .3, t[0], 0], [.2, 2 * t[1] + .3, -t[0], 0]]) add('lead', box(w, .16, d), x, y1, z);
  }
  roofSkin('felt', .06, true); roofSkin('slate', .15);
  const dx = [-3.1, 0, 3.1];
  for (const x of dx) for (const [k, g] of [['felt', 0], ['slate', .03]]) add(k, box(1.45 + g, 1.75 + g, 1.7), x, 12.55, 3.55 - g, null, k === 'felt');
  for (const x of dx) {
    for (const s of [-1, 1]) add('dorm', box(.2, 1.7, .14), x + s * .62, 12.55, 4.44); add('dorm', box(1.44, .2, .14), x, 13.3, 4.44); add('dorm', box(1.5, .16, .3), x, 11.72, 4.5);
    win('E', x, 12.5, 4.45, 0);
    const cap = new T.CylinderGeometry(1.05, 1.05, 2, 20, 1, false, -.8, 1.6); cap.rotateX(Math.PI / 2); cap.rotateZ(Math.PI); cap.rotateZ(0); cap.translate(0, -.72, 0);
    const capB = new T.BoxGeometry(1.75, .12, 2.05); add('lead', capB, x, 13.46, 3.6); add('lead', new T.BoxGeometry(1.3, .1, 1.95), x, 13.56, 3.6);
  }
  const pots = [];
  for (const s of [-1, 1]) {
    add('chim', box(.95, 5, 2.7), s * 5.2, 13.5, -1, null, true); add('chimTop', box(1.15, .2, 2.9), s * 5.2, 15.75, -1); add('chimTop', box(1.05, .14, 2.8), s * 5.2, 15.1, -1); add('chimTop', box(1.05, .16, 2.8), s * 5.2, 16, -1);
    for (let i = 0; i < 4; i++) add('pot', lathe([[.19, 0], [.15, .1], [.13, .6], [.18, .66], [.16, .75]], 12), s * 5.2, 16.05, -2 + i * .67);
  }
  const wood = new T.MeshStandardMaterial({ map: TX.wood, color: '#f0c079', roughness: .75, envMapIntensity: .45 }), unit = new T.BoxGeometry(1, 1, 1);
  const raf = [];
  {
    const { b, t, y0, y1 } = rf(-.08), n = 17, r = 2.2, yr = y1 + .5;
    for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1, d = i / n * .55;
      for (const s of [-1, 1]) { raf.push(beam(V(b[0] * k, y0, s * b[1]), V(t[0] * k, y1, s * t[1]), .16, .07, d)); raf.push(beam(V(t[0] * k, y1, s * t[1]), V(clamp(t[0] * k, -r, r), yr, 0), .14, .06, .3 + d)); } }
    for (let i = 0; i <= 13; i++) { const k = i / 13 * 2 - 1, d = .1 + i / 13 * .5; for (const s of [-1, 1]) { raf.push(beam(V(s * b[0], y0, b[1] * k), V(s * t[0], y1, t[1] * k), .16, .07, d)); if (i % 2) raf.push(beam(V(s * t[0], y1, t[1] * k), V(s * r, yr, 0), .12, .06, .3 + d)); } }
    for (const [h, y, d] of [[b, y0, 0], [t, y1, .55]]) for (const s of [-1, 1]) { raf.push(beam(V(-h[0], y, s * h[1]), V(h[0], y, s * h[1]), .14, .16, d)); raf.push(beam(V(s * h[0], y, -h[1]), V(s * h[0], y, h[1]), .14, .16, d)); }
    raf.push(beam(V(-r, yr, 0), V(r, yr, 0), .24, .08, .7));
    for (const x of dx) for (const s of [-1, 1]) { raf.push(beam(V(x + s * .66, 11.7, 4.3), V(x + s * .66, 13.4, 4.3), .1, .1, .8)); raf.push(beam(V(x + s * .66, 13.4, 4.3), V(x + s * .66, 13.4, 3.1), .1, .1, .9)); raf.push(beam(V(x - .66, s > 0 ? 13.4 : 11.75, 4.3), V(x + .66, s > 0 ? 13.4 : 11.75, 4.3), .1, .1, .95)); }
  }
  const P = {};
  P.raf = new Parts(scene, unit, wood, raf, { tint: .14 });
  let joi = []; [4.45, 7.9, 11].forEach((y, f) => { for (let i = 0; i < 26; i++) joi.push(beam(V(-5.5 + i * .44, y, -4.6), V(-5.5 + i * .44, y, 4.6), .22, .07, f * .38 + i / 26 * .2)); });
  P.joi = new Parts(scene, unit, wood, joi, { tint: .14, w: .12 });
  const bat = []; { const { b, t, y0, y1 } = rf(.1); for (let i = 1; i < 10; i++) { const k = i / 10, x = mix(b[0], t[0], k), z = mix(b[1], t[1], k), y = mix(y0, y1, k); for (const s of [-1, 1]) { bat.push(beam(V(-x, y, s * z), V(x, y, s * z), .045, .05, k)); bat.push(beam(V(s * x, y, -z), V(s * x, y, z), .045, .05, k)); } } }
  P.bat = new Parts(scene, unit, wood, bat, { tint: .1 });

  /* scaffold */
  {
    const F = 7.5, SX = 7.3, pole = (x0, y0, z0, x1, y1, z1, r = .035) => { const a = V(x0, y0, z0), b = V(x1, y1, z1), L = a.distanceTo(b), g = new T.CylinderGeometry(r, r, L, 7); add('scaf', g, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.sub(a).normalize())); };
    const top = 13.1, xs = []; for (let i = 0; i <= 7; i++) xs.push(-SX + i * (2 * SX / 7)); const zs = []; for (let i = 0; i <= 5; i++) zs.push(F - i * 2.5);
    for (const x of xs) for (const o of [0, -.95]) pole(x, 0, F + o, x, top + (o ? 0 : .4), F + o);
    for (const s of [-1, 1]) for (const z of zs) for (const o of [0, .95]) pole(s * (SX - o), 0, z, s * (SX - o), top, z);
    for (let l = 1; l <= 6; l++) { const y = l * 2.05;
      for (const o of [0, -.95]) pole(-SX, y, F + o, SX, y, F + o); pole(-SX, y + 1, F, SX, y + 1, F);
      for (const s of [-1, 1]) { pole(s * SX, y, F, s * SX, y, F - 12.5); pole(s * SX, y + 1, F, s * SX, y + 1, F - 12.5); for (let i = 0; i < 3; i++) add('board', box(.27, .045, 12.5), s * (SX - .2 - i * .29), y + .06, F - 6.25); }
      for (let i = 0; i < 3; i++) add('board', box(2 * SX, .045, .27), 0, y + .06, F - .2 - i * .29);
      const i = l % 6; pole(xs[i], y - 2.05, F + .05, xs[i + 1], y, F + .05); }
    add('banner', new T.PlaneGeometry(6.8, 3.19), 0, 8.75, F + .1);
  }

  /* portico, steps, door */
  {
    add('step', box(3.7, .62, 2.75), 0, .6, 6.35); for (let i = 0; i < 5; i++) add('step', box(3.3, .18, .36 * (5 - i)), 0, .09 + i * .18, 7.7 + .18 * (5 - i), null, i === 0 || i === 4);
    const col = lathe([[.3, 0], [.3, .1], [.25, .16], [.25, .22], [.215, .3], [.21, 1.4], [.18, 2.9], [.2, 2.95], [.17, 3], [.26, 3.12], [.28, 3.2]], 24);
    for (const x of [-1.5, 1.5]) for (const z of [7.3]) { add('port', col.clone(), x, .97, z); add('port', box(.62, .12, .62), x, .95, z); add('port', box(.62, .12, .62), x, 4.2, z); for (const s of [-1, 1]) { E.push([x + s * .22, .95, z, x + s * .19, 4.2, z]); } }
    for (const x of [-1.5, 1.5]) { add('port', box(.46, 3.35, .16), x, 2.6, 5.08); add('port', box(.6, .12, .24), x, 4.2, 5.12); }
    add('port', box(3.7, .3, 2.75), 0, 4.4, 6.35, null, true); add('port', box(3.62, .18, 2.7), 0, 4.62, 6.33); add('port', box(4.05, .14, 2.95), 0, 4.77, 6.4, null, true);
    balus('port', -1.72, 7.55, 1.72, 7.55, 4.84, .8); balus('port', -1.72, 5.2, -1.72, 7.55, 4.84, .8); balus('port', 1.72, 7.55, 1.72, 5.2, 4.84, .8);
    add('port', box(.18, 3.2, .2), -.84, 2.5, 5.02); add('port', box(.18, 3.2, .2), .84, 2.5, 5.02); add('port', box(1.86, .18, .2), 0, 4.1, 5.02); add('port', box(1.5, .1, .16), 0, 3.32, 4.86);
    add('door', box(1.5, 2.4, .1), 0, 2.1, 4.8); for (const x of [-.36, .36]) { add('door', box(.5, .95, .05), x, 2.65, 4.86); add('door', box(.5, .8, .05), x, 1.5, 4.86); }
    add('brass', new T.SphereGeometry(.06, 12, 8), .1, 2.05, 4.92); add('brass', box(.3, .05, .03), 0, 1.98 - .3, 4.9); add('brass', new T.TorusGeometry(.09, .02, 8, 16), 0, 2.72, 4.92);
    const fan = flat(new T.PlaneGeometry(1.5, .65)); fan.translate(0, 3.7, 4.84); const fm = new T.Mesh(fan, M.glass); P.fan = fm; scene.add(fm);
    const lg = new T.Mesh(box(.28, .42, .28), M.lamp); lg.position.set(0, 3.75, 6.6); scene.add(lg); P.lant = lg; add('brass', box(.02, .4, .02), 0, 4.12, 6.6); add('brass', box(.36, .05, .36), 0, 3.97, 6.6);
  }
  /* front boundary: dwarf wall, railings, gate piers */
  for (const s of [-1, 1]) {
    add('railWall', box(8.2, .5, .34), s * 5.9, .25, 13); add('railWall', box(8.24, .1, .44), s * 5.9, .54, 13);
    for (const x of [1.6, 10]) { add('railWall', box(.62, 1.75, .62), s * x, .87, 13); add('railWall', box(.8, .14, .8), s * x, 1.8, 13); add('railWall', new T.SphereGeometry(.24, 16, 12), s * x, 2.1, 13); }
    for (const y of [.75, 1.42]) add('iron', box(7.8, .05, .05), s * 5.8, y, 13);
    for (let i = 0; i < 48; i++) { const x = s * (2.02 + i * .16); add('iron', new T.CylinderGeometry(.014, .014, 1.05, 5), x, 1.1, 13); add('iron', new T.ConeGeometry(.034, .14, 5), x, 1.69, 13); }
  }
  pl('path', 2.5, 4, 0, .05, 11.1); pl('flag', 13.8, 1.2, 0, .045, 8.3); pl('lawn', 8.4, 4.6, -5.6, .04, 11); pl('lawn', 8.4, 4.6, 5.6, .04, 11); pl('flag', 3.7, 14, -8.1, .038, .5); pl('flag', 3.7, 14, 8.1, .038, .5); pl('lawn', 20, 6.5, 0, .036, -9);

  /* ---------- the street ---------- */
  pl('grass', 700, 420, 0, -.06, -190); pl('soil', 20, 26, 0, 0, 1); pl('road', 700, 9, 0, -.12, 22.6); pl('pave', 700, 4.6, 0, .01, 15.7); pl('pave', 700, 60, 0, .01, 57);
  add('kerb', box(700, .2, .3), 0, -.05, 18.1); add('kerb', box(700, .2, .3), 0, -.05, 27); for (const z of [18.55, 18.8]) add('line', box(700, .01, .09), 0, -.11, z);
  for (const s of [-1, 1]) { add('nStock', box(.35, 1.9, 25), s * 10.3, .95, .5); add('kerb', box(.5, .1, 25.1), s * 10.3, 1.95, .5); }
  function neighbour(x, z, w, d, fl, skin, turn, bays = 3) {
    G = new T.Matrix4().makeRotationY(turn).setPosition(x, 0, z); const H = fl * 3.35 + .6, brick = skin !== 'nSt', tr = 'nSt';
    add(skin, box(w, H, d), 0, H / 2, 0); add(tr, box(w + .7, .3, d + .7), 0, H, 0); add(tr, box(w + .3, .25, d + .3), 0, H - .3, 0); add(tr, box(w + .14, .18, d + .14), 0, 3.95, 0);
    const a = w / 2 + .1, b = d / 2 + .1, y = H + .1, yr = H + 3, r = w / 2 - d * .28;
    add('nRoof', quad(V(-a, y, b), V(a, y, b), V(r, yr, 0), V(-r, yr, 0))); add('nRoof', quad(V(a, y, -b), V(-a, y, -b), V(-r, yr, 0), V(r, yr, 0))); add('nRoof', quad(V(a, y, b), V(a, y, -b), V(r, yr, -.01), V(r, yr, .01))); add('nRoof', quad(V(-a, y, -b), V(-a, y, b), V(-r, yr, .01), V(-r, yr, -.01)));
    for (const s of [-1, 1]) { add(brick ? skin : 'nStock', box(.9, 4, 2.4), s * (w / 2 - .6), H + 1.8, -.6); add(tr, box(1.1, .2, 2.6), s * (w / 2 - .6), H + 3.8, -.6); for (let i = 0; i < 4; i++) add('nPot', new T.CylinderGeometry(.13, .17, .6, 8), s * (w / 2 - .6), H + 4.2, -1.5 + i * .6); }
    const face = (n, L, off, q, nx, nz) => { for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * L / n, y = 2.3 + f * 3.35, door = f === 0 && i === (n >> 1) && nz === 1, ww = 1.2, hh = door ? 2.6 : f === fl - 1 ? 1.6 : 2.2, X = nx ? nx * off : u, Z = nz ? nz * off : u;
      const o = (e) => [X + nx * e, Z + nz * e]; let c = o(.03); add(tr, box(ww + .4, hh + .4, .1), c[0], y, c[1], q); c = o(.07); add('nFr', box(ww + .06, hh + .06, .08), c[0], y, c[1], q);
      if (door) { c = o(.13); add('nDoor', box(ww - .1, hh - .1, .06), c[0], y, c[1], q); c = o(.7); add(tr, box(2.6, .4, 1.6), c[0], 3.9, c[1], q); for (const e of [-1, 1]) add(tr, new T.CylinderGeometry(.17, .2, 3.2, 12), X + e * 1.05, 2.1, Z + 1.25); add(tr, box(2.6, .5, 1.6), c[0], .25, c[1], q); continue; }
      for (const e of [-1, 1]) for (const v of [-1, 1]) { c = o(.12); const g = flat(new T.PlaneGeometry(ww / 2 - .08, hh / 2 - .08)); add('nGl', g, c[0] + (nz ? e * ww / 4 : 0), y + v * hh / 4, c[1] + (nx ? e * ww / 4 : 0), q); }
      c = o(.12); add(tr, box(ww + .55, .1, .34), c[0], y - hh / 2 - .15, c[1], q);
      if (f === 1 && nz) { c = o(.15); add(tr, box(ww + .6, .14, .36), c[0], y + hh / 2 + .35, c[1], q); } } };
    face(bays, w, d / 2, Q0, 0, 1); face(2, d, w / 2, yaw(Math.PI / 2), 1, 0); face(2, d, w / 2, yaw(-Math.PI / 2), -1, 0);
    G = new T.Matrix4();
  }
  neighbour(-19.6, .2, 14, 10, 3, 'nSt', 0, 5); neighbour(19.8, .2, 14, 10, 3, 'nStock', 0, 5); neighbour(-37.5, .2, 14, 10, 3, 'nBr', 0, 5); neighbour(37.5, .2, 14, 10, 3, 'nSt', 0, 5); neighbour(-56, 0, 15, 10, 3, 'nSt', 0, 3); neighbour(56, 0, 15, 10, 3, 'nBr', 0, 3);
  ['nBr', 'nSt', 'nStock', 'nSt', 'nBr', 'nStock', 'nSt', 'nBr'].forEach((k, i) => { neighbour(-66 + i * 19, -40, 15.5, 10, 3, k, 0, 5); neighbour(-76 + i * 22, -72, 18, 11, 3 + (i % 2), k === 'nSt' ? 'nBr' : 'nSt', 0, 3); });
  // lamp posts and a red telephone box
  const lamps = [];
  for (const x of [-12.2, 23]) { add('nIron', new T.CylinderGeometry(.06, .1, 4.4, 10), x, 2.2, 17.2); add('nIron', new T.CylinderGeometry(.16, .2, .7, 10), x, .35, 17.2); add('nIron', new T.ConeGeometry(.34, .3, 6), x, 5.15, 17.2); const g = flat(new T.CylinderGeometry(.27, .17, .56, 6)); g.translate(x, 4.7, 17.2); lamps.push(g); }
  { const x = 12.6, z = 16.6; add('red', box(.95, .22, .95), x, .11, z); add('red', box(.98, .34, .98), x, 2.35, z); add('red', box(.8, .16, .8), x, 2.6, z);
    for (const a of [-1, 1]) for (const b of [-1, 1]) add('red', box(.12, 2.1, .12), x + a * .4, 1.2, z + b * .4);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { add('red', box(.7, .035, .05), x, .4 + i * .29, z + s * .41); add('red', box(.05, .035, .7), x + s * .41, .4 + i * .29, z); }
    for (const s of [-1, 1]) for (const e of [-.15, .15]) { add('red', box(.035, 1.9, .05), x + e, 1.25, z + s * .41); add('red', box(.05, 1.9, .035), x + s * .41, 1.25, z + e); }
    const g = flat(box(.74, 1.9, .74)); g.translate(x, 1.25, z); (B.nGl = B.nGl || []).push(g); }

  /* build the meshes */
  const meshes = {};
  for (const k in B) {
    const m = new T.Mesh(merge(B[k]), M[k]); m.castShadow = !noCast.has(k); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); meshes[k] = m;
    if (reveal[k]) { const src = M[k], o = k === 'wall' || k === 'chim' ? { jag: 'brick' } : k === 'slab' ? { axis: 'x', jag: 'soft' } : k === 'form' || k === 'rebar' ? { axis: 'x' } : {}; m.customDepthMaterial = patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), U[reveal[k]], o); }
  }
  { const m = new T.Mesh(merge(lamps), M.lamp); scene.add(m); }
  const frameMat = new T.MeshStandardMaterial({ color: '#fbfaf5', roughness: .5, envMapIntensity: .5 }); P.win = [];
  for (const k in wins) { const [f, g] = winGeo(WT[k]); P.win.push(new Parts(scene, f, frameMat, wins[k], { mode: 'slide', w: .3 }), new Parts(scene, g, M.glass, wins[k], { mode: 'slide', w: .3, shadow: false })); }

  /* site clutter: pallets of brick, sand, skip */
  const clutter = new T.Group(); scene.add(clutter);
  const cm = (g, m, x, y, z, ry = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; clutter.add(o); return o; };
  const plain = c => new T.MeshStandardMaterial({ color: c, roughness: .85, envMapIntensity: .4 });
  for (const [x, z, a] of [[-8.3, 10.6, .1], [-6.5, 11.2, -.06], [8.2, 10.2, .2]]) { cm(box(1.3, .9, 1), new T.MeshStandardMaterial({ map: TX.stock, roughness: .9 }), x, .62, z, a); cm(box(1.4, .14, 1.1), wood, x, .09, z, a); }
  cm(new T.ConeGeometry(1.5, 1, 24), plain('#d9b877'), 5.4, .45, 11.3); for (let i = 0; i < 7; i++) cm(box(4.6, .09, .22), wood, 8.4 + rr(-.1, .1), .1 + (i / 3 | 0) * .1, 5 + (i % 3) * .26, 1.55);
  { const s = new T.Shape(); s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(2, 1.35); s.lineTo(-2, 1.35); const g = new T.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false }); cm(g, plain('#eab11e'), 11, -.1, 18.7); cm(box(3.7, .1, 1.5), plain('#6b5a48'), 11, 1.24, 19.55); }

  /* marking out: pegs and string */
  const pegs = [], str = []; const out = [[-6.2, -5.2], [6.2, -5.2], [6.2, 5.2], [5.4, 5.2], [4.6, 6.5], [2.5, 6.5], [1.8, 5.2], [1.8, 7.7], [-1.8, 7.7], [-1.8, 5.2], [-2.5, 6.5], [-4.6, 6.5], [-5.4, 5.2], [-6.2, 5.2]];
  out.forEach((a, i) => { const b = out[(i + 1) % out.length], d = i / out.length; pegs.push({ p: V(a[0], .35, a[1]), q: Q0, s: V(.07, .7, .07), d }); str.push(beam(V(a[0], .52, a[1]), V(b[0], .52, b[1]), .028, .028, d)); });
  P.pegs = new Parts(scene, unit, wood, pegs); P.str = new Parts(scene, unit, new T.MeshStandardMaterial({ color: '#ffcf3f', emissive: '#c98a00', emissiveIntensity: .5 }), str, { mode: 'grow' });

  /* leaves */
  const leafMat = new T.MeshLambertMaterial({ map: TX.leaf, emissiveMap: TX.leaf, emissive: '#7d8850', emissiveIntensity: .5, alphaTest: .45, side: T.DoubleSide }), leafGeo = new T.PlaneGeometry(1, 1);
  function leafCards(blobs, n, size, piv, d0 = 0) {
    const r = []; for (let i = 0; i < n; i++) { const b = blobs[(rnd() * blobs.length) | 0], th = rnd() * 6.283, u = rr(-.75, 1), s = Math.sqrt(1 - u * u), k = Math.pow(rnd(), .35), dir = V(Math.cos(th) * s, u, Math.sin(th) * s);
      const p = V(b[0] + dir.x * b[3] * k, b[1] + dir.y * b[4] * k, b[2] + dir.z * b[3] * k), q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), dir.clone().add(V(rr(-.7, .7), rr(-.1, .8), rr(-.7, .7))).normalize());
      const z = size * rr(.7, 1.3); r.push({ p, q, s: V(z, z, z), d: d0 + rnd() * .15, v: piv && V(piv[0], 0, piv[1]), c: rr(.62, 1.1) * (.7 + .3 * (u + .75) / 1.75) }); } return r;
  }
  function tint(part, warm) { const c = new T.Color(); part.items.forEach((it, i) => part.m.setColorAt(i, c.setRGB(it.c * (warm || 1), it.c, it.c * .82))); part.m.instanceColor.needsUpdate = true; }
  const far = [], K = small ? .55 : 1;
  function tree(x, z, h, r) {
    const add2 = (a, b, r0, r1) => { const L = a.distanceTo(b), g = new T.CylinderGeometry(r1, r0, L, 9); const m = a.clone().add(b).multiplyScalar(.5); add3(g, m, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); };
    const top = V(x + rr(-.3, .3), h * .55, z); add2(V(x, 0, z), top, .32, .2); const bl = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + rnd(), q = V(x + Math.cos(a) * r * .6, h * rr(.62, .9), z + Math.sin(a) * r * .6); add2(top, q, .11, .04); bl.push([q.x, q.y, q.z, r * .55, r * .45]); } bl.push([x, h * .9, z, r * .6, r * .5]);
    far.push(...leafCards(bl, 760 * K | 0, 1.05));
  }
  const barkL = []; const add3 = (g, m, q) => { g = flat(g); g.applyMatrix4(tmp.compose(m, q, ONE)); barkL.push(g); };
  for (const [x, z, h, r] of [[-17.5, 15.6, 11, 3.2], [17.5, 15.6, 12, 3.6], [-31, 15.6, 11, 3.5], [33, 15.6, 11, 3.5], [-13.5, -13, 12, 4], [12.5, -15, 13, 4.2], [0, -20, 11, 4], [-27, -18, 13, 4.4], [28, -19, 12, 4.2], [-48, -20, 13, 4.6], [48, -22, 13, 4.6]]) tree(x, z, h, r);
  const hed = []; for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { hed.push([s * (13 + i * 1.25), .8, 12.4, .75, .8]); } far.push(...leafCards(hed, 500 * K | 0, .7));
  const wd = []; for (let i = 0; i < 70; i++) wd.push([-150 + i * 4.4, rr(5, 9), -100 - rnd() * 40, 6, 6]); far.push(...leafCards(wd, 1100 * K | 0, 5));
  scene.add(Object.assign(new T.Mesh(merge(barkL), M.bark), { castShadow: true }));
  for (let i = 0; i < 1500 * K; i++) { // rough grass so the lawns are not a flat sheet
    const x = rr(-34, 34), z = rr(-30, -12.5), h = rr(.12, .26); far.push({ p: V(x, h * .32, z), q: yaw(rnd() * 6.3), s: V(h * 1.7, h, h), d: 0, c: rr(.6, 1) }); }
  P.far = new Parts(scene, leafGeo, leafMat, far, { mode: 'grow' }); tint(P.far); P.far.set(1); P.far.items.forEach((it, i) => { it.v = null; });
  // final planting
  const gp = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 13; i++) gp.push(...leafCards([[s * (2.4 + i * .6), .62, 12.35, .42, .6]], 24 * K | 0, .5, [s * (2.4 + i * .6), 12.35], i / 13 * .5));
    for (let i = 0; i < 9; i++) gp.push(...leafCards([[s * 9.4, .8, 11.6 - i * .85, .5, .85]], 26 * K | 0, .55, [s * 9.4, 11.6 - i * .85], .2 + i / 9 * .4));
    gp.push(...leafCards([[s * 2.35, 1.75, 9.6, .62, .62]], 110 * K | 0, .36, [s * 2.35, 9.6], .45)); gp.push(...leafCards([[s * 5.6, .55, 7.5, 1.3, .5], [s * 3.6, .5, 7.4, .8, .45]], 120 * K | 0, .5, [s * 4.8, 7.5], .3));
    gp.push(...leafCards([[s * 8.7, 3.1, 9.2, 1.1, 1], [s * 9, 4, 9, .9, .9], [s * 8.3, 3.9, 9.4, .8, .8]], 300 * K | 0, .55, [s * 8.7, 9.2], .55));
    // wisteria-like climber beside the door bays
    gp.push(...leafCards([[s * 5.85, 2.2, 5.3, .35, 1.7], [s * 5.8, 4.6, 5.25, .45, 1.1]], 130 * K | 0, .42, [s * 5.85, 5.3], .5));
  }
  P.gar = new Parts(scene, leafGeo, leafMat, gp, { mode: 'grow', w: .35 }); tint(P.gar);
  const potI = [], trunkI = []; for (const s of [-1, 1]) { potI.push({ p: V(s * 2.35, .42, 9.6), q: Q0, s: ONE, d: .3, v: V(s * 2.35, 0, 9.6) }); trunkI.push({ p: V(s * 2.35, 1.05, 9.6), q: Q0, s: V(.07, .9, .07), d: .4 }, { p: V(s * 8.7, 1.4, 9.2), q: Q0, s: V(.16, 3, .16), d: .5 }); }
  P.pot = new Parts(scene, box(.72, .8, .72), new T.MeshStandardMaterial({ color: '#1a2b57', roughness: .5 }), potI, { mode: 'grow' }); P.trunk = new Parts(scene, new T.CylinderGeometry(.5, .6, 1, 8), plain('#5f4d3b'), trunkI, { mode: 'grow' });

  /* hazy London skyline */
  {
    const t = canvasTex(4096, 400, (g, w, h) => {
      const base = h, r = (x, y, ww) => g.fillRect(x, base - y, ww, y);
      g.fillStyle = 'rgba(150,176,200,.62)'; for (let i = 0; i < 260; i++) r(rnd() * w, rr(40, 120), rr(20, 70));
      g.fillStyle = 'rgba(122,152,184,.78)'; const poly = a => { g.beginPath(); a.forEach((p, i) => i ? g.lineTo(p[0], base - p[1]) : g.moveTo(p[0], base - p[1])); g.fill(); };
      poly([[2430, 0], [2482, 372], [2490, 350], [2498, 378], [2556, 0]]); // the Shard
      g.beginPath(); g.moveTo(1500, base); g.bezierCurveTo(1476, base - 160, 1510, base - 250, 1545, base - 258); g.bezierCurveTo(1580, base - 250, 1614, base - 160, 1590, base); g.fill(); // the Gherkin
      r(1900, 95, 190); g.beginPath(); g.ellipse(1995, base - 120, 52, 62, 0, 0, 7); g.fill(); r(1960, 130, 70); r(1988, 215, 14); r(1908, 150, 24); r(2058, 150, 24); // St Paul's
      r(2920, 200, 40); poly([[2914, 200], [2966, 200], [2940, 270]]); // Elizabeth Tower
      r(1130, 215, 26); r(1118, 165, 50); r(1138, 262, 8); // BT Tower
      poly([[1690, 0], [1690, 240], [1740, 275], [1760, 0]]); poly([[1300, 0], [1390, 0], [1390, 60], [1372, 245], [1300, 245]]);
    });
    t.wrapS = T.ClampToEdgeWrapping; const m = new T.Mesh(new T.PlaneGeometry(560, 55), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false })); m.position.set(0, 25, -300); scene.add(m); P.sky = m;
  }

  /* ---------- drawing pass: glowing plan lines ---------- */
  const lineS = new T.Scene(), LG = new T.InstancedBufferGeometry();
  LG.setAttribute('position', new T.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  LG.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(E.flatMap(e => e.slice(0, 3))), 3)); LG.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(E.flatMap(e => e.slice(3))), 3));
  LG.setAttribute('aD', new T.InstancedBufferAttribute(new Float32Array(E.map(e => clamp(e[1] / 17) * .7 + rnd() * .1)), 1)); LG.instanceCount = E.length;
  const LU = { uR: { value: new T.Vector2(1, 1) }, uW: { value: 1.1 }, uT: { value: 0 }, uO: { value: 1 }, uG: { value: 0 } };
  const lm = new T.Mesh(LG, new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: LU, side: T.DoubleSide,
    vertexShader: `attribute vec3 aA,aB;attribute float aD;uniform vec2 uR;uniform float uW,uT;varying float vS,vK;
      void main(){float t=clamp((uT-aD)/.2,0.,1.);vK=t;vec4 a=projectionMatrix*viewMatrix*vec4(aA,1.),b=projectionMatrix*viewMatrix*vec4(mix(aA,aB,t),1.);
      vec2 A=a.xy/a.w*uR,Bb=b.xy/b.w*uR,d=normalize(Bb-A+1e-5),n=vec2(-d.y,d.x);vec4 p=mix(a,b,position.x);
      p.xy+=(n*position.y*uW*4.+d*(position.x-.5)*uW)/uR*2.*p.w;vS=position.y;gl_Position=p;}`,
    fragmentShader: `varying float vS,vK;uniform float uO,uG;void main(){if(vK<=0.)discard;float a=abs(vS),c=1.-smoothstep(.16,.32,a),g=pow(1.-a,2.)*mix(.1,.34,uG);
      gl_FragColor=vec4(mix(vec3(.62,.83,1.),vec3(1.),c),max(c*.86,g)*uO);}`
  })); lm.frustumCulled = false; lineS.add(lm);

  /* ---------- the blueprint on the desk ---------- */
  const deskS = new T.Scene(), deskC = new T.PerspectiveCamera(30, 1, .1, 60); deskS.environment = scene.environment;
  {
    const l = new T.DirectionalLight('#ffe9c4', 2.6); l.position.set(-7, 9, -6); l.castShadow = true; l.shadow.mapSize.setScalar(2048); Object.assign(l.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 30 }); l.shadow.radius = 5; deskS.add(l, new T.AmbientLight('#a9c4ff', .5));
    const wt = canvasTex(2048, 1024, (g, w, h) => { for (let r = 0; r < 5; r++) { g.fillStyle = shade('#7a4a28', rr(.8, 1.1)); g.fillRect(0, r * h / 5, w, h / 5); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(35,15,4,${rr(.06, .35)})`; g.lineWidth = rr(.6, 3.4); const y = (r + rnd()) * h / 5; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rr(-14, 14), w * .7, y + rr(-14, 14), w, y); g.stroke(); } g.fillStyle = 'rgba(15,5,0,.8)'; g.fillRect(0, r * h / 5, w, 4); } });
    const desk = new T.Mesh(new T.PlaneGeometry(30, 16), new T.MeshStandardMaterial({ map: wt, roughness: .5, envMapIntensity: .35 })); desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true; deskS.add(desk);
    const pt = canvasTex(2048, 1280, (g, w, h) => {
      const r = g.createRadialGradient(w * .45, h * .4, 100, w / 2, h / 2, w * .7); r.addColorStop(0, '#2a66b8'); r.addColorStop(1, '#143f86'); g.fillStyle = r; g.fillRect(0, 0, w, h);
      speckle(g, w, h, 9000, ['#0f3a7c', '#5b93dc'], .6, 2);
      for (let i = 0; i <= 64; i++) { g.strokeStyle = `rgba(190,220,255,${i % 4 ? .1 : .24})`; g.lineWidth = i % 4 ? 1 : 1.6; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
      g.strokeStyle = 'rgba(225,240,255,.42)'; g.lineWidth = 4; g.strokeRect(44, 44, w - 88, h - 88); g.lineWidth = 1.5; g.strokeRect(56, 56, w - 112, h - 112);
    });
    const paper = new T.Mesh(new T.PlaneGeometry(15, 9.4), new T.MeshStandardMaterial({ map: pt, roughness: .85, envMapIntensity: .3 })); paper.rotation.set(-Math.PI / 2, 0, -.025); paper.position.y = .04; paper.receiveShadow = paper.castShadow = true; deskS.add(paper);
    const gold = new T.MeshStandardMaterial({ color: '#d98f12', metalness: 1, roughness: .27, envMapIntensity: 1.25 }), oak = new T.MeshStandardMaterial({ map: TX.wood, color: '#b87a43', roughness: .45 });
    const H = new T.Group(), hm = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; H.add(o); return o; };
    const hd = lathe([[0, 0], [.13, .02], [.17, .3], [.15, 1.2], [.19, 2.2], [.2, 2.9], [.12, 3.7], [.1, 4.2]], 20); hd.rotateZ(-Math.PI / 2); hd.scale(1, 1.05, .78); hm(hd, oak, -4.1, .24, 0);
    hm(box(.5, .46, .46), gold, .25, .26, 0); const nk = new T.CylinderGeometry(.2, .23, .5, 24); nk.rotateX(Math.PI / 2); hm(nk, gold, .25, .26, .45); const fc = new T.CylinderGeometry(.33, .33, .34, 32); fc.rotateX(Math.PI / 2); hm(fc, gold, .25, .3, .82);
    for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([V(.25 + s * .12, .3, -.2), V(.25 + s * .15, .32, -.7), V(.1 + s * .2, .26, -1.15), V(-.2 + s * .22, .12, -1.45)]); const tg = new T.TubeGeometry(c, 24, .115, 14), ps = tg.attributes.position; for (let i = 0; i < ps.count; i++) { const k = Math.floor(i / 15) / 24, q = c.getPointAt(k); ps.setXYZ(i, q.x + (ps.getX(i) - q.x) * mix(1.15, .75, k), q.y + (ps.getY(i) - q.y) * mix(1.7, .25, k), ps.getZ(i)); } tg.computeVertexNormals(); hm(tg, gold, 0, 0, 0); }
    H.position.set(-5.4, .06, -3.2); H.rotation.y = -.42; deskS.add(H); P.ham = H;
    const pc = new T.Group(); const pb = (g, c, y) => { const o = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: .4 })); o.position.y = y; o.castShadow = true; pc.add(o); }; pb(new T.CylinderGeometry(.09, .09, 2.8, 6), '#e2a21d', 0); pb(new T.CylinderGeometry(.09, .02, .32, 6), '#e8c89a', -1.56); pb(new T.CylinderGeometry(.092, .092, .16, 12), '#c9ced6', 1.47); pb(new T.CylinderGeometry(.085, .085, .2, 12), '#b8433c', 1.65);
    pc.rotation.set(0, 0, Math.PI / 2 - .001); const pw = new T.Group(); pw.add(pc); pw.position.set(5.6, .14, 1.2); pw.rotation.y = .55; deskS.add(pw); P.pen = pw;
    const rt = canvasTex(1024, 96, (g, w, h) => { g.fillStyle = '#efe3c6'; g.fillRect(0, 0, w, h); g.fillStyle = '#28303c'; for (let i = 0; i < 101; i++) g.fillRect(12 + i * 10, 0, 2, i % 10 ? 20 : 38); g.font = '600 26px Archivo, Arial'; for (let i = 0; i < 10; i++) g.fillText(i, 18 + i * 100, 66); });
    const ru = new T.Mesh(new T.BoxGeometry(5, .07, .47), [0, 0, 1, 0, 0, 0].map(i => new T.MeshStandardMaterial(i ? { map: rt, roughness: .5 } : { color: '#d8c79f' }))); ru.position.set(6.2, .1, -2.9); ru.rotation.y = -.3; ru.castShadow = true; deskS.add(ru); P.rul = ru;
  }
  let RT; const quadS = new T.Scene(), quadC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadM = new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false }); quadS.add(new T.Mesh(new T.PlaneGeometry(2, 2), quadM));

  /* ---------- camera finish: contact shadows, glow, film-like colour ---------- */
  const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', FS = new T.Mesh(new T.PlaneGeometry(2, 2)), fsS = new T.Scene(); FS.frustumCulled = false; fsS.add(FS);
  const PU = { tC: { value: null }, tD: { value: null }, tA: { value: null }, tB: { value: null }, uI: { value: new T.Matrix4() }, uP: { value: new T.Matrix4() }, uR: { value: new T.Vector2() }, uV: { value: new T.Vector2() }, uK: { value: 0 } };
  const pass = (f, o) => new T.ShaderMaterial(Object.assign({ uniforms: PU, vertexShader: VS, fragmentShader: 'varying vec2 u;uniform sampler2D tC,tD,tA,tB;uniform mat4 uI,uP;uniform vec2 uR,uV;uniform float uK;' + f, depthTest: false, depthWrite: false, toneMapped: false }, o));
  const aoM = pass(`vec3 at(vec2 p){vec4 q=uI*vec4(p*2.-1.,texture2D(tD,p).r*2.-1.,1.);return q.xyz/q.w;}
    void main(){float d=texture2D(tD,u).r;if(d>.99999){gl_FragColor=vec4(1.);return;}
      vec3 p=at(u);vec2 e=1./uR;vec3 r=at(u+vec2(e.x,0.))-p,l=p-at(u-vec2(e.x,0.)),t=at(u+vec2(0.,e.y))-p,b=p-at(u-vec2(0.,e.y));
      vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
      float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;
      for(int k=0;k<2;k++){float R=k==0?.55:2.2,q=0.;vec2 sr=vec2(uP[0][0],uP[1][1])*R*.5/-p.z;
        for(int i=0;i<${small ? 6 : 10};i++){float f=(float(i)+.5)/${small ? '6.' : '10.'},a=a0+f*15.7;vec3 v=at(u+vec2(cos(a),sin(a))*sr*f)-p;float vv=dot(v,v),g=max(R*R-vv,0.)/(R*R);q+=g*g*max(dot(v,n)-.02-.0012*-p.z,0.)/(sqrt(vv)+.03);}
        s+=q/${small ? '6.' : '10.'}*(k==0?1.5:1.9);}
      gl_FragColor=vec4(vec3(mix(clamp(1.-s,0.,1.),1.,smoothstep(60.,130.,-p.z))),1.);}`);
  const brM = pass('void main(){vec3 c=texture2D(tC,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.2,l),1.);}');
  const blM = pass('void main(){vec3 s=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)/20.);s+=texture2D(tB,u+uV*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}');
  const finM = pass(`uniform sampler2D tG;
    void main(){vec4 c=texture2D(tC,u);float z=texture2D(tD,u).r,a=0.,w=0.;vec2 e=1./uR;
      for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 o=u+(vec2(float(x),float(y))+.5)*e;float k=1./(1.+4000.*abs(texture2D(tD,o).r-z));a+=texture2D(tA,o).r*k;w+=k;}a/=w;
      vec3 h=c.rgb*mix(vec3(.10,.13,.20),vec3(1.),a)*1.06;h+=texture2D(tG,u).rgb*.32;
      gl_FragColor=vec4(h,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.59,.11));g=mix(vec3(l),g,.93);g=mix(g,g*g*(3.-2.*g),.34);g*=mix(vec3(.965,.985,1.03),vec3(1.03,1.,.95),smoothstep(.1,.8,l));
      vec2 v=u-.5;g*=1.-.42*dot(v,v);g+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor.rgb=g;}`, { uniforms: Object.assign({ tG: { value: null } }, PU), toneMapped: true });
  let rtW, rtA, rtB, rtG;
  function finish() {
    const go = (m, t) => { FS.material = m; R.setRenderTarget(t); R.render(fsS, quadC); };
    R.setRenderTarget(rtW); R.clear(); R.render(scene, cam);
    PU.tC.value = rtW.texture; PU.tD.value = rtW.depthTexture; PU.uI.value.copy(cam.projectionMatrixInverse); PU.uP.value.copy(cam.projectionMatrix); PU.uR.value.set(rtA.width, rtA.height); PU.tA.value = null; go(aoM, rtA);
    go(brM, rtB); PU.tB.value = rtB.texture; PU.uV.value.set(1.6 / rtB.width, 0); go(blM, rtG); PU.tB.value = rtG.texture; PU.uV.value.set(0, 1.6 / rtB.height); go(blM, rtB); PU.tB.value = null;
    PU.tA.value = rtA.texture; finM.uniforms.tG.value = rtB.texture; go(finM, null);
  }

  /* ---------- camera path: angle, height, distance, look-at height for each stage ---------- */
  const KEY = [[27, 11, 31, 5.6], [27, 11, 31, 5.6], [10, 14, 27, 2.6], [-14, 12, 29, 4.8], [-33, 19, 27, 8.2], [-14, 18, 26, 8.6], [12, 13, 27, 7.6], [33, 10, 29, 7.4], [17, 6.4, 28.5, 7], [-10, 4.4, 30, 7.1]];
  const keyAt = p => { const i = clamp(Math.floor(p), 0, 8), t = p - i, g = j => KEY[clamp(j, 0, 9)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); };
  let spin = 0, sharp = 1, W = 1, Hh = 1, cur = 0, draw = 0;
  const cDay = new T.Color('#c3d8e8'), cDusk = new T.Color('#e9bd92'), sDay = new T.Color('#fff0d6'), sDusk = new T.Color('#ffa65c');

  function resize() {
    W = canvas.clientWidth || innerWidth; Hh = canvas.clientHeight || innerHeight; const dpr = Math.min(devicePixelRatio || 1, 1.5) * sharp;
    R.setPixelRatio(dpr); R.setSize(W, Hh, false); const asp = W / Hh; cam.aspect = asp; deskC.aspect = asp;
    cam.fov = asp < 1 ? 50 : 36; 
    // desk framing: paper fills the frame with wood showing at the sides
    const fit = asp < 1 ? 4.4 : 8.05; deskC.position.set(0, fit / Math.tan(Math.PI / 12) / Math.max(asp, .55), 1.2); deskC.lookAt(0, 0, .15); deskC.updateProjectionMatrix();
    const n = asp < 1; P.ham.position.set(n ? -1.6 : -5.6, .06, n ? -4.4 : -2.3 * Math.min(1, 1.7 / asp)); P.ham.scale.setScalar(n ? .62 : 1); P.pen.visible = P.rul.visible = !n; { const f = Math.min(1, 1.7 / asp); P.rul.position.set(-2, .1, -3.25 * f); P.rul.scale.setScalar(.85); P.pen.position.set(-1.95, .14, -1.35 * f); }
    for (const t of [rtW, rtA, rtB, rtG]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }
    { const w = Math.round(W * dpr), h = Math.round(Hh * dpr), H = T.HalfFloatType, q = [Math.ceil(w / 4), Math.ceil(h / 4)]; rtW = new T.WebGLRenderTarget(w, h, { samples: 4, type: H, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) });
      rtA = new T.WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), { depthBuffer: false }); rtB = new T.WebGLRenderTarget(q[0], q[1], { type: H, depthBuffer: false }); rtG = new T.WebGLRenderTarget(q[0], q[1], { type: H, depthBuffer: false }); }
    drawDesk(); LU.uR.value.set(W, Hh); LU.uW.value = small ? .95 : 1.15; set(cur);
  }
  function drawDesk() {
    if (RT) RT.dispose(); const dpr = R.getPixelRatio(); RT = new T.WebGLRenderTarget(W * dpr, Hh * dpr, { samples: 4, type: T.HalfFloatType }); R.setRenderTarget(RT); R.clear(); R.render(deskS, deskC); R.setRenderTarget(null); quadM.map = RT.texture; quadM.needsUpdate = true;
  }

  function set(p, turn = spin) {
    spin = turn;
    cur = p = clamp(p, 0, 9);
    const u = (k, hi, lo = -99) => { U[k].hi.value = hi; U[k].lo.value = lo; }, vis = (ks, v) => ks.forEach(k => { if (meshes[k]) meshes[k].visible = v; });
    // 1 marking out
    P.pegs.set(lin(p, .55, 1.05), ramp(p, 1.45, 1.7)); P.str.set(lin(p, .65, 1.2), ramp(p, 1.45, 1.7));
    // 2 foundations
    u('trench', mix(-9, 9, ramp(p, 1.25, 1.6))); vis(['trench'], p > 1.25 && p < 7.6); u('rebar', mix(-7, 7, ramp(p, 1.4, 1.75))); vis(['rebar'], p > 1.4 && p < 2.6); u('form', mix(-7, 7, ramp(p, 1.35, 1.65))); vis(['form'], p > 1.35 && p < 2.7);
    u('slab', mix(-9, 9, ramp(p, 1.6, 2.05))); vis(['slab'], p > 1.6);
    // 3 walls and scaffold
    const wy = mix(0, 12.8, lin(p, 2.25, 3.2)); u('wall', wy); vis(['wall'], p > 2.25); P.joi.set(lin(p, 2.5, 3.3), 0);
    u('chim', mix(10.5, 17.5, lin(p, 3.3, 3.95))); vis(['chim', 'chimTop', 'pot'], p > 3.3);
    const down = mix(14.2, -.5, ramp(p, 6.3, 6.95)); u('scaf', Math.min(mix(0, 14, lin(p, 2.35, 3.25)), down)); vis(['scaf', 'board', 'banner'], p > 2.35 && p < 6.93);
    // 4 roof timbers, 5 membrane, 6 slate and windows
    P.raf.set(lin(p, 3.3, 4.05), 0); if (p > 6.05) P.raf.m.visible = false; u('felt', mix(11, 15, lin(p, 4.4, 4.9))); vis(['felt'], p > 4.4); P.bat.set(lin(p, 4.75, 5.1), 0); if (p > 6) P.bat.m.visible = false;
    u('slate', mix(11, 15.2, lin(p, 5.3, 5.9))); vis(['slate', 'lead', 'dorm'], p > 5.3); for (const w of P.win) w.set(lin(p, 5.25, 6.05));
    // 7 stucco, worked from the top down as the scaffold is struck
    const st = mix(12.9, -1, ramp(p, 6.25, 7.05)); U.wall.st.value = st; u('trim', 99, st + .2); vis(['trim'], p > 6.25);
    // 8 portico, door, railings, paving
    u('port', mix(0, 6, lin(p, 7.1, 7.75))); vis(['port', 'step', 'door', 'brass'], p > 7.1); P.fan.visible = P.lant.visible = p > 7.55; u('rail', mix(0, 2.5, lin(p, 7.4, 7.9))); vis(['iron', 'railWall'], p > 7.4); u('path', mix(-8, 14, lin(p, 7.3, 7.95))); vis(['path', 'flag'], p > 7.3);
    const c = 1 - ramp(p, 7.1, 7.5); clutter.visible = c > 0 && p > .3; clutter.scale.set(1, Math.max(c, .001), 1);
    // 9 planting and evening light
    u('lawn', mix(-14, 15, ramp(p, 7.8, 8.4))); vis(['lawn'], p > 7.8); const gr = lin(p, 8, 8.8); P.gar.set(gr); P.pot.set(gr); P.trunk.set(gr);
    const d = ramp(p, 8.1, 9); skyU.uD.value = d; scene.fog.color.lerpColors(cDay, cDusk, d); sun.color.lerpColors(sDay, sDusk, d); sun.intensity = mix(3.4, 1.75, d); hemi.intensity = mix(.42, .3, d); scene.environmentIntensity = 1;
    sun.position.set(mix(-30, -21, d), mix(30, 17, d), mix(21, 34, d)); P.sky.material.color.setRGB(1, mix(1, .8, d), mix(1, .72, d));
    const gl = ramp(p, 8.3, 9); M.glass.envMapIntensity = M.nGl.envMapIntensity = mix(1.15, .16, d); M.glass.emissiveIntensity = gl * .85; M.nGl.emissiveIntensity = gl * .4; M.lamp.emissiveIntensity = gl * 3;
    // camera
    const [az, h, dist, ty] = keyAt(p), a = (az + spin * 360) * Math.PI / 180, k = cam.aspect < 1 ? mix(1.0, 1.32, clamp((1 - cam.aspect) / .55)) : Math.max(1.12, 1.5 / cam.aspect);
    cam.position.set(Math.sin(a) * dist * k, h * (k > 1 ? 1 + (k - 1) * .6 : 1), Math.cos(a) * dist * k + 1); cam.lookAt(0, ty, 1);
    // where the house sits on screen. While it is still a drawing it is smaller and moved clear of the words and the title block
    const e = 1 - ramp(p, 1.15, 2.1), wide = W > 820;
    if (wide) { const z = mix(1, .74, e); cam.setViewOffset(W * z, Hh * z, -W * mix(.13, .34, e), -Hh * mix(.01, .11, e), W, Hh); }
    else { const z1 = clamp((Hh - 465) / (.473 * Hh), .55, .88), z = mix(1, z1, e); cam.setViewOffset(W * z, Hh * z, -W * (1 - z) / 2, mix(Hh * .11, .217 * z1 * Hh - 80, e), W, Hh); }
    quadM.opacity = 1 - ramp(p, .3, .75); LU.uO.value = 1 - ramp(p, 1.35, 1.95); LU.uG.value = ramp(p, .3, .8);
  }
  function render() { R.clear(); if (quadM.opacity < 1) finish(); if (quadM.opacity > 0) R.render(quadS, quadC); if (LU.uO.value > 0) { LU.uT.value = draw; R.render(lineS, cam); } }
  // draws the scene a few times out of sight: it gets every material ready, so the first scroll doesn't stutter, and tells how long one picture takes on this device
  function measure() {
    const p0 = cur, s0 = spin, gl = R.getContext(), px = new Uint8Array(4), one = p => { set(p, 0); finish(); R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    for (const p of [2.9, 5.6, 9]) one(p); const t = performance.now(); for (const p of [3.2, 4.6, 6.4, 8.6]) one(p); const ms = (performance.now() - t) / 4; set(p0, s0); render(); return ms;
  }
  function dispose() { R.dispose(); R.forceContextLoss(); }
  resize(); logoReady.then(() => { drawDesk(); });
  return { set, resize, render, measure, dispose, ready: logoReady, lighter() { if (sharp < .65) return; sharp *= .8; resize(); }, get sharp() { return sharp; }, get p() { return cur; }, set draw(v) { draw = v; }, get draw() { return draw; }, info: () => ({ tris: R.info.render.triangles, lines: E.length }) };
}
window.House = { create };
})();

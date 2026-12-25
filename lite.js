/* The light version of the build: the same animation, recorded once as pictures, so phones and
   weaker computers only have to show a picture instead of drawing the whole villa in 3D. */
(function () {
'use strict';
const INTRO = 14, N = 130, TALK = 3, LAST = 12, QUICK = .55, ALL = TALK * QUICK + LAST - TALK;
const SETS = { phone: { w: 648, h: 1296, files: ['build/phone-1.bin'], at: '50% 18%' }, wide: { w: 1500, h: 900, files: ['build/wide-1.bin', 'build/wide-2.bin'], at: '78% 40%' } };
const pick = () => innerWidth / innerHeight < .9 ? 'phone' : 'wide';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function create(canvas) {
  const g = canvas.getContext('2d', { alpha: false }), net = navigator.connection || {}, KEEP = 14;
  const thrifty = net.saveData || /2g|3g/.test(net.effectiveType || ''); // slow or metered line: a quarter of the pictures is enough
  let set = '', run = 0, blobs = [], ready = new Map(), busy = new Set(), want = 0, dir = 1, drawn = -1, draw = 0, stop = null, first, fail;
  const api = { lite: true, onframe: null, onfail: null, sharp: 1, lighter() {}, set() {} };
  const loaded = new Promise((r, j) => { first = r; fail = j; }); loaded.catch(() => {});

  async function load(name) {
    const me = ++run, s = SETS[name]; set = name; if (stop) stop.abort(); stop = new AbortController();
    for (const b of ready.values()) if (b.close) b.close(); ready.clear(); busy.clear(); blobs = []; drawn = -1;
    canvas.width = s.w; canvas.height = s.h; canvas.style.objectFit = 'cover'; canvas.style.objectPosition = s.at;
    let got = 0; const limit = thrifty ? INTRO + 33 : 1e9;
    try {
      for (const f of s.files) {
        const res = await fetch(f, { signal: stop.signal, priority: 'high' }); if (!res.ok) throw new Error(f + ' ' + res.status);
        const rd = res.body.getReader(); let buf = new Uint8Array(1 << 18), a = 0, z = 0;
        for (;;) {
          const { done, value } = await rd.read(); if (me !== run) return; if (done) break;
          if (z + value.length > buf.length) { const n = new Uint8Array(Math.max((z - a + value.length) * 2, 1 << 18)); n.set(buf.subarray(a, z)); z -= a; a = 0; buf = n; }
          buf.set(value, z); z += value.length;
          while (z - a >= 6) {
            const i = buf[a] | buf[a + 1] << 8, len = (buf[a + 2] | buf[a + 3] << 8 | buf[a + 4] << 16 | buf[a + 5] << 24) >>> 0; if (z - a < 6 + len) break;
            blobs[i] = new Blob([buf.slice(a + 6, a + 6 + len)], { type: 'image/webp' }); a += 6 + len; got++; if (Math.abs(i - want) < 9 || got < 3) pump();
          }
          if (got >= limit) { stop.abort(); return; }
        }
      }
    } catch (e) { if (me === run && !got) { fail(e); if (api.onfail) api.onfail(e); } }
  }
  const open = b => window.createImageBitmap ? createImageBitmap(b) : new Promise((r, j) => { const i = new Image(), u = URL.createObjectURL(b); i.onload = () => { URL.revokeObjectURL(u); r(i); }; i.onerror = j; i.src = u; });
  const nearest = i => { for (let d = 0; d < INTRO + N; d++) { if (blobs[i + d * dir]) return i + d * dir; if (blobs[i - d * dir]) return i - d * dir; } return -1; };
  // unpack the picture that is needed now, then the next few in the direction of the scroll
  function pump() {
    const list = []; for (let k = 0; k < 6; k++) { const n = nearest(clamp(want + k * dir, 0, INTRO + N - 2)); if (n >= 0 && !list.includes(n)) list.push(n); }
    for (const i of list) {
      if (busy.size >= 2) return; if (ready.has(i) || busy.has(i)) continue; busy.add(i); const me = run;
      open(blobs[i]).then(b => {
        if (me !== run) { if (b.close) b.close(); return; } busy.delete(i); ready.set(i, b);
        if (ready.size > KEEP) { let far = -1, fd = -1; for (const k of ready.keys()) { const d = Math.abs(k - want); if (d > fd) { fd = d; far = k; } } const o = ready.get(far); ready.delete(far); if (o.close) o.close(); }
        first(); if (api.onframe) api.onframe(); pump();
      }, e => { if (me !== run) return; busy.delete(i); blobs[i] = undefined; if (!ready.size && !blobs.some(Boolean)) { fail(e); if (api.onfail) api.onfail(e); } else pump(); });
    }
  }
  api.at = u => {
    const s = u < TALK ? u * QUICK : u - TALK + TALK * QUICK, n = u < .02 && draw < 1 ? clamp(Math.ceil(draw * INTRO) - 1, 0, INTRO - 1) : INTRO - 1 + Math.round(clamp(s / ALL, 0, 1) * (N - 1));
    if (n !== want) { dir = n > want ? 1 : -1; want = n; } pump();
  };
  api.render = () => {
    let best = -1, bd = 1e9; for (const k of ready.keys()) { const d = Math.abs(k - want); if (d < bd) { bd = d; best = k; } }
    if (best < 0 || best === drawn) return; drawn = best; g.drawImage(ready.get(best), 0, 0);
  };
  api.resize = () => { const n = pick(); if (n !== set) load(n); };
  Object.defineProperty(api, 'draw', { get: () => draw, set: v => { draw = v; } });
  api.ready = loaded; api.stats = () => ({ set, have: blobs.filter(Boolean).length, open: ready.size, want, drawn });
  load(pick()); return api;
}
window.Lite = { create };
})();

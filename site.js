(function () {
'use strict';
const $ = s => document.querySelector(s), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };

/* ---------- words and photos ---------- */
const STAGES = [
  ['The plans'],
  ['We visit', 'and listen', 'Get in touch and we arrange a consultation to talk through your vision, assess your space and give expert advice.'],
  ['A free quote', 'in detail', 'No obligation. You get a detailed estimate, so you know exactly what to expect.'],
  ['A clear plan', 'and timeline', 'You know the timeline before any work starts. We advise on planning permission and help with it if you need it.'],
  ['Marked out', 'on the plot', 'Your plans, pegged out on the ground at full size.'],
  ['Foundations', 'poured', 'Trenches dug, steel laid, concrete in.'],
  ['The walls', 'go up', 'London stock brick, course by course, with the scaffold rising alongside.'],
  ['The roof', 'framed', 'Rafters, hips and dormers cut and fixed in timber.'],
  ['Closed', 'in', 'Breathable membrane and battens over the whole roof.'],
  ['Slated and', 'weather-tight', 'Slate on, leadwork dressed, sash windows in.'],
  ['Stucco', 'and stone', 'Render and mouldings from the top down as the scaffold is struck.'],
  ['Exterior', 'complete', 'Portico, front door, railings and tiled path.'],
  ['The final', 'touches', 'Planting in, lights on, ready to come home to. And we guarantee our work.']
];
const TALK = 3; // steps 1 to 3 happen on paper, before the build starts
const PHASES = [['We visit', 1], ['Free quote', 2], ['Clear plan', 3], ['We build', 4], ['Handover', 12]];
const SERVICES = [
  ['kitchens', 'Kitchens', 'At Golden Hammer, we specialize in fitting and installing kitchens tailored to your style and needs. Whether you prefer a sleek modern layout or a timeless classic design, our experienced team delivers precise craftsmanship, seamless functionality, and attention to every detail, transforming your kitchen into the heart of your home.'],
  ['loft-conversions', 'Loft Conversions', "Maximise your home's potential with a bespoke loft conversion. Whether you're looking for an extra bedroom, office, or living space, Golden Hammer transforms underused lofts into stylish, functional areas, adding both value and comfort to your home with expert planning and precision construction."],
  ['painting-works', 'Painting works', 'From luxurious en-suites to practical family bathrooms, Golden Hammer delivers beautifully designed spaces that combine style with functionality. We handle everything from tiling and fixtures to plumbing and lighting, ensuring a high-quality finish that enhances both comfort and aesthetics.'],
  ['extensions', 'Extensions', 'Expand your living space with a seamless home extension. Whether you need a bigger kitchen, a new living area, or a multi-purpose space, Golden Hammer provides expertly crafted extensions designed to enhance your home’s flow, value, and usability, all while maintaining its unique character.'],
  ['internal-works', 'Internal works', 'Bring your home’s character back to life with Golden Hammer’s expert restoration services. Whether it’s period features, structural repairs, or a full-scale renovation, we preserve and enhance original details while ensuring modern durability, creating a perfect balance between heritage and contemporary living.'],
  ['external-works', 'External Works', 'From driveways and patios to fencing and brickwork, Golden Hammer enhances your home’s exterior with durable, high-quality craftsmanship. Whether it’s improving curb appeal or creating a beautiful outdoor space, our team ensures every detail is built to last and designed to impress.']
];
const PHOTOS = [['roof-timbers', 'Roof timbers and joists going in'], ['kitchen-wide', 'Open-plan kitchen with oak herringbone floor'], ['bathroom', 'Marble-lined bathroom'], ['loft-frame', 'Loft framed in timber'], ['roof-tiles', 'Newly tiled roof with roof windows'], ['site-interior', 'Large interior fit-out in progress']];
const FAQ = [
  ['What area are you based in?', 'We primarily serve London and surrounding areas, but depending on the project, we may be able to travel further. Get in touch to discuss your location and project needs.'],
  ['How long does a typical project take?', 'Project timelines vary depending on the scope of work. A kitchen or bathroom renovation can take a few weeks, while larger projects like extensions or loft conversions may take several months. We provide clear timelines before starting any work.'],
  ['Do you offer free quotes?', 'Yes! We offer free, no-obligation quotes. After an initial consultation, we’ll assess your project needs and provide a detailed estimate so you know exactly what to expect.'],
  ['Will I need planning permission for my project?', 'Some projects, such as extensions and loft conversions, may require planning permission, while others fall under permitted development. We can advise on the necessary permissions and help with the process if needed.'],
  ['Do you provide a guarantee for your work?', 'Absolutely! We stand by the quality of our craftsmanship and offer guarantees on our work to give you peace of mind. Specific warranties may vary depending on the type of project—just ask us for details.'],
  ['Can I stay in my home while the work is being done?', 'It depends on the type of work being carried out. For smaller projects like bathrooms and kitchens, staying at home may be possible with minimal disruption. However, larger renovations and structural work may require temporary accommodation. We’ll discuss this with you before starting.'],
  ['How do I get started with a project?', 'Simply get in touch! We’ll arrange a consultation to discuss your vision, assess your space, and provide expert advice. From there, we’ll give you a quote and a clear plan for moving forward.']
];
const img = (f, alt) => { const i = el('img'); i.src = 'images/' + f; i.alt = alt; return i; };
for (const [id, t, x] of SERVICES) { const a = el('article'), p = el('div', 'ph'), d = el('div', 'tx'), h = el('div', 'tt'); p.append(img(id + '.jpg', t + ' by Golden Hammer')); h.append(img('icon-' + id + '.png', ''), el('h3', '', t)); d.append(h, el('p', '', x)); a.append(p, d); $('#svc').append(a); }
/* photo strip: equal cards gliding along without stopping */
{
  const N = PHOTOS.length, track = $('#track'), strip = $('#strip'), SPEED = 55;
  for (let r = 0; r < 3; r++) PHOTOS.forEach(([f, a]) => { const i = img(f + '.jpg', r ? '' : a); i.draggable = false; if (r) i.setAttribute('aria-hidden', 'true'); track.append(i); });
  const off = matchMedia('(prefers-reduced-motion:reduce)').matches; let coast = 0, x = 0, v = 0, seen = false, grab = null, was = 0, loop = 1;
  const size = () => { loop = track.children[N].offsetLeft - track.children[0].offsetLeft; };
  const run = t => {
    requestAnimationFrame(run); const dt = Math.min(.05, (t - was) / 1000); was = t; if (!seen) return;
    if (grab) { coast *= Math.exp(-dt * 12); x += coast * dt; } // held: glides to a halt and waits
    else { v += ((off ? 0 : SPEED) - v) * (1 - Math.exp(-dt * 2.2)); x += v * dt; } // eases up to speed, and back to it after a swipe
    track.style.transform = `translate3d(${-(((x % loop) + loop) % loop)}px,0,0)`;
  };
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }).observe(strip);
  strip.onpointerdown = e => { grab = { x: e.clientX, t: e.timeStamp }; coast = v; v = 0; strip.classList.add('held'); strip.setPointerCapture(e.pointerId); };
  strip.onpointermove = e => { if (!grab) return; const dx = grab.x - e.clientX; if (!dx) return; coast = 0; const dt = Math.max(1, e.timeStamp - grab.t); x += dx; v = v * .6 + dx / dt * 1000 * .4; grab = { x: e.clientX, t: e.timeStamp }; };
  strip.onpointerup = strip.onpointercancel = e => { if (!grab) return; if (e.timeStamp - grab.t > 90) v = 0; grab = null; strip.classList.remove('held'); v = Math.max(-1800, Math.min(1800, v)); };
  strip.oncontextmenu = e => e.preventDefault(); // a long press on a phone should hold the photos, not open a menu
  addEventListener('resize', size); size(); requestAnimationFrame(run);
}
FAQ.forEach(([q, a], i) => {
  const d = el('div', 'q'), h = el('h3'), b = el('button', '', q), w = el('div', 'a'), n = el('div'), set = v => { d.classList.toggle('open', v); b.setAttribute('aria-expanded', v); };
  b.type = 'button'; w.id = 'a' + i; b.setAttribute('aria-controls', w.id); b.onclick = () => set(!d.classList.contains('open'));
  n.append(el('p', '', a)); w.append(n); h.append(b); d.append(h, w); $('#qa').append(d); set(!i);
});

/* ---------- the scroll build ---------- */
const build = $('#build'), caps = $('#caps'), dots = $('#dots'), LAST = STAGES.length - 1, TAIL = .05; // hold the finished house for the last 5%
const prog = () => Math.min(1, Math.max(0, -build.getBoundingClientRect().top / (build.offsetHeight - innerHeight)));
const QUICK = .55, ALL = TALK * QUICK + LAST - TALK; // the paper steps take about half the scrolling of a building step
const toP = k => { const s = k / (1 - TAIL) * ALL; return Math.min(LAST, s < TALK * QUICK ? s / QUICK : s - TALK * QUICK + TALK); };
const toK = i => (i < TALK ? i * QUICK : i - TALK + TALK * QUICK) / ALL * (1 - TAIL);
STAGES.forEach((s, i) => {
  if (i) { const c = el('div', 'cap'), n = el('p', 'step', `Step ${i} of ${LAST}`), h = el('h2', '', s[0]); h.append(' ', el('em', '', s[1])); c.append(n, h, el('p', '', s[2])); caps.append(c); }
  const li = el('li'), b = el('button'); b.type = 'button'; b.append(el('span', '', i ? s[0] + ' ' + s[1] : s[0])); li.append(b); dots.append(li);
  b.onclick = () => toStage(i);
});
function toStage(i) { scrollTo({ top: build.offsetTop + toK(i) * (build.offsetHeight - innerHeight), behavior: calm ? 'auto' : 'smooth' }); }
const how = $('#how'), phases = PHASES.map(([t, i]) => { const li = el('li'), b = el('button', '', t); b.type = 'button'; b.onclick = () => toStage(i); li.append(b); $('#how ol').append(li); return li; });
const drawAt = u => { if (house.at) { house.at(u); return; } const t = Math.min(1, Math.max(0, (u - .1) / 1.9)); house.set(Math.max(0, u - TALK), t * t * (3 - 2 * t)); }; // the plan turns once across steps 1 and 2, then rests
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, capEls = [...caps.children], btns = [...dots.querySelectorAll('button')], bar = $('#bar i');
let vel = 0, tick = 0, last = 0, slow = 0, busy = 0, held = false, house = null, shown = -1, now = toP(prog()), dirty = true, t0 = 0;
/* Which version of the animation this device gets.
   Live 3D: only computers that look strong, and only if a quick timing on the spot says they keep up.
   Recorded pictures (lite.js): phones, tablets, weak computers, and any computer that turns out to be slow.
   Add ?lite or ?3d to the address to try either one. */
const MEMO = 'gh-lite', remember = () => { try { localStorage.setItem(MEMO, '1'); } catch (e) {} };
function weak() {
  if (/[?&]3d\b/.test(location.search)) return ''; if (/[?&]lite\b/.test(location.search)) return 'asked';
  if (matchMedia('(pointer:coarse)').matches || innerWidth < 700) return 'phone or tablet';
  try { if (localStorage.getItem(MEMO)) return 'was slow last time'; } catch (e) {}
  if ((navigator.deviceMemory || 8) < 8 || (navigator.hardwareConcurrency || 8) <= 4) return 'small computer';
  if ((navigator.connection || {}).saveData) return 'data saver';
  try {
    const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return 'no 3D';
    const x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
    if (/swiftshader|llvmpipe|software|basic render|Intel.{0,24}(HD|UHD|GMA)|Mali|Adreno|PowerVR/i.test(name)) return 'small graphics chip';
  } catch (e) { return 'no 3D'; }
  return '';
}
const script = src => new Promise((r, j) => { const s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = () => j(new Error(src)); document.head.append(s); });
const use = h => { house = h; t0 = 0; dirty = true; busy = slow = 0; held = false; window.__gh.house = h; ui(); };
const plain = () => { house = null; const o = $('#house'), c = o.cloneNode(false); o.replaceWith(c); c.style.cssText = 'background:url(images/share.jpg) 60% 50%/cover'; ui(); }; // nothing works: a still picture of the finished house
let swapping = false;
async function light(why) {
  if (swapping || (house && house.lite)) return; swapping = true; window.__gh.why = why;
  const old = house, was = $('#house'), c = was.cloneNode(false); c.removeAttribute('width'); c.removeAttribute('height'); if (old) { c.style.opacity = 0; was.before(c); } else was.replaceWith(c);
  const l = Lite.create(c); l.onframe = () => { dirty = true; }; l.draw = old ? 1 : 0; const u = now; l.at(u);
  try { await l.ready; if (old) { l.at(now); was.remove(); c.style.opacity = ''; if (old.dispose) old.dispose(); } use(l); } catch (e) { console.warn(e); if (old) c.remove(); else plain(); }
  swapping = false;
}
async function full() {
  await Promise.all([script('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js'), script('logo.js')]); await script('house.js?v=2');
  const h = House.create($('#house'), { debug: /[?&]debug/.test(location.search) }); $('#house').addEventListener('webglcontextlost', () => { if (house === h) light('3D stopped'); });
  await h.ready; let ms = h.measure(); if (ms > 17) { h.lighter(); ms = h.measure(); } window.__gh.ms = ms; use(h);
  if (ms > 17 && !/[?&]3d\b/.test(location.search)) { remember(); light('slow: ' + Math.round(ms) + ' ms a picture'); }
}
function ui() {
  const p = house ? now : toP(prog()), i = Math.min(LAST, Math.max(0, Math.floor(p + .5)));
  bar.style.transform = `scaleX(${p / LAST})`; $('#hint').style.opacity = p < .15 ? 1 : 0; $('header').classList.toggle('solid', build.getBoundingClientRect().bottom < 90);
  if (i !== shown) { shown = i; capEls.forEach((c, j) => c.classList.toggle('on', j === i)); how.classList.toggle('on', i <= TALK); phases.forEach((l, j) => l.classList.toggle('on', i === j + 1)); btns.forEach((b, j) => { b.classList.toggle('on', j === i); b.toggleAttribute('aria-current', j === i); }); }
}
function frame(t) {
  requestAnimationFrame(frame); if (!house) return;
  if (!t0) t0 = t; const goal = toP(prog()), dt = Math.min(.05, (t - tick) / 1000); tick = t;
  if (house.draw < 1) { house.draw = calm || goal > TALK ? 1 : Math.min(1, (t - t0) / 2600); dirty = true; }
  // follow the scroll like a soft spring: it eases in and out, so mouse-wheel steps never show
  if (Math.abs(goal - now) > .0004 || Math.abs(vel) > .002) {
    if (calm) now = goal; else { const w = 7.5, x = Math.exp(-w * dt), c = now - goal, j = (vel + w * c) * dt; now = goal + (c + j) * x; vel = (vel - w * j) * x; }
    dirty = true; ui();
  }
  if (!dirty || build.getBoundingClientRect().bottom < 0) { held = false; return; }
  drawAt(now); house.render(); dirty = false;
  // still watching while people scroll: if pictures keep coming late, move to the recorded version for good
  const gap = t - last; last = t; if (held && !house.lite && gap < 3000 && house.draw >= 1) { busy++; if (gap > 26) slow++; if (busy >= 30) { if (slow > 15 && !/[?&]3d\b/.test(location.search)) { remember(); light('slow while scrolling'); } busy = slow = 0; } } held = true;
}
addEventListener('scroll', ui, { passive: true });
let rw = innerWidth, rh = innerHeight;
addEventListener('resize', () => { ui(); if (!house || (innerWidth === rw && Math.abs(innerHeight - rh) < 130 && innerWidth < 820)) return; rw = innerWidth; rh = innerHeight; house.resize(); dirty = true; });
window.__gh = { house, jump: p => { now = p; if (house) { house.draw = 1; drawAt(p); house.render(); } } };
ui(); requestAnimationFrame(frame); { const why = weak(); if (why) light(why); else full().catch(e => { console.warn(e); light('3D would not start'); }); }

/* ---------- photos: all load straight away, and any that fails is asked for again ---------- */
document.querySelectorAll('img').forEach(i => {
  const src = i.getAttribute('src'); let n = 0;
  const again = () => { if (n++ < 4) setTimeout(() => { i.src = src + '?r=' + n; }, 500 * n); };
  i.addEventListener('error', again); if (i.complete && !i.naturalWidth) again();
});

/* ---------- phone menu ---------- */
const burger = $('#burger'), menu = $('#menu'), openMenu = v => { menu.classList.toggle('open', v); burger.setAttribute('aria-expanded', v); };
burger.onclick = () => openMenu(!menu.classList.contains('open'));
menu.addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { openMenu(false); burger.focus(); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('header')) openMenu(false); });

/* ---------- fades: things rise in as they arrive and fade away as they leave ---------- */
if (!calm) {
  const add = (sel, gap = 0, cls) => document.querySelectorAll(sel).forEach((e, i) => { e.classList.add('fx'); if (cls) e.classList.add(cls); if (gap) e.style.setProperty('--d', (i % (gap > .1 ? 3 : 9)) * gap + 's'); eye.observe(e); });
  const eye = new IntersectionObserver(list => list.forEach(({ target: e, isIntersecting: on, boundingClientRect: b }) => {
    if (!on) e.classList.toggle('up', b.top + b.height / 2 < innerHeight / 2);
    e.classList.toggle('in', on);
  }), { rootMargin: '-9% 0px -9% 0px' });
  add('#about h2,#about p', .09); add('.pic'); add('.cert .say>*', .09); add('#stats .three>div'); add('.head>*', .1); add('#svc article', .12); add('#strip');
  add('.stick'); add('#qa .q', .06); add('#contact .two>div>*', .1); add('#form>label,#form>input,#form>textarea', .04);
  // the three big numbers count up from 1 each time they come into view
  document.querySelectorAll('#stats b').forEach((b, n) => {
    const full = b.textContent, end = parseInt(full.replace(/\D/g, ''), 10), tail = full.replace(/[\d,]/g, ''); let run = 0;
    const show = v => { b.textContent = v.toLocaleString('en-GB') + tail; }; show(1);
    new IntersectionObserver(l => {
      const me = ++run; if (!l[l.length - 1].isIntersecting) { show(1); return; }
      const t0 = performance.now() + n * 70, tick = t => { if (me !== run) return; const k = Math.min(1, Math.max(0, (t - t0) / 1300)), e = 1 - Math.pow(1 - k, 3); show(Math.round(1 + (end - 1) * e)); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px -4% 0px' }).observe(b);
  });
}
/* ---------- buttons go down when pressed, long enough to see even on a quick tap ---------- */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button,.btn,#menu a'); if (!b) return; const t = e.timeStamp; b.classList.add('down');
  const up = u => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setTimeout(() => b.classList.remove('down'), Math.max(0, 170 - (u.timeStamp - t))); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

/* ---------- contact form: sends the message straight to the inbox through web3forms.com ---------- */
const FORM_KEY = 'c851e30e-2195-41e4-904a-700844dc8de3'; // public code tied to the inbox that receives the messages, not a password
$('#form').addEventListener('submit', async e => {
  e.preventDefault(); const form = e.target, note = $('#sent'), b = form.querySelector('.btn'), f = new FormData(form); if (b.disabled) return;
  const say = (t, bad) => { note.textContent = t; note.classList.toggle('bad', !!bad); };
  const data = { access_key: FORM_KEY, subject: 'Website enquiry from ' + f.get('name'), from_name: 'Golden Hammer website', name: f.get('name'), email: f.get('email'), replyto: f.get('email'), phone: f.get('phone') || '-', message: f.get('message'), botcheck: !!f.get('botcheck') };
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), 20000), words = b.textContent; b.disabled = true; b.textContent = 'Sending…'; say('');
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: stop.signal });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.success) throw new Error(j.message || r.status);
    form.reset(); say('Thank you, your message has been sent. We’ll get back to you soon.');
  } catch (err) { console.warn(err); say('Sorry, your message didn’t go through. Please try again, email goldenhammerltd.uk@gmail.com or call 07830 264102.', true); }
  clearTimeout(late); b.disabled = false; b.textContent = words;
});

/* keeps a half-written message if the preview page reloads */
const hot = window.claude && window.claude.hot, ids = ['f-name', 'f-email', 'f-phone', 'f-msg'];
if (hot && hot.snapshot) hot.snapshot(() => ({ f: ids.map(i => document.getElementById(i).value) }));
if (hot && hot.ready) hot.ready(d => { if (d && d.f) ids.forEach((i, n) => { document.getElementById(i).value = d.f[n] || ''; }); });
})();

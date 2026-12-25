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
const drawAt = u => { const t = Math.min(1, Math.max(0, (u - .1) / 1.9)); house.set(Math.max(0, u - TALK), t * t * (3 - 2 * t)); }; // the plan turns once across steps 1 and 2, then rests
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, capEls = [...caps.children], btns = [...dots.querySelectorAll('button')], bar = $('#bar i');
let vel = 0, tick = 0, last = 0, slow = 0, busy = 0, house = null, shown = -1, now = toP(prog()), dirty = true, t0 = 0;
try { house = window.House && House.create($('#house'), { debug: /[?&]debug/.test(location.search) }); } catch (e) { console.error(e); }
if (!house) { $('#nogl').hidden = false; }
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
  if (!dirty || build.getBoundingClientRect().bottom < 0) return;
  drawAt(now); house.render(); dirty = false;
  // on slower computers, draw at a lower resolution so scrolling stays smooth
  const gap = t - last; last = t; if (gap < 200 && house.draw >= 1) { busy++; if (gap > 26) slow++; if (busy >= 40) { if (slow > 26) house.lighter(); busy = slow = 0; } }
}
addEventListener('scroll', ui, { passive: true });
let rw = innerWidth, rh = innerHeight;
addEventListener('resize', () => { ui(); if (!house || (innerWidth === rw && Math.abs(innerHeight - rh) < 130 && innerWidth < 820)) return; rw = innerWidth; rh = innerHeight; house.resize(); dirty = true; });
if (house) house.ready.then(() => { dirty = true; }); ui(); requestAnimationFrame(frame); window.__gh = { house, jump: p => { now = p; if (house) { house.draw = 1; house.set(p, 0); house.render(); } } };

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
  add('#about h2,#about p', .09); add('.pic'); add('.cert .say>*', .09); add('#stats .three>div', .14); add('.head>*', .1); add('#svc article', .12); add('#strip');
  add('.stick'); add('#qa .q', .06); add('#contact .two>div>*', .1); add('#form>label,#form>input,#form>textarea', .04);
  // the three big numbers count up from 1 each time they come into view
  document.querySelectorAll('#stats b').forEach((b, n) => {
    const full = b.textContent, end = parseInt(full.replace(/\D/g, ''), 10), tail = full.replace(/[\d,]/g, ''); let run = 0;
    const show = v => { b.textContent = v.toLocaleString('en-GB') + tail; }; show(1);
    new IntersectionObserver(l => {
      const me = ++run; if (!l[l.length - 1].isIntersecting) { show(1); return; }
      const t0 = performance.now() + 350 + n * 200, tick = t => { if (me !== run) return; const k = Math.min(1, Math.max(0, (t - t0) / 2600)), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; show(Math.round(1 + (end - 1) * e)); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px -8% 0px' }).observe(b);
  });
}
/* ---------- buttons go down when pressed, long enough to see even on a quick tap ---------- */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button,.btn'); if (!b) return; const t = e.timeStamp; b.classList.add('down');
  const up = u => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); setTimeout(() => b.classList.remove('down'), Math.max(0, 170 - (u.timeStamp - t))); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

/* ---------- contact form: opens the visitor's email app with the message filled in ---------- */
$('#form').addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(e.target), body = `Name: ${f.get('name')}\nEmail: ${f.get('email')}\nPhone: ${f.get('phone') || '-'}\n\n${f.get('message')}`;
  location.href = 'mailto:goldenhammerltd.uk@gmail.com?subject=' + encodeURIComponent('Website enquiry from ' + f.get('name')) + '&body=' + encodeURIComponent(body);
  $('#sent').textContent = 'Your email app should open with the message ready to send. If it doesn’t, email goldenhammerltd.uk@gmail.com.';
});

/* keeps a half-written message if the preview page reloads */
const hot = window.claude && window.claude.hot, ids = ['f-name', 'f-email', 'f-phone', 'f-msg'];
if (hot && hot.snapshot) hot.snapshot(() => ({ f: ids.map(i => document.getElementById(i).value) }));
if (hot && hot.ready) hot.ready(d => { if (d && d.f) ids.forEach((i, n) => { document.getElementById(i).value = d.f[n] || ''; }); });
})();

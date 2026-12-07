// AI Club
// Sparky is the full flame icon (icon 2c). It is built from the official path data in
// brand/.../icon/svg/ai-club-icon-2c-pink.svg, copied below unchanged except for one thing:
// the two eye pixels are taken out of the path and drawn separately, so they can move and blink.
// Accessories and z's are separate overlays drawn on top. Only brandbook colours.

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SVGNS = 'http://www.w3.org/2000/svg';

/* ================= official icon data (16 x 16 grid) ================= */

const ICON = 'M2 0h12v1h-12zM1 1h7v1h-7zM9 1h6v1h-6zM0 2h8v1h-8zM10 2h6v1h-6zM0 3h7v1h-7zM10 3h2v1h-2zM13 3h3v1h-3zM0 4h7v1h-7zM10 4h1v1h-1zM13 4h3v1h-3zM0 5h3v1h-3zM4 5h2v1h-2zM13 5h3v1h-3zM0 6h3v1h-3zM5 6h1v1h-1zM13 6h3v1h-3zM0 7h3v1h-3zM14 7h2v1h-2zM0 8h2v1h-2zM14 8h2v1h-2zM0 9h2v1h-2zM14 9h2v1h-2zM0 10h2v1h-2zM5 10h1v1h-1zM10 10h1v1h-1zM14 10h2v1h-2zM0 11h2v1h-2zM5 11h1v1h-1zM10 11h1v1h-1zM14 11h2v1h-2zM0 12h3v1h-3zM13 12h3v1h-3zM0 13h4v1h-4zM12 13h4v1h-4zM1 14h14v1h-14zM2 15h12v1h-12z';
// same path without the eye pixels
const ICON_NO_EYES = ICON.replace('M5 10h1v1h-1zM10 10h1v1h-1z', '').replace('M5 11h1v1h-1zM10 11h1v1h-1z', '');

// eyes: [x, y, w, h] relative to each eye's anchor (the official eye pixels)
const EYES = {
  open: { at: [[5, 10], [10, 10]], px: [[0, 0, 1, 2]] },
  closed: { at: [[5, 10], [10, 10]], px: [[-1, 1, 3, 1]] }
};

// room around the icon for accessories (keeps more than the 2-pixel clear space)
const VIEWBOX = '-3 -6 22 24';

/* ================= colours (brandbook only) ================= */

const C = { night: '#141216', surface: '#1F1B22', cream: '#F3EEE7', pink: '#F2709C', deep: '#B83A66', sage: '#C5D3BD' };
const BODY_COLOR = { pink: C.pink, 'deep-pink': C.deep, cream: C.cream, sage: C.sage };
// accessory colours that stay visible on each body: a = main, b = detail
const ACC_COLOR = {
  pink: { a: C.cream, b: C.sage },
  'deep-pink': { a: C.night, b: C.pink },
  cream: { a: C.pink, b: C.sage },
  sage: { a: C.cream, b: C.pink }
};

/* ================= accessories: pixel overlays in the icon's 16 x 16 grid ================= */

const ACC = {
  none: [],
  glasses: [
    ['a', 3, 8, 5, 1], ['a', 3, 12, 5, 1], ['a', 3, 9, 1, 3], ['a', 7, 9, 1, 3],
    ['a', 8, 8, 5, 1], ['a', 8, 12, 5, 1], ['a', 8, 9, 1, 3], ['a', 12, 9, 1, 3],
    ['a', 1, 9, 2, 1], ['a', 13, 9, 2, 1]
  ],
  headphones: [
    ['a', 3, -2, 10, 1], ['a', 2, -1, 1, 1], ['a', 13, -1, 1, 1], ['a', 1, 0, 1, 5], ['a', 14, 0, 1, 5],
    ['a', -2, 5, 3, 6], ['a', 15, 5, 3, 6], ['b', -1, 6, 1, 4], ['b', 16, 6, 1, 4]
  ],
  cap: [
    ['a', 3, -3, 10, 1], ['a', 2, -2, 12, 2], ['a', 2, 0, 16, 1], ['b', 7, -4, 2, 1]
  ],
  beanie: [
    ['b', 4, -4, 8, 1], ['b', 3, -3, 10, 2], ['a', 2, -1, 12, 2], ['a', 7, -6, 2, 2]
  ],
  antenna: [
    ['a', 12, -3, 1, 3], ['b', 11, -5, 3, 2]
  ]
};

// a "Z", 3 x 3 pixels
const ZPX = [[0, 0, 3, 1], [1, 1, 1, 1], [0, 2, 3, 1]];

/* ================= renderer ================= */

function el(name, attrs) {
  const n = document.createElementNS(SVGNS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}
function rects(group, list, fill) {
  list.forEach(function (r) { group.appendChild(el('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: fill })); });
}

const sparkies = [];

function makeSparky(box) {
  const pose = box.dataset.pose || 'rest';
  const s = {
    box: box, pose: pose,
    color: box.dataset.color || 'pink',
    extra: box.dataset.extra || 'none',
    eyes: pose === 'sleep' ? 'closed' : 'open',
    dx: 0, dy: 0, blink: false, visible: true
  };
  const svg = el('svg', { viewBox: VIEWBOX, 'shape-rendering': 'crispEdges', 'aria-hidden': 'true', overflow: 'visible', class: 'sparky-svg' });
  s.body = el('path', { d: ICON_NO_EYES });
  s.eyeGroup = el('g', {});
  s.acc = el('g', {});
  svg.append(s.body, s.eyeGroup, s.acc);
  if (pose === 'sleep') {
    const z = el('g', { class: 'zs' });
    [[15, -3, 0], [17, -7, 1]].forEach(function (p) {
      const g = el('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ')' });
      const inner = el('g', { class: 'z z' + p[2] });
      rects(inner, ZPX, C.cream);
      g.appendChild(inner);
      z.appendChild(g);
    });
    svg.appendChild(z);
  }
  s.svg = svg;
  box.replaceChildren(svg);
  sparkies.push(s);
  paint(s);
  return s;
}

function paint(s) {
  const fill = BODY_COLOR[s.color] || C.pink;
  s.body.setAttribute('fill', fill);
  // eyes are the same colour as the icon, like in the official file
  s.eyeGroup.replaceChildren();
  if (!s.blink) {
    const shape = EYES[s.eyes];
    const dx = s.eyes === 'closed' ? 0 : s.dx, dy = s.eyes === 'closed' ? 0 : s.dy;
    shape.at.forEach(function (a) {
      rects(s.eyeGroup, shape.px.map(function (p) { return [a[0] + p[0] + dx, a[1] + p[1] + dy, p[2], p[3]]; }), fill);
    });
  }
  // accessory
  s.acc.replaceChildren();
  const col = ACC_COLOR[s.color] || ACC_COLOR.pink;
  (ACC[s.extra] || []).forEach(function (r) {
    s.acc.appendChild(el('rect', { x: r[1], y: r[2], width: r[3], height: r[4], fill: col[r[0]] }));
  });
  if (s.pose === 'sleep') s.svg.querySelectorAll('.zs rect').forEach(function (r) { r.setAttribute('fill', s.box.closest('.tile-cream') ? C.night : C.cream); });
}

document.querySelectorAll('.sparky').forEach(makeSparky);

/* ================= motion: gaze and blink ================= */

// pause Sparkies that are off screen
const seen = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) { const s = sparkies.find(function (x) { return x.box === e.target; }); if (s) s.visible = e.isIntersecting; });
});
sparkies.forEach(function (s) { seen.observe(s.box); });

if (!still) {
  // eyes follow the cursor, one pixel left, right or up
  let pointer = null, pending = false;
  window.addEventListener('pointermove', function (e) {
    pointer = e;
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      sparkies.forEach(function (s) {
        if (!s.visible || s.eyes === 'closed') return;
        const r = s.svg.getBoundingClientRect();
        // eye centre in the viewBox: x 8, y 11 (viewBox starts at -3, -6 and is 22 x 24)
        const cx = r.left + r.width * (8 + 3) / 22, cy = r.top + r.height * (11 + 6) / 24;
        const ox = pointer.clientX - cx, oy = pointer.clientY - cy;
        const dx = Math.abs(ox) < r.width * 0.2 ? 0 : Math.sign(ox);
        const dy = oy < -r.height * 0.5 ? -1 : 0;
        if (dx !== s.dx || dy !== s.dy) { s.dx = dx; s.dy = dy; paint(s); }
      });
    });
  }, { passive: true });

  // blink every few seconds, each Sparky on its own rhythm
  sparkies.forEach(function (s) {
    if (s.eyes === 'closed') return;
    (function later() {
      setTimeout(function () {
        if (s.visible && !document.hidden) {
          s.blink = true; paint(s);
          setTimeout(function () { s.blink = false; paint(s); }, 140);
        }
        later();
      }, 2500 + Math.random() * 4000);
    })();
  });
}

/* ================= embers: loose pixels rising beside Sparky, like on the posters ================= */
// Any element with data-embers="N" gets N embers, sized to one Sparky pixel.
function makeEmbers(box) {
  const n = parseInt(box.dataset.embers, 10) || 0;
  const art = box.querySelector('svg, img');
  box.querySelectorAll('.ember').forEach(function (e) { e.remove(); });
  if (!art) return;
  const b = box.getBoundingClientRect(), a = art.getBoundingClientRect();
  const left = a.left - b.left, w = a.width;
  const px = Math.max(3, Math.round(w / 22));
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i');
    e.className = 'ember';
    e.setAttribute('aria-hidden', 'true');
    const side = i % 2 ? 1 : -1;
    const gap = px * (1 + Math.random() * 3);
    const x = side < 0 ? left - gap - px : left + w + gap;
    e.style.setProperty('--x', x.toFixed(0) + 'px');
    e.style.setProperty('--y', (25 + Math.random() * 45) + '%');
    e.style.setProperty('--s', (px * (Math.random() < 0.3 ? 1 : 0.6)).toFixed(1) + 'px');
    e.style.setProperty('--rise', (px * (6 + Math.random() * 8)).toFixed(0) + 'px');
    e.style.setProperty('--d', (2.2 + Math.random() * 2.6).toFixed(2) + 's');
    e.style.setProperty('--delay', (-Math.random() * 4).toFixed(2) + 's');
    if (Math.random() < 0.35) e.style.setProperty('--c', 'var(--aic-pink-deep)');
    box.appendChild(e);
  }
}
function allEmbers() { document.querySelectorAll('[data-embers]').forEach(makeEmbers); }
allEmbers();
let emberTimer = null;
window.addEventListener('resize', function () { clearTimeout(emberTimer); emberTimer = setTimeout(allEmbers, 200); });
window.addEventListener('load', allEmbers);

/* ================= join form (preview: nothing is sent) ================= */
(function () {
  const form = document.getElementById('join-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const caption = document.getElementById('maker-name');
  const tile = document.getElementById('maker-tile');
  const mine = sparkies.find(function (s) { return s.box.id === 'maker'; });
  const checks = {
    name: function (v) { return v.trim().length > 1; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
    study: function (v) { return v.trim().length > 1; }
  };

  function validate(input) {
    const ok = checks[input.name](input.value);
    input.closest('.field').classList.toggle('bad', !ok);
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (ok) input.removeAttribute('aria-describedby'); else input.setAttribute('aria-describedby', 'e-' + input.name);
    return ok;
  }

  // make your own Sparky: colour and something to wear. Deep pink goes on cream, as in the brandbook.
  function updateSparky() {
    if (!mine) return;
    mine.color = form.elements.color.value;
    mine.extra = form.elements.extra.value;
    const cream = mine.color === 'deep-pink';
    tile.classList.toggle('tile-cream', cream);
    tile.style.setProperty('--ember', cream ? 'var(--aic-pink-deep)' : BODY_COLOR[mine.color]);
    paint(mine);
    const what = mine.extra === 'none' ? '' : ', wearing ' + mine.extra;
    mine.box.setAttribute('aria-label', 'Your Sparky, ' + mine.color.replace('-', ' ') + what);
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'color' || e.target.name === 'extra') updateSparky(); });
  form.elements.name.addEventListener('input', function () {
    const first = form.elements.name.value.trim().split(/\s+/)[0];
    caption.textContent = first ? first + '’s Sparky' : 'Your Sparky';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let firstBad = null;
    Object.keys(checks).forEach(function (k) { const input = form.elements[k]; if (!validate(input) && !firstBad) firstBad = input; });
    if (firstBad) { status.textContent = ''; firstBad.focus(); return; }
    const first = form.elements.name.value.trim().split(/\s+/)[0];
    status.textContent = 'Thanks, ' + first + '. This is a preview, so nothing was sent. Joining opens soon.';
    celebrate();
  });

  form.addEventListener('input', function (e) {
    if (checks[e.target.name] && e.target.closest('.field').classList.contains('bad')) validate(e.target);
  });

  // a jump and a burst of pixel confetti in brand colours
  function celebrate() {
    if (still) return;
    tile.classList.remove('jump'); void tile.offsetWidth; tile.classList.add('jump');
    const box = document.getElementById('join');
    const c = document.createElement('canvas');
    c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
    box.appendChild(c);
    const r = box.getBoundingClientRect(), t = tile.getBoundingClientRect();
    c.width = r.width; c.height = r.height;
    const ctx = c.getContext('2d');
    const cols = [C.pink, C.deep, C.sage, C.night];
    const ox = t.left - r.left + t.width / 2, oy = t.top - r.top + t.height / 3;
    const bits = [];
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
      bits.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, s: 6 + Math.round(Math.random() * 6), c: cols[i % cols.length] });
    }
    let n = 0;
    (function step() {
      ctx.clearRect(0, 0, c.width, c.height);
      bits.forEach(function (b) {
        b.vy += 0.45; b.vx *= 0.985; b.x += b.vx; b.y += b.vy;
        ctx.fillStyle = b.c; ctx.fillRect(Math.round(b.x / 6) * 6, Math.round(b.y / 6) * 6, b.s, b.s);
      });
      if (++n < 110) requestAnimationFrame(step); else c.remove();
    })();
  }
})();

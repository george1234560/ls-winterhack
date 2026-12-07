// La Salle AI Club
// Every flame on the page is drawn from the same 16x16 pixel logo.

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= pixel flame renderer ================= */

const COLORS = { pink: '#FF4F8B', ember: '#FFB547', sky: '#5CE1E6', lilac: '#B69CFF', snow: '#F2F0F5', lime: '#C6F36B' };
const CREAM = '#F2F0F5', EMBER = '#FFB547', LILAC = '#B69CFF', EMPTY = '#221E42';

// # = body colour, . = the flame (dark). Rows 7 to 15 never change.
const BODY = [
  '###..........###',
  '##............##',
  '##............##',
  '##............##',
  '##............##',
  '###..........###',
  '####........####',
  '.##############.',
  '..############..'
];
const TOPS = [
  ['..############..', '.#######.######.', '########..######', '#######...##.###', '#######...#..###', '###.##.......###', '###..#.......###'],
  ['..############..', '.######.#######.', '#######..#######', '######...#.#####', '######...#..####', '###.#........###', '###..........###'],
  ['..############..', '.########.#####.', '########...#####', '########...#.###', '#######....#.###', '###.##.......###', '###..#.......###']
];
const FLICKER = [0, 1, 0, 2];

// accessories, in a 20x20 grid where the flame sits at x 2, y 3
function extraCells(extra, eye) {
  const c = [];
  const row = function (y, x1, x2, col) { for (let x = x1; x <= x2; x++) c.push([x, y, col]); };
  if (extra === 'cap') {
    row(0, 7, 12, CREAM); row(1, 5, 14, CREAM); row(2, 4, 15, CREAM); row(3, 4, 15, CREAM); row(3, 0, 3, CREAM);
  } else if (extra === 'beanie') {
    row(0, 9, 10, CREAM); row(1, 6, 13, LILAC); row(2, 5, 14, LILAC); row(3, 4, 15, LILAC); row(4, 3, 16, CREAM);
  } else if (extra === 'headphones') {
    row(1, 5, 14, CREAM); c.push([3, 2, CREAM], [4, 2, CREAM], [15, 2, CREAM], [16, 2, CREAM]);
    for (let y = 3; y <= 8; y++) c.push([2, y, CREAM], [17, y, CREAM]);
    for (let y = 9; y <= 14; y++) { row(y, 0, 2, CREAM); row(y, 17, 19, CREAM); }
  } else if (extra === 'glasses') {
    const dx = eye.x;
    [7, 12].forEach(function (ex) {
      const x = ex + dx;
      row(12, x - 1, x + 1, CREAM); row(15, x - 1, x + 1, CREAM);
      c.push([x - 1, 13, CREAM], [x - 1, 14, CREAM], [x + 1, 13, CREAM], [x + 1, 14, CREAM]);
    });
    row(13, 9 + dx, 10 + dx, CREAM); row(13, 4 + dx, 5 + dx, CREAM); row(13, 14 + dx, 15 + dx, CREAM);
  } else if (extra === 'antenna') {
    row(0, 9, 10, EMBER); row(1, 9, 10, EMBER); c.push([9, 2, CREAM]);
  }
  return c;
}

/* A scene is one canvas with a grid of cells.
   opts: cols, rows, ox, oy (where the flame sits), color, extra, eyes ('open' | 'closed'),
         lookX/lookY (fixed gaze) or follow: true (looks at the pointer), flicker: true, paint (extra drawing) */
const scenes = [];

function makeScene(canvas, opts) {
  const s = Object.assign({ cols: 16, rows: 16, ox: 0, oy: 0, color: COLORS.pink, extra: 'none', eyes: 'open',
    lookX: 0, lookY: 0, follow: false, flicker: false, frame: 0, blink: false, visible: true, t: 0 }, opts);
  s.canvas = canvas; s.ctx = canvas.getContext('2d');
  scenes.push(s);
  fit(s); draw(s);
  return s;
}

function fit(s) {
  const r = s.canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(r.width * dpr), h = Math.round(w * s.rows / s.cols);
  if (w > 0 && (s.canvas.width !== w || s.canvas.height !== h)) { s.canvas.width = w; s.canvas.height = h; }
}

function draw(s) {
  const ctx = s.ctx, cell = s.canvas.width / s.cols, gap = cell < 9 ? 0 : Math.max(1, Math.round(cell * 0.08));
  const px = function (x, y, col, alpha) {
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x * cell) + gap / 2, Math.round(y * cell) + gap / 2, Math.ceil(cell) - gap, Math.ceil(cell) - gap);
    ctx.globalAlpha = 1;
  };
  ctx.clearRect(0, 0, s.canvas.width, s.canvas.height);
  if (s.paintBehind) s.paintBehind(px, s);

  const rows = TOPS[FLICKER[s.frame % FLICKER.length]].concat(BODY);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const on = rows[y][x] === '#';
      if (!on && (x < 2 || x > 13) && (y === 0 || y === 15 || ((y === 1 || y === 14) && (x === 0 || x === 15)))) continue;
      px(s.ox + x, s.oy + y, on ? s.color : EMPTY);
    }
  }
  // eyes
  const lx = s.lookX, ly = s.lookY;
  [5, 10].forEach(function (ex) {
    const x = s.ox + ex + lx, y = s.oy + 10 + ly;
    if (s.eyes === 'closed') { px(x - (ex === 5 ? 1 : 0), y + 1, s.color); px(x + (ex === 5 ? 0 : 1), y + 1, s.color); }
    else { if (!s.blink) px(x, y, s.color); px(x, y + 1, s.color); }
  });
  // accessory (its grid has the flame at 2,3)
  if (s.extra && s.extra !== 'none') {
    extraCells(s.extra, { x: lx }).forEach(function (c) { px(s.ox - 2 + c[0], s.oy - 3 + c[1], c[2]); });
  }
  if (s.paint) s.paint(px, s);
}

/* --- shared motion: gaze, flicker, blinking, only for scenes on screen --- */
const seen = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) { const s = scenes.find(function (x) { return x.canvas === e.target; }); if (s) s.visible = e.isIntersecting; });
});

let pointer = null, pending = false;
function lookAtPointer() {
  pending = false;
  scenes.forEach(function (s) {
    if (!s.follow || !s.visible || !pointer) return;
    const r = s.canvas.getBoundingClientRect();
    const cx = r.left + (s.ox + 8) / s.cols * r.width, cy = r.top + (s.oy + 8) / s.rows * r.height;
    const dx = pointer.x - cx, dy = pointer.y - cy, size = r.width * 16 / s.cols;
    const nx = Math.abs(dx) < size * 0.2 ? 0 : Math.sign(dx);
    const ny = dy < -size * 0.45 ? -1 : 0;
    if (nx !== s.lookX || ny !== s.lookY) { s.lookX = nx; s.lookY = ny; draw(s); }
  });
}

function startMotion() {
  scenes.forEach(function (s) { seen.observe(s.canvas); });
  window.addEventListener('resize', function () { scenes.forEach(function (s) { fit(s); draw(s); }); });
  if (still) return;
  window.addEventListener('pointermove', function (e) {
    pointer = { x: e.clientX, y: e.clientY };
    if (!pending) { pending = true; requestAnimationFrame(lookAtPointer); }
  }, { passive: true });
  // 4 frames a second
  setInterval(function () {
    scenes.forEach(function (s) {
      if (!s.visible) return;
      s.t++;
      if (s.flicker) s.frame++;
      if (s.flicker || s.animate) draw(s);
    });
  }, 250);
  // blinking, a different rhythm for each flame
  scenes.forEach(function (s) {
    if (!s.follow) return;
    (function later() {
      setTimeout(function () {
        if (s.visible && s.eyes === 'open') { s.blink = true; draw(s); setTimeout(function () { s.blink = false; draw(s); }, 140); }
        later();
      }, 2500 + Math.random() * 4000);
    })();
  });
}

/* ================= the flames on the page ================= */

// hero: the logo itself
const hero = document.getElementById('mascot');
if (hero) makeScene(hero, { follow: true, flicker: true });

// WinterHack: the flame shines a torch on a dark building, and only the windows in the beam light up
const torch = document.getElementById('torch');
if (torch) {
  let seed = 11;
  const rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const generator = [];
  for (let i = 0; i < 60; i++) generator.push(rnd() < 0.08);
  const inBeam = function (x, y) {
    if (x < 22) return false;
    const spread = 1 + (x - 22) * 0.22;
    return y >= 14.5 - spread && y <= 16.5 + spread;
  };
  makeScene(torch, {
    cols: 58, rows: 22, ox: 0, oy: 4, lookX: 1,
    paintBehind: function (px) {
      // the beam
      for (let x = 22; x < 58; x++) for (let y = 0; y < 22; y++) if (inBeam(x, y)) px(x, y, '#FFE3A8', 0.07 + 0.05 * (1 - (x - 22) / 36));
      // building: windows two cells wide, three tall
      let i = 0;
      for (let wy = 1; wy + 3 <= 21; wy += 5) {
        for (let wx = 32; wx + 2 <= 57; wx += 4) {
          const lit = inBeam(wx + 1, wy + 1) || generator[i++];
          for (let x = wx; x < wx + 2; x++) for (let y = wy; y < wy + 3; y++) px(x, y, lit ? EMBER : '#2C2752');
        }
      }
    },
    paint: function (px) {
      // the torch in its hand
      for (let x = 16; x <= 19; x++) { px(x, 15, CREAM); px(x, 16, CREAM); }
      for (let y = 13; y <= 18; y++) { px(20, y, CREAM); px(21, y, CREAM); }
    }
  });
}

// Workshops: asleep until there are dates
const sleepy = document.getElementById('sleepy');
if (sleepy) {
  const Z = ['####', '..#.', '.#..', '####'];
  makeScene(sleepy, {
    cols: 26, rows: 22, ox: 0, oy: 5, eyes: 'closed', animate: true,
    paint: function (px, s) {
      // two z's float up and fade, one after the other
      [[17, 0], [21, 4]].forEach(function (z, k) {
        const phase = still ? 2 : (s.t + k * 6) % 12;
        const lift = Math.floor(phase / 3);
        const alpha = still ? 1 : Math.max(0, 1 - phase / 12);
        Z.forEach(function (r, y) { for (let x = 0; x < 4; x++) if (r[x] === '#') px(z[0] + x, z[1] + 6 - lift + y, CREAM, alpha); });
      });
    }
  });
}

// team: every person gets their own flame
document.querySelectorAll('.avatar canvas').forEach(function (c) {
  const li = c.closest('.person');
  makeScene(c, { cols: 20, rows: 20, ox: 2, oy: 3, follow: true,
    color: COLORS[li.dataset.color] || COLORS.pink, extra: li.dataset.extra || 'none' });
});

// join: build your own flame
const maker = document.getElementById('maker');
let mine = null;
if (maker) mine = makeScene(maker, { cols: 20, rows: 20, ox: 2, oy: 3, follow: true, flicker: true });

startMotion();

/* ================= join form (preview: nothing is sent) ================= */
(function () {
  const form = document.getElementById('join-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const caption = document.getElementById('maker-name');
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

  // the flame maker
  function updateFlame() {
    if (!mine) return;
    mine.color = COLORS[form.elements.flame.value] || COLORS.pink;
    mine.extra = form.elements.extra.value;
    draw(mine);
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'flame' || e.target.name === 'extra') updateFlame(); });
  form.elements.name.addEventListener('input', function () {
    const first = form.elements.name.value.trim().split(/\s+/)[0];
    caption.textContent = first ? first + "'s flame" : 'Your flame';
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

  // a jump and a burst of pixel confetti
  function celebrate() {
    if (still || !mine) return;
    const tile = maker.parentElement;
    tile.classList.remove('jump'); void tile.offsetWidth; tile.classList.add('jump');
    const box = document.getElementById('join');
    const c = document.createElement('canvas');
    c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
    box.appendChild(c);
    const r = box.getBoundingClientRect(), t = tile.getBoundingClientRect();
    c.width = r.width; c.height = r.height;
    const ctx = c.getContext('2d');
    const cols = Object.values(COLORS).concat(['#16132B']);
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

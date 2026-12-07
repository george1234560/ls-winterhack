// AI Club
// Sparky is the full flame icon: a pixel square with a flame cut out of it and two eyes.
// Everything here draws him from a 16 x 16 grid, so he can flicker, look around, blink,
// sleep and wear things. Accessories are separate pixels drawn on top.

// Motion is off when the system asks for reduced motion or the visitor pressed "Pause motion".
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let saved = null;
try { saved = localStorage.getItem('aic-motion'); } catch (e) { /* storage blocked */ }
let still = saved ? saved === 'off' : reduced;
document.documentElement.classList.toggle('paused', still);
const SVGNS = 'http://www.w3.org/2000/svg';

/* ================= Sparky grid ================= */
// '#' = Sparky's colour, '.' = see-through (the flame).
// Rows 0 to 6 hold the flame tips and change between frames. Rows 7 to 15 never change.
// Frame 0 is the official icon. The eyes are drawn separately (rows 10 and 11).
const TOPS = [
  ['..############..', '.#######.######.', '########..######', '#######...##.###', '#######...#..###', '###.##.......###', '###..#.......###'],
  ['..############..', '.######.#######.', '#######..#######', '######...#.#####', '######...#..####', '###.#........###', '###..........###'],
  ['..############..', '.########.#####.', '########...#####', '########...#.###', '#######....#.###', '###.##.......###', '###..#.......###']
];
const BOTTOM = [
  '###...........##',
  '##............##',
  '##............##',
  '##............##',
  '##............##',
  '###..........###',
  '####........####',
  '.##############.',
  '..############..'
];
const FLICKER = [0, 1, 0, 2];

// grid rows -> one SVG path, one rect per run of '#'
function gridPath(rows) {
  let d = '';
  rows.forEach(function (row, y) {
    let x = 0;
    while (x < row.length) {
      if (row[x] !== '#') { x++; continue; }
      let w = 0;
      while (row[x + w] === '#') w++;
      d += 'M' + x + ' ' + y + 'h' + w + 'v1h-' + w + 'z';
      x += w;
    }
  });
  return d;
}
const FRAMES = TOPS.map(function (top) { return gridPath(top.concat(BOTTOM)); });

// eyes: pixels [x, y, w, h] relative to each eye (official eye pixels at x 5 and 10, rows 10 to 11)
const EYES = {
  open: [[0, 0, 1, 2]],
  happy: [[-1, 1, 1, 1], [0, 0, 1, 1], [1, 1, 1, 1]],
  closed: [[-1, 1, 3, 1]]
};
const EYE_AT = [[5, 10], [10, 10]];

/* ================= colours ================= */

const COLORS = { pink: '#FF4F8B', ember: '#FFB547', sky: '#5CE1E6', lilac: '#B69CFF', snow: '#F4ECE6', lime: '#C6F36B' };
const INK = '#121116', BONE = '#F4ECE6', PINK = '#FF4F8B', EMBER = '#FFB547';
// accessory colours: a = main, b = detail. Snow Sparky gets pink accessories so they show.
function accColors(color) {
  if (color === 'snow') return { a: PINK, b: EMBER };
  if (color === 'ember') return { a: BONE, b: PINK };
  return { a: BONE, b: EMBER };
}

/* ================= accessories: pixel overlays on the 16 x 16 grid ================= */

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
const ZPX = [[0, 0, 3, 1], [1, 1, 1, 1], [0, 2, 3, 1]];

// room around the icon for hats and headphones
const VIEWBOX = '-3 -6 22 24';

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
    eyes: pose === 'sleep' ? 'closed' : pose === 'wave' ? 'happy' : 'open',
    restEyes: pose === 'sleep' ? 'closed' : pose === 'wave' ? 'happy' : 'open',
    flicker: box.hasAttribute('data-flicker'),
    frame: 0, step: Math.floor(Math.random() * 4),
    dx: 0, dy: 0, blink: false, visible: true
  };
  const small = box.dataset.size === 'small';
  const svg = el('svg', { viewBox: small ? '0 0 16 16' : VIEWBOX, 'shape-rendering': 'crispEdges', 'aria-hidden': 'true', overflow: 'visible' });
  s.body = el('path', {});
  s.eyeGroup = el('g', {});
  s.acc = el('g', {});
  svg.append(s.body, s.eyeGroup, s.acc);
  if (pose === 'sleep') {
    const z = el('g', {});
    [[15, -3, 0], [17, -7, 1]].forEach(function (p) {
      const g = el('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ')' });
      const inner = el('g', { class: 'z z' + p[2] });
      rects(inner, ZPX, BONE);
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
  const fill = COLORS[s.color] || PINK;
  s.body.setAttribute('d', FRAMES[s.frame]);
  s.body.setAttribute('fill', fill);
  s.eyeGroup.replaceChildren();
  if (!s.blink) {
    const moves = s.eyes === 'open';
    EYE_AT.forEach(function (a) {
      rects(s.eyeGroup, EYES[s.eyes].map(function (p) {
        return [a[0] + p[0] + (moves ? s.dx : 0), a[1] + p[1] + (moves ? s.dy : 0), p[2], p[3]];
      }), fill);
    });
  }
  s.acc.replaceChildren();
  const col = accColors(s.color);
  (ACC[s.extra] || []).forEach(function (r) {
    s.acc.appendChild(el('rect', { x: r[1], y: r[2], width: r[3], height: r[4], fill: col[r[0]] }));
  });
}

document.querySelectorAll('.sparky').forEach(makeSparky);

/* ================= motion ================= */

const seen = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) { const s = sparkies.find(function (x) { return x.box === e.target; }); if (s) s.visible = e.isIntersecting; });
});
sparkies.forEach(function (s) { seen.observe(s.box); });

{
  // eyes follow the cursor: one pixel left, right or up
  let pointer = null, pending = false;
  window.addEventListener('pointermove', function (e) {
    pointer = e;
    if (pending || still) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      sparkies.forEach(function (s) {
        if (!s.visible || s.eyes !== 'open') return;
        const r = s.svg.getBoundingClientRect();
        const small = s.box.dataset.size === 'small';
        const cx = small ? r.left + r.width * 8 / 16 : r.left + r.width * 11 / 22;
        const cy = small ? r.top + r.height * 11 / 16 : r.top + r.height * 17 / 24;
        const ox = pointer.clientX - cx, oy = pointer.clientY - cy;
        const dx = Math.abs(ox) < r.width * 0.2 ? 0 : Math.sign(ox);
        const dy = oy < -r.height * 0.5 ? -1 : 0;
        if (dx !== s.dx || dy !== s.dy) { s.dx = dx; s.dy = dy; paint(s); }
      });
    });
  }, { passive: true });

  // flame flicker, 4 frames a second
  setInterval(function () {
    if (document.hidden || still) return;
    sparkies.forEach(function (s) {
      if (!s.flicker || !s.visible) return;
      s.step = (s.step + 1) % FLICKER.length;
      s.frame = FLICKER[s.step];
      paint(s);
    });
  }, 250);

  // blinking, each Sparky on its own rhythm
  sparkies.forEach(function (s) {
    if (s.restEyes !== 'open') return;
    (function later() {
      setTimeout(function () {
        if (!still && s.visible && !document.hidden && s.eyes === 'open') {
          s.blink = true; paint(s);
          setTimeout(function () { s.blink = false; paint(s); }, 140);
        }
        later();
      }, 2500 + Math.random() * 4000);
    })();
  });
}

/* ================= pause motion: a button in the header (WCAG 2.2.2) ================= */
(function () {
  const btn = document.getElementById('motion');
  if (!btn) return;
  function show() {
    btn.setAttribute('aria-pressed', still ? 'true' : 'false');
    btn.querySelector('.motion-text').textContent = still ? 'Play motion' : 'Pause motion';
  }
  show();
  btn.addEventListener('click', function () {
    still = !still;
    try { localStorage.setItem('aic-motion', still ? 'off' : 'on'); } catch (e) { /* storage blocked */ }
    document.documentElement.classList.toggle('paused', still);
    if (still) sparkies.forEach(function (s) { s.frame = 0; s.dx = 0; s.dy = 0; s.blink = false; paint(s); });
    show();
  });
})();

/* ================= embers: loose pixels rising beside Sparky ================= */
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
    const gap = px * (Math.random() * 2);
    const x = side < 0 ? left + px * 2 - gap - px : left + w - px * 2 + gap;
    e.style.setProperty('--x', x.toFixed(0) + 'px');
    e.style.setProperty('--y', (30 + Math.random() * 45) + '%');
    e.style.setProperty('--s', (px * (Math.random() < 0.3 ? 1 : 0.6)).toFixed(1) + 'px');
    e.style.setProperty('--rise', (px * (5 + Math.random() * 8)).toFixed(0) + 'px');
    e.style.setProperty('--d', (2.2 + Math.random() * 2.6).toFixed(2) + 's');
    e.style.setProperty('--delay', (-Math.random() * 4).toFixed(2) + 's');
    if (Math.random() < 0.35) e.style.setProperty('--c', '#8E3456');
    box.appendChild(e);
  }
}
function allEmbers() { document.querySelectorAll('[data-embers]').forEach(makeEmbers); }
allEmbers();
let emberTimer = null;
window.addEventListener('resize', function () { clearTimeout(emberTimer); emberTimer = setTimeout(allEmbers, 200); });
window.addEventListener('load', allEmbers);

/* ================= pixel confetti: one canvas over the whole window ================= */
// Shapes are little pixel masks, drawn on a grid so the confetti looks like Sparky's world.
const SHAPES = {
  dot: ['#'],
  bar: ['##'],
  plus: ['.#.', '###', '.#.'],
  heart: ['#.#', '###', '.#.'],
  flame: ['.#.', '###', '#.#']
};
const SHAPE_KEYS = Object.keys(SHAPES);
const confetti = (function () {
  let canvas = null, ctx = null, bits = [], last = 0, running = false, dpr = 1;
  function setup() {
    canvas = document.createElement('canvas');
    canvas.className = 'confetti';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    size();
    window.addEventListener('resize', size);
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  }
  function frame(t) {
    const dt = Math.min((t - last) / 16.7, 3); last = t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter(function (b) { return b.age < b.life && b.y < innerHeight + 40; });
    bits.forEach(function (b) {
      b.age += dt;
      b.vy += 0.32 * dt; b.vx *= Math.pow(0.985, dt); b.vy *= Math.pow(0.992, dt);
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.age % 10 < dt) b.flip = !b.flip;          // tumble: swap width and height now and then
      const mask = SHAPES[b.shape], u = b.u;
      const fade = Math.min(1, (b.life - b.age) / 25);
      ctx.globalAlpha = fade; ctx.fillStyle = b.c;
      const gx = Math.round(b.x / u) * u, gy = Math.round(b.y / u) * u;
      mask.forEach(function (row, y) {
        for (let x = 0; x < row.length; x++) {
          if (row[x] !== '#') continue;
          const px = b.flip && b.shape === 'bar' ? y : x, py = b.flip && b.shape === 'bar' ? x : y;
          ctx.fillRect(gx + px * u, gy + py * u, u, u);
        }
      });
    });
    ctx.globalAlpha = 1;
    if (bits.length) requestAnimationFrame(frame); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  // burst(x, y in viewport px, {count, spread (radians), up (true = fountain), speed, colors, shapes, u})
  return function burst(x, y, o) {
    if (still) return;
    if (!canvas) setup();
    const n = o.count || 60;
    for (let i = 0; i < n; i++) {
      const a = o.up ? -Math.PI / 2 + (Math.random() - 0.5) * (o.spread || 2) : Math.random() * Math.PI * 2;
      const v = (o.speed || 10) * (0.45 + Math.random() * 0.75);
      const shapes = o.shapes || SHAPE_KEYS;
      bits.push({
        x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        u: o.u || (Math.random() < 0.3 ? 5 : 4),
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        c: o.colors[i % o.colors.length],
        age: 0, life: 70 + Math.random() * 60, flip: Math.random() < 0.5
      });
    }
    if (bits.length > 600) bits.splice(0, bits.length - 600);
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  };
})();
const PARTY = Object.values(COLORS);

/* ================= stoke the fire: press the hero Sparky ================= */
// Each press: he squashes and jumps, changes colour, and a fountain of pixel confetti
// shoots out of the top of his flame. Five presses in a row and he pops.
(function () {
  const btn = document.getElementById('stoke');
  const hint = document.getElementById('stoke-hint');
  const hero = sparkies.find(function (s) { return s.pose === 'hero'; });
  if (!btn || !hero) return;
  const lines = ['Poke Sparky', 'Again!', 'Hotter!', 'Keep going', 'One more…', 'Party mode!'];
  const order = ['pink', 'ember', 'sky', 'lilac', 'lime', 'snow'];
  let pokes = 0, calm = null;
  btn.addEventListener('click', function () {
    pokes++;
    hint.textContent = lines[Math.min(pokes, lines.length - 1)];
    hero.eyes = 'happy';
    hero.color = order[pokes % order.length];
    paint(hero);
    clearTimeout(calm);
    calm = setTimeout(function () {
      hero.eyes = 'open'; hero.color = 'pink'; paint(hero);
      hint.textContent = 'Poke Sparky'; pokes = 0;
    }, 2600);
    if (still) return;
    btn.classList.remove('boing'); void btn.offsetWidth; btn.classList.add('boing');
    const r = hero.svg.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height * 0.22;
    const party = pokes % 5 === 0;
    confetti(x, y, {
      count: party ? 160 : 36 + Math.min(pokes, 4) * 12,
      up: !party, spread: 1.6, speed: party ? 15 : 12,
      colors: party ? PARTY : [COLORS[hero.color], BONE, COLORS[order[(pokes + 1) % order.length]]],
      shapes: party ? ['heart', 'flame', 'plus', 'bar'] : null
    });
  });
})();

/* ================= hackathons: countdown to WinterHack ================= */
// Same times as the hackathon site (../script.js). Change both when the club confirms them.
(function () {
  const KICKOFF = new Date('2027-01-19T09:00:00+01:00');
  const END = new Date('2027-01-20T20:00:00+01:00');
  const label = document.getElementById('clock-label');
  const time = document.getElementById('clock-time');
  const bar = document.getElementById('clock-bar');
  if (!time || !bar) return;
  for (let i = 0; i < 24; i++) bar.appendChild(document.createElement('i'));
  const cells = bar.children;
  const pad = function (n) { return String(n).padStart(2, '0'); };
  function units(parts) {
    time.replaceChildren();
    parts.forEach(function (p) {
      const u = document.createElement('span');
      const b = document.createElement('b'); b.textContent = p[0];
      const sm = document.createElement('small'); sm.textContent = p[1];
      u.append(b, sm);
      time.appendChild(u);
    });
  }
  function tick() {
    const now = Date.now();
    if (now >= END) {
      label.textContent = 'WinterHack 2027';
      units([['Done', 'See you next winter']]);
      bar.hidden = true;
      return;
    }
    const during = now >= KICKOFF;
    const left = Math.max(0, Math.floor(((during ? END : KICKOFF) - now) / 1000));
    const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60, sec = left % 60;
    if (during) {
      label.textContent = 'WinterHack: time left to build';
      units([[pad(Math.floor(left / 3600)), 'hours'], [pad(m), 'min'], [pad(sec), 'sec']]);
      const total = END - KICKOFF;
      const done = Math.floor((now - KICKOFF) / (total / cells.length));
      for (let i = 0; i < cells.length; i++) cells[i].classList.toggle('on', i < done);
      bar.hidden = false;
    } else {
      label.textContent = 'WinterHack starts in';
      units([[String(d), d === 1 ? 'day' : 'days'], [pad(h), 'hours'], [pad(m), 'min'], [pad(sec), 'sec']]);
      bar.hidden = true;
    }
  }
  tick();
  // with motion paused the clock only moves once a minute
  let n = 0;
  setInterval(function () { n++; if (!document.hidden && (!still || n % 60 === 0)) tick(); }, 1000);
})();

/* ================= workshops: a terminal that types itself once you scroll to it ================= */
(function () {
  const term = document.getElementById('term');
  if (!term) return;
  const lines = Array.prototype.map.call(term.children, function (el) { return { el: el, text: el.textContent }; });
  const caret = document.createElement('span');
  caret.className = 'caret';
  function finish() { lines.forEach(function (l) { l.el.textContent = l.text; }); caret.remove(); }
  function run() {
    if (still) return;                          // motion off: the full text just stays there
    lines.forEach(function (l) { l.el.textContent = ''; });
    term.appendChild(caret);
    let i = 0;
    (function line() {
      if (still) { finish(); return; }          // paused halfway: show the rest at once
      if (i >= lines.length) return;
      const l = lines[i++];
      l.el.after(caret);
      if (l.el.className === 't-in') {
        let c = 0;
        (function type() {
          if (still) { finish(); return; }
          l.el.textContent = l.text.slice(0, ++c);
          if (c < l.text.length) setTimeout(type, 38 + Math.random() * 40); else setTimeout(line, 450);
        })();
      } else {
        l.el.textContent = l.text;
        setTimeout(line, 500);
      }
    })();
  }
  const io = new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { io.disconnect(); setTimeout(run, 300); }
  }, { threshold: 0.6 });
  io.observe(term);
})();

/* ================= join: make your own Sparky (preview: nothing is sent) ================= */
(function () {
  const form = document.getElementById('join-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const caption = document.getElementById('maker-name');
  const tile = document.getElementById('maker-tile');
  const shuffle = document.getElementById('shuffle');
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

  function updateSparky() {
    if (!mine) return;
    mine.color = form.elements.color.value;
    mine.extra = form.elements.extra.value;
    tile.style.setProperty('--ember', COLORS[mine.color]);
    paint(mine);
    const what = mine.extra === 'none' ? '' : ', wearing ' + (mine.extra === 'glasses' || mine.extra === 'headphones' ? '' : 'a ') + mine.extra;
    mine.box.setAttribute('aria-label', 'Your Sparky, ' + mine.color + what);
    if (!still) { mine.box.classList.remove('hop'); void mine.box.offsetWidth; mine.box.classList.add('hop'); }
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'color' || e.target.name === 'extra') updateSparky(); });

  shuffle.addEventListener('click', function () {
    const pick = function (name) {
      const opts = Array.prototype.slice.call(form.elements[name]);
      const others = opts.filter(function (o) { return !o.checked; });
      others[Math.floor(Math.random() * others.length)].checked = true;
    };
    pick('color'); pick('extra');
    updateSparky();
  });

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
    if (mine) {
      mine.eyes = 'happy'; paint(mine);
      setTimeout(function () { mine.eyes = 'open'; paint(mine); }, 2500);
    }
    celebrate();
  });

  form.addEventListener('input', function (e) {
    if (checks[e.target.name] && e.target.closest('.field').classList.contains('bad')) validate(e.target);
  });

  // a jump and a burst of pixel confetti
  function celebrate() {
    if (still) return;
    tile.classList.remove('jump'); void tile.offsetWidth; tile.classList.add('jump');
    const t = tile.getBoundingClientRect();
    confetti(t.left + t.width / 2, t.top + t.height / 3, { count: 140, speed: 14, colors: PARTY.concat([INK]) });
    setTimeout(function () { confetti(t.left + t.width / 2, t.top, { count: 60, up: true, spread: 1.2, speed: 16, colors: PARTY, shapes: ['heart', 'flame'] }); }, 250);
  }
})();

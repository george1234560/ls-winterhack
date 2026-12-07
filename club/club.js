// La Salle AI Club

/* ---------- the pixel flame ----------
   The logo is a 16x16 pixel square with a flame cut out of it and two eyes.
   Here it flickers like a game sprite, looks at your cursor and blinks. */
(function () {
  const canvas = document.getElementById('mascot');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // # = pink, . = flame (empty). Rows 7 to 15 never change.
  const body = [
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
  // the top of the flame, in three frames
  const tops = [
    ['..############..',
     '.#######.######.',
     '########..######',
     '#######...##.###',
     '#######...#..###',
     '###.##.......###',
     '###..#.......###'],
    ['..############..',
     '.######.#######.',
     '#######..#######',
     '######...#.#####',
     '######...#..####',
     '###.#........###',
     '###..........###'],
    ['..############..',
     '.########.#####.',
     '########...#####',
     '########...#.###',
     '#######....#.###',
     '###.##.......###',
     '###..#.......###']
  ];
  const order = [0, 1, 0, 2];

  const PINK = '#FF4F8B', EMPTY = '#221E42';
  let frame = 0, look = { x: 0, y: 0 }, blinking = false;

  function size() {
    const r = canvas.getBoundingClientRect();
    const px = Math.round(r.width * (window.devicePixelRatio || 1));
    if (px > 0 && canvas.width !== px) { canvas.width = px; canvas.height = px; }
  }

  function draw() {
    const n = 16, cell = canvas.width / n, gap = Math.max(1, Math.round(cell * 0.08));
    const rows = tops[order[frame]].concat(body);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const on = rows[y][x] === '#';
        // the four corners of the rounded square stay empty
        if (!on && (y === 0 || y === 15 || ((y === 1 || y === 14) && (x === 0 || x === 15))) && (x < 2 || x > 13)) continue;
        ctx.fillStyle = on ? PINK : EMPTY;
        ctx.fillRect(Math.round(x * cell) + gap / 2, Math.round(y * cell) + gap / 2, Math.round(cell) - gap, Math.round(cell) - gap);
      }
    }
    // eyes: two pixels tall, one wide; one pixel when blinking
    ctx.fillStyle = PINK;
    const ey = 10 + look.y;
    [5, 10].forEach(function (ex) {
      const x = ex + look.x;
      const from = blinking ? 1 : 0;
      for (let k = from; k < 2; k++) {
        ctx.fillRect(Math.round(x * cell) + gap / 2, Math.round((ey + k) * cell) + gap / 2, Math.round(cell) - gap, Math.round(cell) - gap);
      }
    });
  }

  size(); draw();
  window.addEventListener('resize', function () { size(); draw(); });
  if (still) return;

  // look at the pointer
  window.addEventListener('pointermove', function (e) {
    const r = canvas.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const nx = Math.abs(dx) < r.width * 0.15 ? 0 : Math.sign(dx);
    const ny = dy < -r.height * 0.35 ? -1 : 0;
    if (nx !== look.x || ny !== look.y) { look = { x: nx, y: ny }; draw(); }
  }, { passive: true });

  // flicker at 4 frames a second, only while the flame is on screen
  let timer = null;
  const start = function () { if (!timer) timer = setInterval(function () { frame = (frame + 1) % order.length; draw(); }, 250); };
  const stop = function () { clearInterval(timer); timer = null; };
  new IntersectionObserver(function (entries) { entries[0].isIntersecting ? start() : stop(); }).observe(canvas);

  // blink every few seconds
  (function blinkLater() {
    setTimeout(function () {
      blinking = true; draw();
      setTimeout(function () { blinking = false; draw(); blinkLater(); }, 140);
    }, 2500 + Math.random() * 3500);
  })();
})();

/* ---------- join form (preview: nothing is sent) ---------- */
(function () {
  const form = document.getElementById('join-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const checks = {
    name: function (v) { return v.trim().length > 1; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
    study: function (v) { return v.trim().length > 1; }
  };

  function validate(input) {
    const ok = checks[input.name](input.value);
    const field = input.closest('.field');
    field.classList.toggle('bad', !ok);
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    input.setAttribute('aria-describedby', ok ? '' : 'e-' + input.name);
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let firstBad = null;
    Object.keys(checks).forEach(function (k) {
      const input = form.elements[k];
      if (!validate(input) && !firstBad) firstBad = input;
    });
    if (firstBad) { status.textContent = ''; firstBad.focus(); return; }
    const first = form.elements.name.value.trim().split(/\s+/)[0];
    status.textContent = 'Thanks, ' + first + '. This is a preview, so nothing was sent. Joining opens soon.';
  });

  form.addEventListener('input', function (e) {
    if (checks[e.target.name] && e.target.closest('.field').classList.contains('bad')) validate(e.target);
  });
})();

/* ---------- WinterHack card: a block of windows, most of them dark ---------- */
(function () {
  const box = document.getElementById('windows');
  if (!box) return;
  let seed = 7;
  const rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let html = '';
  for (let i = 0; i < 14 * 3; i++) html += rnd() < 0.12 ? '<i class="lit"></i>' : '<i></i>';
  box.innerHTML = html;
})();

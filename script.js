// LS Winter Hack

// Change this to the real kickoff time once the club confirms it.
const KICKOFF = new Date('2027-01-19T09:00:00+01:00');
const END = new Date('2027-01-20T20:00:00+01:00');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Small seeded random, so the city looks the same on every visit.
function makeRandom(seed) {
  return function () {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

// ---------- Skylines ----------
function buildCity(container, seed, options) {
  const rnd = makeRandom(seed);
  const heights = [62, 44, 78, 54, 90, 48, 70, 40, 84, 58, 66, 46];
  const windows = [];

  heights.forEach(function (h) {
    const building = document.createElement('div');
    building.className = 'building';
    building.style.setProperty('--h', (h - 6 + rnd() * 12).toFixed(0) + '%');
    building.style.setProperty('--w', (0.8 + rnd() * 1.2).toFixed(2));

    for (let i = 0; i < 90; i++) {
      const w = document.createElement('span');
      w.className = 'window';
      if (options.candles && rnd() < 0.03) {
        w.classList.add('candle');
      }
      if (options.pinkChance && rnd() < options.pinkChance) {
        w.classList.add('pink');
      }
      building.appendChild(w);
      // a few flats stay dark even when the power is back
      if (options.pinkChance && rnd() > 0.12) {
        windows.push(w);
      }
    }
    container.appendChild(building);
  });

  return windows;
}

buildCity(document.getElementById('heroCity'), 11, { candles: true });
const footerWindows = buildCity(document.getElementById('footerCity'), 29, { pinkChance: 0.06 });

// Light the windows in a random order, not left to right.
const lightOrder = footerWindows
  .map(function (w, i) { return { w: w, k: makeRandom(i + 7)() }; })
  .sort(function (a, b) { return a.k - b.k; })
  .map(function (o) { return o.w; });

// ---------- Stars and snow ----------
function scatter(containerId, count, seed, kind) {
  const box = document.getElementById(containerId);
  const rnd = makeRandom(seed);
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    const size = kind === 'star' ? 1 + rnd() * 1.6 : 2 + rnd() * 3;
    s.style.width = size.toFixed(1) + 'px';
    s.style.height = size.toFixed(1) + 'px';
    s.style.left = (rnd() * 100).toFixed(2) + '%';
    if (kind === 'star') {
      s.style.top = (rnd() * 55).toFixed(2) + '%';
      s.style.opacity = (0.25 + rnd() * 0.6).toFixed(2);
    } else {
      const d = 10 + rnd() * 10;
      s.style.opacity = (0.25 + rnd() * 0.45).toFixed(2);
      s.style.setProperty('--d', d.toFixed(1) + 's');
      s.style.setProperty('--delay', '-' + (rnd() * d).toFixed(1) + 's');
    }
    box.appendChild(s);
  }
}

scatter('stars', 90, 3, 'star');
scatter('snow', 35, 5, 'snow');

// ---------- Looking around with the mouse ----------
const hero = document.getElementById('top');

if (!reducedMotion) {
  if (!window.matchMedia('(pointer: fine)').matches) {
    // touch screens: the light drifts slowly on its own
    hero.classList.add('auto-look');
  }

  let pos = null;
  let queued = false;
  hero.addEventListener('pointermove', function (e) {
    const rect = hero.getBoundingClientRect();
    pos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    hero.classList.remove('auto-look');
    if (!queued) {
      queued = true;
      requestAnimationFrame(function () {
        hero.style.setProperty('--x', pos.x + 'px');
        hero.style.setProperty('--y', pos.y + 'px');
        queued = false;
      });
    }
  });
}

// ---------- Days to go ----------
function updateCountdown() {
  const el = document.getElementById('countdown');
  const now = new Date();
  if (now >= END) {
    el.textContent = 'That was LS Winter Hack 2027. See you next winter.';
    return;
  }
  if (now >= KICKOFF) {
    el.textContent = 'Happening right now at La Salle Campus Barcelona.';
    return;
  }
  const days = Math.ceil((KICKOFF - now) / 86400000);
  el.innerHTML = days === 1
    ? 'Starts <strong>tomorrow</strong>.'
    : 'Starts in <strong>' + days + ' days</strong>.';
}

updateCountdown();
setInterval(updateCountdown, 60000);

// ---------- Lights come back as you scroll down ----------
let lastLit = -1;

function updateLights() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
  const lit = Math.round(p * lightOrder.length);
  if (lit !== lastLit) {
    lightOrder.forEach(function (w, i) {
      w.classList.toggle('lit', i < lit);
    });
    lastLit = lit;
  }
}

let ticking = false;
window.addEventListener('scroll', function () {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(function () {
      updateLights();
      ticking = false;
    });
  }
}, { passive: true });
window.addEventListener('resize', updateLights);
updateLights();

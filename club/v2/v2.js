/* AI Club v2. The page works without this file. */
(function () {
  // days to LSWinterHack, counted in Barcelona
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' });
  const days = Math.round((Date.parse('2027-01-19') - Date.parse(today)) / 86400000);
  const left = document.getElementById('days-left');
  if (days > 1) left.textContent = ', in ' + days + ' days';
  else if (days === 1) left.textContent = ', tomorrow';
  else if (days === 0 || days === -1) left.textContent = ', on now';

  // Sparky walks the line as you scroll. Each .run is crossed while it passes the middle of the screen.
  const walker = document.getElementById('walker');
  const main = document.getElementById('main');
  const runs = [...document.querySelectorAll('.run')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let stops = [];
  function measure() {
    const edge = parseFloat(getComputedStyle(document.querySelector('.top')).paddingLeft) + 2;
    const top = main.getBoundingClientRect().top;
    const far = [edge, main.clientWidth - edge];
    stops = [];
    runs.forEach((run, i) => {
      const y = run.getBoundingClientRect().bottom - top - 2;
      const from = i === 0 ? edge : far[i % 2], to = far[1 - i % 2];
      stops.push({ at: y - 200, x: from, y }, { at: y + 200, x: to, y });
    });
    walk();
  }
  function walk() {
    if (calm.matches) return;
    const at = innerHeight * .6 - main.getBoundingClientRect().top;
    let i = stops.findIndex(s => s.at > at);
    if (i === -1) i = stops.length;
    const a = stops[Math.max(i - 1, 0)], b = stops[Math.min(i, stops.length - 1)];
    const t = b.at > a.at ? (at - a.at) / (b.at - a.at) : 0;
    walker.style.transform = 'translate(' + (a.x + (b.x - a.x) * t) + 'px,' + (a.y + (b.y - a.y) * t) + 'px)';
  }
  if (!calm.matches) {
    walker.removeAttribute('hidden');
    new ResizeObserver(measure).observe(main);
    addEventListener('scroll', walk, { passive: true });
  }

  // join form: preview only, sends nothing. Replace with the Microsoft Form link when it exists.
  const form = document.getElementById('join-form');
  const status = document.getElementById('form-status');
  const fields = [...form.querySelectorAll('input[required]')];
  function check(input) {
    const ok = input.value.trim() !== '' && input.validity.valid;
    input.setAttribute('aria-invalid', String(!ok));
    document.getElementById('e-' + input.name).hidden = ok;
    return ok;
  }
  fields.forEach(i => i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') check(i); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(i => !check(i));
    if (bad.length) { bad[0].focus(); return; }
    status.textContent = 'Looks good. This is a preview, so nothing was sent or saved.';
  });
})();

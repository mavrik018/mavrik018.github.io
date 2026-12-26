{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n) => Math.min(1, Math.max(0, n));

  // KnowItWhere holds still while its phone moves through three screens.
  // Without motion, or on small screens, all three simply sit in a row.
  if (!still) document.documentElement.classList.add('pin');
  const kiw = $('.kiw'), shots = $$('.kiw .phone'), steps = $$('.kiw .steps li'), heroPhones = $$('.lineup .phone'), fan = $('.fan');
  const wide = matchMedia('(min-width: 900px)');
  const drift = [-26, -70, -48, -14];

  const draw = () => {
    const vh = innerHeight, box = kiw.getBoundingClientRect();
    const at = wide.matches && !still ? Math.min(2, Math.floor(clamp(-box.top / (box.height - vh)) * 3)) : -1;
    shots.forEach((p, i) => { p.classList.toggle('was', at > -1 && i < at); p.classList.toggle('next', at > -1 && i > at); });
    steps.forEach((s, i) => s.classList.toggle('on', i === at));
    if (still) return;
    if (scrollY < vh) heroPhones.forEach((p, i) => p.style.setProperty('--s', drift[i] * scrollY / vh));
    const f = fan.getBoundingClientRect();
    if (f.top < vh && f.bottom > 0) fan.style.setProperty('--p', clamp((vh - f.top) / (f.height * .85)).toFixed(3));
  };
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  draw();

  // Videos never start by themselves. A card opens the player, which has the
  // browser's own controls: pause, seek, volume, full screen and keyboard keys.
  // Without script, or without <dialog>, each card is a plain link to its video.
  const box = $('#player');
  if (box.showModal) {
    const film = $('video', box), picks = $$('[data-pick]', box);
    const load = (id) => {
      const b = picks.find((x) => x.dataset.pick === id);
      picks.forEach((x) => x.setAttribute('aria-pressed', x === b));
      $('#now').textContent = b.dataset.name;
      film.poster = `assets/${b.dataset.poster}.webp`;
      film.src = `assets/${id}.mp4`;
      film.play().catch(() => {});
    };
    $$('[data-film]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      box.showModal();
      document.documentElement.classList.add('watching');
      load(a.dataset.film);
      film.focus({ preventScroll: true });
    }));
    picks.forEach((b) => b.addEventListener('click', () => load(b.dataset.pick)));
    $('#shut').addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load(); document.documentElement.classList.remove('watching'); });
  }

  // The wheel's six segments, clockwise from the pointer, named as in the app.
  const meals = ['Chef’s Surprise', 'Spicy Kick', 'Cosy & Smoky', 'Sweet Treat', 'Quick Bite', 'Chef’s Gamble'];
  const disc = $('#disc'), won = $('#won'), spin = $('#spin');
  let turn = 0;
  spin.addEventListener('click', () => {
    const pick = Math.floor(Math.random() * 6), stop = 330 - pick * 60 + (Math.random() * 40 - 20);
    turn += 360 * 5 + ((stop - turn) % 360 + 360) % 360;
    disc.style.transform = `rotate(${turn}deg)`;
    won.textContent = ''; spin.disabled = true;
    setTimeout(() => { won.textContent = `${meals[pick]} it is.`; spin.disabled = false; spin.textContent = 'Spin again'; }, still ? 0 : 4250);
  });

  const rail = $('#rail');
  $$('.arrows button').forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: b.dataset.by * rail.clientWidth * .7, behavior: still ? 'auto' : 'smooth' })));

  // Page dots for the rows you can swipe on a phone.
  [rail, $('.trio'), $('.kiw .screens')].forEach((row) => {
    const items = [...row.children], dots = document.createElement('div');
    dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true');
    dots.append(...items.map(() => document.createElement('i')));
    row.after(dots);
    const mark = () => {
      const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
      const off = items.map((x) => { const r = x.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid); });
      const at = off.indexOf(Math.min(...off));
      [...dots.children].forEach((d, i) => d.classList.toggle('on', i === at));
    };
    row.addEventListener('scroll', mark, { passive: true });
    addEventListener('resize', mark);
    mark();
  });
}

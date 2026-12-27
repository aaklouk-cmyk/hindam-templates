/* Toul theme.js: enhancement only. Every page is complete without it. */
(() => {
  const d = document;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => [...r.querySelectorAll(s)];
  d.documentElement.classList.add('js');
  const q = new URLSearchParams(location.search);

  /* ---- height -> suggested length ------------------------------------------
     length = 52 + 2 * ceil((height - 154) / 5), clamped to 50..62; +2 with heels.
     Rounds UP to the next even length: an abaya can be shortened, not lengthened.
     In the real theme the same pairs come from the merchant's table. */
  const KEY = 'sadl-height', MIN = 140, MAX = 185;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const lengthFor = (cm, heel) => clamp(52 + 2 * Math.ceil((cm - 154) / 5) + heel, 50, 62);
  let state = { cm: 163, heel: 0, len: 0 }; /* len: a length she fixed in her account; 0 = suggested */
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (v && v.cm >= MIN && v.cm <= MAX) state = { cm: v.cm, heel: v.heel ? 2 : 0, len: v.len >= 50 && v.len <= 62 ? +v.len : 0 };
  } catch (e) { /* private mode: keep the default */ }

  function paint() {
    const L = state.len || lengthFor(state.cm, state.heel);
    $$('[data-pref]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.pref === state.len)));
    $$('[data-cm]').forEach((e) => { e.textContent = state.cm; });
    $$('[data-len]').forEach((e) => { e.textContent = L; });
    $$('[data-lencm]').forEach((e) => { e.textContent = Math.round(L * 2.54); });
    $$('[data-run]').forEach((t) => { /* the tape slides until the length sits at the hem */
      t.style.transform = 'translateY(-' + (20 + (L - +t.dataset.lo) * +t.dataset.u) + 'px)';
    });
    $$('.pick[data-l]').forEach((b) => { /* product: mark her length; never press it for her */
      const s = $('small', b);
      if (s) s.hidden = +b.dataset.l !== L;
    });
    const r = $('[data-height]');
    if (r) { r.value = state.cm; r.setAttribute('aria-valuetext', state.cm + ' cm, ' + L); }
    $$('[data-heel]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.heel === state.heel)));
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    paint();
  }
  const range = $('[data-height]');
  if (range) range.addEventListener('input', (e) => { state.cm = +e.target.value; state.len = 0; save(); });
  $$('[data-heel]').forEach((b) => b.addEventListener('click', () => { state.heel = +b.dataset.heel; state.len = 0; save(); }));
  $$('[data-pref]').forEach((b) => b.addEventListener('click', () => { state.len = +b.dataset.pref; save(); }));
  paint();

  /* ---- modal layers: index menu and filters --------------------------------- */
  let last = null;
  const menu = $('.index.is-overlay');
  const filters = $('#filters');
  function layer(el, open) {
    if (!el) return;
    if (open) last = d.activeElement;
    el.hidden = !open;
    d.body.style.overflow = open ? 'hidden' : '';
    if (open) { const f = $('button,a', el); if (f) f.focus(); } else if (last && last.focus) last.focus();
  }
  $$('[data-menu-open]').forEach((a) => a.addEventListener('click', (e) => {
    if (menu) { e.preventDefault(); layer(menu, true); }
  }));
  $$('[data-menu-close]').forEach((b) => b.addEventListener('click', () => {
    if (menu) layer(menu, false); else location.assign('index.html');
  }));
  const fOpen = $('[data-filters-open]');
  if (fOpen) fOpen.addEventListener('click', () => { fOpen.setAttribute('aria-expanded', 'true'); layer(filters, true); });
  const closeFilters = () => { if (fOpen) fOpen.setAttribute('aria-expanded', 'false'); layer(filters, false); };
  $$('[data-filters-close]').forEach((b) => b.addEventListener('click', closeFilters));
  if (filters) filters.addEventListener('click', (e) => { if (e.target === filters) closeFilters(); });
  d.addEventListener('keydown', (e) => {
    const open = [menu, filters].find((x) => x && !x.hidden);
    if (!open) return;
    if (e.key === 'Escape') { if (open === filters) closeFilters(); else layer(open, false); return; }
    if (e.key !== 'Tab') return;
    const f = $$('a[href],button:not([disabled]),input,select', open).filter((x) => x.offsetParent);
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  if (q.get('menu') === 'open') layer(menu, true);
  if (q.get('filters') === 'open') layer(filters, true);
  $$('[data-pic]').forEach((a) => ['pointerenter', 'focus'].forEach((ev) => a.addEventListener(ev, () => {
    const i = $('[data-index-pic]', a.closest('.index'));
    if (i) i.src = 'img/' + a.dataset.pic;
  })));

  /* ---- cart ------------------------------------------------------------------- */
  $$('.sel select').forEach((s) => s.addEventListener('change', () => {
    const t = $('[data-sel]', s.parentNode);
    if (t) t.textContent = s.value;
  }));
  $$('[data-q]').forEach((b) => b.addEventListener('click', () => {
    const n = $('[data-qn]', b.parentNode);
    n.textContent = clamp(+n.textContent + +b.dataset.q, 1, 20);
  }));
  if (q.get('state') === 'empty') {
    const full = $('[data-full]'), empty = $('[data-empty]');
    if (full && empty) { full.hidden = true; empty.hidden = false; }
  }

  /* ---- option chips and grid density ------------------------------------------- */
  $$('.picks').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('.pick:not([disabled])');
    if (!b) return;
    $$('.pick', g).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const say = $('[data-say]', g.parentNode);
    if (say) say.textContent = b.dataset.say || b.dataset.l;
    if (b.dataset.l) $$('[data-chosen]').forEach((e) => { e.textContent = b.dataset.l; });
  }));
  const tail = $('[data-tail]');
  if (tail) tail.addEventListener('click', () => {
    const on = tail.getAttribute('aria-pressed') !== 'true';
    tail.setAttribute('aria-pressed', String(on));
    tail.textContent = on ? tail.dataset.on : tail.dataset.off;
    const f = $('[data-tailf]');
    if (f) f.hidden = !on;
  });
  const grid = $('[data-grid]');
  $$('button[data-dens]').forEach((b) => b.addEventListener('click', () => {
    grid.dataset.dens = b.dataset.dens;
    $$('button[data-dens]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));

  /* ---- quick offer: a real end date, and an ended state --------------------------- */
  $$('[data-until]').forEach((box) => {
    const end = Date.parse(box.dataset.until), n = $('[data-count]', box);
    const tick = () => {
      const m = Math.floor((end - Date.now()) / 60000), over = m < 0;
      $('[data-live]', box).hidden = over;
      $('[data-ended]', box).hidden = !over;
      const old = $('.price--old', box.closest('.sale')), now = $('.price', box.closest('.sale'));
      if (over) { old.hidden = true; now.firstChild.textContent = '460 '; clearInterval(id); return; }
      n.hidden = false;
      n.textContent = 'بقي ' + Math.floor(m / 1440) + ' يوم و' + Math.floor((m % 1440) / 60) + ' ساعة';
    };
    const id = setInterval(tick, 60000);
    tick();
  });

  /* ---- header leaves the hero photo, buy bar ------------------------------------- */
  const head = $('.head--over'), add = $('.buy__add'), bar = $('.sbuy');
  if (head) {
    const s = d.createElement('i');
    s.style.cssText = 'position:absolute;top:420px;height:1px;width:1px';
    d.body.prepend(s);
    new IntersectionObserver(([e]) => {
      head.classList.toggle('is-stuck', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(s);
  }
  if (add && bar) {
    new IntersectionObserver(([e]) => { bar.classList.toggle('is-off', e.isIntersecting); }).observe(add);
  }
})();

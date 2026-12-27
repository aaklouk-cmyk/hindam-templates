/* TOUL landing pages. Everything works without this file: colours and lengths are radio inputs read by CSS.
   This adds the height slider, the real countdown, live stock, the buy event and the sticky bar. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  root.classList.add('js');
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  // same rule as ../theme.js and SPEC.md section 3
  const lengthFor = (cm) => clamp(52 + 2 * Math.ceil((cm - 154) / 5), 50, 62);

  /* height slider: drives the same radios the no-JS version uses */
  const range = $('[data-range]');
  if (range) {
    const KEY = 'sadl-height', out = $('[data-cm]'), box = range.parentNode;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* private mode */ }
    const paint = () => {
      const cm = +range.value, L = lengthFor(cm);
      out.textContent = cm;
      box.style.setProperty('--pos', (cm - 145) / 35);
      range.setAttribute('aria-valuetext', cm + ' سم، الطول المقترح ' + L);
      const r = $('#h' + L); if (r) r.checked = true;
      d.dispatchEvent(new CustomEvent('lp:length', { detail: L }));
    };
    if (saved.cm) range.value = clamp(+saved.cm, 145, 180);
    range.addEventListener('input', () => {
      paint();
      try { localStorage.setItem(KEY, JSON.stringify({ ...saved, cm: +range.value })); } catch (e) { /* ignore */ }
    });
    box.hidden = false;
    $$('.lp-r[name=height]').forEach((r) => { r.tabIndex = -1; r.setAttribute('aria-hidden', 'true'); });
    paint();
  }

  /* fine length: 2 cm per press around the ready length; anything but 0 is tailoring (+60 SAR, 10 days) */
  const adj = $('[data-adj-box]');
  if (adj) {
    let base = 142, off = 0;
    const base0 = 345, extra = 60;
    const show = () => {
      $('[data-adj-cm]', adj).textContent = base + off;
      $('[data-adj-note]', adj).textContent = off
        ? (off < 0 ? 'أقصر بـ' : 'أطول بـ') + Math.abs(off) + ' سم من المقاس الجاهز. تفصيل خاص: 60 ر.س إضافية، خلال 10 أيام عمل.'
        : 'المقاس الجاهز، ويُشحن خلال يومي عمل.';
      $$('[data-price]').forEach((e) => { e.textContent = base0 + (off ? extra : 0); });
      $$('[data-adj]', adj).forEach((b) => { b.disabled = Math.abs(off + +b.dataset.adj) > 8; });
    };
    $$('[data-adj]', adj).forEach((b) => b.addEventListener('click', () => { off += +b.dataset.adj; show(); }));
    const to = (L) => { base = Math.round(L * 2.54); show(); };
    d.addEventListener('lp:length', (e) => to(e.detail));
    $$('.lp-r[name=height]').forEach((r) => r.addEventListener('change', () => to(+r.value)));
    const now = $('.lp-r[name=height]:checked');
    if (now) to(+now.value);
  }

  /* keyboard: bring the visible label of a hidden radio into view */
  $$('.lp-r').forEach((r) => r.addEventListener('focus', () => {
    const l = $('label[for=' + r.id + ']');
    if (l && r.matches(':focus-visible')) l.scrollIntoView({ block: 'center' });
  }));

  /* stock per length: comes from the store; empty or broken data hides every availability claim */
  const stocked = $('[data-stock]');
  if (stocked) {
    let s = null;
    try { s = JSON.parse(stocked.dataset.stock); } catch (e) { /* missing */ }
    if (new URLSearchParams(location.search).get('stock') === 'none') s = null; // review only
    if (!s || typeof s !== 'object') {
      root.classList.add('no-stock');
      $$('.peg').forEach((p) => p.classList.remove('is-gone'));
      $$('.lp-r[name=len]').forEach((r) => { r.disabled = false; });
    } else {
      const left = Object.values(s).reduce((a, n) => a + (+n > 0 ? 1 : 0), 0);
      $$('[data-left]').forEach((e) => { e.textContent = left; });
      $$('[data-total]').forEach((e) => { e.textContent = Object.keys(s).length; }); // one piece per option value
      if (!left) $$('[data-quick-buy]').forEach((b) => { b.disabled = true; b.textContent = 'أُقفل'; });
    }
  }

  /* countdown: only with a valid merchant date */
  $$('[data-end]').forEach((el) => {
    const end = Date.parse(el.dataset.end || ''), box = $('[data-count]', el), over = $('[data-over]', el);
    if (!Number.isFinite(end)) { el.hidden = true; return; } // no date, no section
    const tick = () => {
      const ms = end - Date.now(), gone = ms <= 0;
      if (over) over.hidden = !gone;
      if (el.dataset.lp === 'eid-offer') el.hidden = gone; // the real price after the offer comes from the store
      if (!box) return !gone;
      box.hidden = gone;
      if (gone) return false;
      const m = Math.floor(ms / 6e4), D = Math.floor(m / 1440), H = Math.floor(m / 60) % 24, M = m % 60;
      $('[data-d]', box).textContent = D; $('[data-h]', box).textContent = H; $('[data-m]', box).textContent = M;
      const sr = $('[data-count-sr]', box);
      if (!sr.textContent) sr.textContent = 'بقي ' + D + ' يوم و' + H + ' ساعة على آخر موعد للطلب';
      return true;
    };
    if (tick()) { const t = setInterval(() => { if (!tick()) clearInterval(t); }, 2e4); }
  });

  /* buy: Salla's own quick buy opens the sheet. The bundle only asks for it. */
  const chosen = () => {
    const pick = (n) => { const r = $('.lp-r[name=' + n + ']:checked'); return r ? r.value : undefined; };
    return { length: pick('len') || pick('height'), color: pick('dye'), gift: !!$('[data-gift]:checked'), cm: ($('[data-adj-cm]') || {}).textContent };
  };
  $$('[data-quick-buy]').forEach((b) => b.addEventListener('click', () => {
    const e = new CustomEvent('lp:quick-buy', { bubbles: true, cancelable: true, detail: chosen() });
    b.dispatchEvent(e);
    const s = $('[data-status]');
    if (!e.defaultPrevented && s) {
      s.textContent = 'نموذج: هنا تفتح نافذة الشراء السريع من سلة باختيارك.';
      $('#buy').scrollIntoView({ block: 'start' });
    }
  }));

  /* sticky bar steps aside while another buy button is on screen: the first screen's, or the panel */
  const bar = $('.lp-bar'), spots = [$('.lp-page [data-quick-buy]'), $('.lp-panel')].filter(Boolean);
  if (bar && spots.length && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      bar.classList.toggle('is-off', seen.size > 0);
    }, { threshold: 0.35 });
    spots.forEach((x) => io.observe(x));
  }
})();

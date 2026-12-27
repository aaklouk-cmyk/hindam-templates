/* Mamsha landing pages: enhancement only. Every page is complete without it. */
(function () {
  'use strict';
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* Buy: in Salla this only opens Salla's own quick buy for the product. */
  var toast = $('[data-toast]'), timer;
  function say(t) { if (!toast) return; toast.textContent = t; toast.hidden = false; clearTimeout(timer); timer = setTimeout(function () { toast.hidden = true; }, 3500); }
  $$('[data-buy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var stage = $('input[name="stage"]:checked');
      var ev = new CustomEvent('lp:quick-buy', { bubbles: true, cancelable: true, detail: { product: d.body.dataset.product, option: stage ? stage.value : null } });
      if (b.dispatchEvent(ev)) say('هنا تفتح نافذة الشراء السريع من سلة');
    });
  });

  /* The calendar date in Riyadh, as YYYY-MM-DD. No fake clocks: dates come from the merchant only. */
  function today() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date(Date.now() + 108e5).toISOString().slice(0, 10); }
  }
  function offerState(now, a, z) { return !a || !z ? 'none' : now < a ? 'soon' : now > z ? 'ended' : 'on'; }
  function daysLeft(now, z) { return Math.round((Date.parse(z) - Date.parse(now)) / 864e5) + 1; }
  function daysText(n) { return n === 1 ? 'اليوم آخر يوم' : n === 2 ? 'بقي يومان مع اليوم' : 'بقي ' + n + (n <= 10 ? ' أيام' : ' يومًا') + ' مع اليوم'; }

  var o = $('[data-offer]');
  if (o) {
    var now = today(), st = offerState(now, o.dataset.starts, o.dataset.ends), w = $('[data-offer-word]', o), left = $('[data-left]');
    d.body.dataset.offerState = st;
    if (st === 'soon') {
      /* before the offer the store still charges the usual price, so the price beside the button says so */
      if (w) w.textContent = 'من 3 إلى';
      $$('[data-price]').forEach(function (p) { p.textContent = '399'; });
      $$('[data-offer-only]').forEach(function (x) { x.textContent = '349 من 3 يناير'; x.style.textDecoration = 'none'; });
      var st0 = $('[data-buy-title]'); if (st0) st0.textContent = '349 من 3 يناير، واليوم 399';
      $$('[data-bar-name]').forEach(function (p) { p.textContent = '349 من 3 يناير'; });
    }
    if (st === 'on' && left) { left.textContent = daysText(daysLeft(now, o.dataset.ends)); left.hidden = false; }
    if (st === 'ended') {
      if (w) w.textContent = 'انتهى في';
      $$('[data-offer-only]').forEach(function (x) { x.hidden = true; });
      $$('[data-price]').forEach(function (p) { p.textContent = '399'; });
      $$('[data-bar-name]').forEach(function (p) { p.textContent = 'سماعة رنين لايت'; });
      var bt = $('[data-buy-title]'); if (bt) bt.textContent = 'انتهى العرض. السعر 399.';
    }
    var cell = $('[data-day="' + now + '"]'); if (cell) { cell.classList.add('is-today'); cell.setAttribute('aria-current', 'date'); }
  }

  /* Pack the bag */
  var boxes = $$('[data-pack-item]'), count = $('[data-packed]'), hint = $('.bh-hint');
  function pack() {
    var n = 0;
    boxes.forEach(function (b) { if (b.checked) n++; $$('[data-item="' + b.dataset.packItem + '"]').forEach(function (g) { g.classList.toggle('is-off', !b.checked); }); });
    if (count) count.textContent = n;
  }
  if (boxes.length) { boxes.forEach(function (b) { b.addEventListener('change', pack); }); if (hint) hint.hidden = false; pack(); }

  /* Stage: price, quantities and the marked column follow it */
  var stages = $$('input[name="stage"]');
  function stage() {
    var s = stages.filter(function (x) { return x.checked; })[0]; if (!s) return;
    stages.forEach(function (x) { x.closest('.lkr-i').classList.toggle('is-on', x === s); });
    $$('[data-price]').forEach(function (p) { p.textContent = s.dataset.priceV; });
    $$('[data-stage-name]').forEach(function (p) { p.textContent = s.dataset.name; });
    $$('[data-qty]').forEach(function (q) { q.textContent = q.dataset.qty.split(',')[+s.value]; });
    $$('[data-col]').forEach(function (c) { c.classList.toggle('is-on', c.dataset.col === s.value); });
  }
  if (stages.length) { stages.forEach(function (x) { x.addEventListener('change', stage); }); stage(); }

  /* Order-by: once the merchant's date has passed, say so instead of pretending */
  var ob = $('[data-order-by]');
  if (ob && today() > ob.dataset.orderBy) { var h = $('h2', ob); if (h) h.textContent = 'انتهى موعد الوصول قبل الدراسة، ويصلك في الأسبوع الأول'; }

  /* The bar steps aside while a buy button of the page itself is on screen */
  var bar = $('.lp-bar'), own = $$('main [data-buy]').filter(function (b) { return !bar || !bar.contains(b); });
  if (bar && own.length && 'IntersectionObserver' in window) {
    var onScreen = new Map(), io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { onScreen.set(e.target, e.isIntersecting); });
      bar.hidden = Array.from(onScreen.values()).some(Boolean);
    });
    own.forEach(function (b) { io.observe(b); });
  }

  if (typeof module !== 'undefined') module.exports = { offerState: offerState, daysLeft: daysLeft, daysText: daysText };
})();

/* Nafha: small enhancement layer. Every page is complete without it. */
(function () {
  var d = document;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var ar = d.documentElement.lang === 'ar';
  var live = d.createElement('p');
  live.className = 'sr';
  live.setAttribute('role', 'status');
  d.body.appendChild(live);

  /* home: the header lies on the photo, then turns into the plaster bar; the dock waits until the hero has passed */
  var hd = $('.hd--over'), dk = $('.dock');
  if (hd) {
    var stick = function () {
      var y = scrollY;
      hd.classList.toggle('is-stuck', y > 40);
      if (dk) dk.classList.toggle('is-down', y < 320);
    };
    stick();
    addEventListener('scroll', stick, { passive: true });
  }

  /* samples: five scents out of eight, the count is said in words */
  var sf = $('[data-samples]');
  if (sf) {
    var picks = $$('[data-pick]', sf), line = $('[data-picked]', sf);
    var W = ar
      ? ['اختر خمس روائح من القائمة.', 'اخترت واحدة، وبقيت أربع عيّنات.', 'اخترت اثنتين، وبقيت ثلاث عيّنات.', 'اخترت ثلاثًا، وبقيت عيّنتان.', 'اخترت أربعًا، وبقيت عيّنة واحدة.', 'اكتملت الخمس. أضفها للسلة.']
      : ['Choose five scents from the list.', 'One chosen, four to go.', 'Two chosen, three to go.', 'Three chosen, two to go.', 'Four chosen, one to go.', 'All five chosen. Add them to the cart.'];
    var on = function () { return picks.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).length; };
    picks.forEach(function (b) {
      b.addEventListener('click', function () {
        var was = b.getAttribute('aria-pressed') === 'true';
        if (!was && on() === 5) { line.textContent = ar ? 'الخمس مكتملة. ارفع واحدة لتبدّلها.' : 'Five is the full set. Take one out to swap it.'; return; }
        b.setAttribute('aria-pressed', !was);
        line.textContent = W[on()];
      });
    });
    sf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (on() < 5) { line.textContent = W[on()]; return; }
      said($('[data-add]', sf));
    });
  }

  /* add to cart: feedback in the button and for screen readers */
  function said(b) {
    var w = $('span', b) || b, t = w.textContent;
    if (b.dataset.busy) return;
    b.dataset.busy = '1';
    w.textContent = ar ? 'أُضيف' : 'Added';
    live.textContent = (ar ? 'أُضيف إلى السلة: ' : 'Added to cart: ') + b.dataset.add;
    setTimeout(function () { w.textContent = t; b.dataset.busy = ''; }, 1600);
  }
  $$('[data-add]').forEach(function (b) { if (b.type !== 'submit') b.addEventListener('click', function () { said(b); }); });

  /* save toggle */
  $$('[aria-pressed]:not([data-pick])').forEach(function (b) {
    b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
  });

  /* product: the chosen size sets the price beside it and in the sticky bar */
  $$('.opts input[data-p]').forEach(function (i) {
    var put = function () {
      if (!i.checked) return;
      $$('.buy__price .price b,.buybar .price b').forEach(function (b) { b.textContent = i.dataset.p; });
      $$('[data-size]').forEach(function (b) { b.textContent = i.dataset.n; });
    };
    i.addEventListener('change', put); put();
  });

  /* phone: the bottom bar steps aside while the main button itself is on screen */
  var bar = $('.buybar'), main = $('.buy__go .btn');
  if (bar && main && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { bar.classList.toggle('is-down', e[0].isIntersecting); }).observe(main);

  $$('.qty').forEach(function (q) {
    var o = $('output', q);
    q.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]');
      if (b) { o.textContent = Math.max(1, Number(o.textContent) + Number(b.dataset.q)); sum(); }
    });
  });

  /* cart: line totals, summary, delivery bar, delete, empty state. On Salla these come from the cart API */
  var cart = $('[data-state=full]'), none = $('[data-state=empty]');
  function money(n) { return (Math.round(n * 100) / 100).toString(); }
  function empty() { cart.hidden = true; none.hidden = false; $$('.ico__n').forEach(function (n) { n.hidden = true; }); }
  function sum() {
    if (!cart) return;
    var n = 0, t = 0, g = $('[data-gift]').checked;
    $$('.ci', cart).forEach(function (c) {
      var k = Number($('output', c).textContent), p = k * Number(c.dataset.price);
      n += k; t += p; $('.ci__s b', c).textContent = p;
    });
    if (!n) { empty(); return; }
    var free = t >= 300, all = t + (g ? 15 : 0) + (free ? 0 : 25);
    var sr = ar ? ' ر.س' : ' SAR';
    $('[data-count]').textContent = (ar ? 'المنتجات (' : 'Products (') + n + ')';
    $('[data-sub]').textContent = t + sr;
    $('[data-wrap]').hidden = !g; $('[data-card]').hidden = !g;
    $('[data-shipping]').textContent = free ? (ar ? 'مجاني' : 'Free') : 25 + sr;
    $('[data-ship]').textContent = free ? (ar ? 'التوصيل مجاني لطلبك، لأنه فوق 300 ر.س' : 'Delivery is free, your order is over 300 SAR') : ar ? 'أضف ' + (300 - t) + ' ر.س ليصير التوصيل مجانيًا' : 'Add ' + (300 - t) + ' SAR for free delivery';
    $('.ship__bar i').style.width = Math.min(100, t / 3) + '%';
    $('[data-total] b').textContent = all;
    $('[data-vat]').textContent = (ar ? 'منها ضريبة 15%: ' : 'Includes 15% VAT: ') + money(all * 15 / 115) + sr;
    $$('.ico__n').forEach(function (x) { x.textContent = n; });
    live.textContent = (ar ? 'الإجمالي ' : 'Total ') + all + sr;
  }
  if (cart) {
    $$('.ci__x').forEach(function (b) {
      b.addEventListener('click', function () { b.closest('.ci').remove(); sum(); var x = $('.ci__x'); if (x) x.focus(); });
    });
    $('[data-gift]').addEventListener('change', sum);
    var msg = $('#card-msg'), left = $('[data-left]');
    var count = function () { left.textContent = ar ? 'بقي ' + (160 - msg.value.length) + ' حرفًا' : (160 - msg.value.length) + ' characters left'; };
    msg.addEventListener('input', count); count();
    if (/[?&]state=empty/.test(location.search)) empty();
  }

  /* applied filter chips */
  $$('.tools__on button').forEach(function (b) { b.addEventListener('click', function () { b.parentNode.remove(); }); });

  /* drawers (menu, search, filters): focus moves in, Escape closes, focus returns */
  $$('[data-open]').forEach(function (op) {
    var dr = d.getElementById(op.dataset.open);
    if (!dr) return;
    dr.setAttribute('role', 'dialog');
    dr.setAttribute('aria-modal', 'true');
    var show = function (s) {
      dr.hidden = !s;
      op.setAttribute('aria-expanded', s);
      d.body.style.overflow = s ? 'hidden' : '';
      (s ? $('input[type=search]', dr) || $('[data-close]', dr) : op).focus();
    };
    op.addEventListener('click', function () { show(true); });
    dr.addEventListener('click', function (e) {
      if (e.target === dr || e.target.closest('[data-close]') || e.target.closest('a')) show(false);
    });
    d.addEventListener('keydown', function (e) {
      if (dr.hidden) return;
      if (e.key === 'Escape') show(false);
      if (e.key === 'Tab') {
        var a = $$('a,button,input', dr), i = a.indexOf(d.activeElement);
        if (e.shiftKey && i === 0) { a[a.length - 1].focus(); e.preventDefault(); }
        else if (!e.shiftKey && i === a.length - 1) { a[0].focus(); e.preventDefault(); }
      }
    });
  });

  /* gift finder: the caption follows the choice */
  var gf = $('.gift__ask'), gh = $('.gift__floor h3');
  if (gf && gh) {
    gf.addEventListener('change', function () {
      gh.textContent = $$('input:checked+span', gf).map(function (x) { return x.textContent; }).join(ar ? '، ' : ', ');
    });
  }
})();

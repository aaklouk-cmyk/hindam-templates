/* Nafha: behaviour for the pages added 25 Dec. Pages are readable without it. */
(function () {
  var d = document, q = new URLSearchParams(location.search);
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var live = d.createElement('p');
  live.className = 'sr'; live.setAttribute('role', 'status'); d.body.appendChild(live);
  var hits = $('[data-view=hits]'), none = $('[data-view=none]');
  function view(ok) { hits.hidden = !ok; none.hidden = ok; }
  var plain = function (s) { return s.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').trim(); };

  /* search: ?q=none is the no-result state; other words filter what is on the page */
  var sq = $('#sq');
  if (sq) {
    var w = q.get('q');
    if (w === 'none') w = 'صندل';
    if (w) {
      sq.value = w;
      var n = 0, k = plain(w), left = {};
      [['prod', '.card'], ['art', '.po'], ['page', '.pgs li']].forEach(function (g) {
        var c = 0;
        $$('#g-' + g[0] + ' ' + g[1]).forEach(function (x) {
          var on = plain(x.textContent).indexOf(k) > -1;
          x.hidden = !on; if (on) c++;
        });
        $('#g-' + g[0]).hidden = !c; left[g[0]] = c; n += c;
      });
      $$('[data-jump] a').forEach(function (a) {
        var c = left[a.getAttribute('href').slice(3)];
        $('b', a).textContent = c; a.parentNode.hidden = !c;
      });
      $('[data-count-line]').textContent = n ? 'النتائج لكلمة «' + w + '»: ' + n : 'لا نتائج لكلمة «' + w + '»';
      $('[data-q]').textContent = w; view(n > 0);
      d.title = w + ' | ضوع';
    }
  } else if (hits && q.get('state') === 'empty') view(false);

  /* fields */
  function bad(f, on) {
    var i = $('input:not(.sr)', f);
    f.classList.toggle('is-bad', on); i.setAttribute('aria-invalid', on); $('.fld__e', f).hidden = !on;
  }
  function ok(i) {
    var v = i.value.trim();
    if (i.id === 'em') return /^\S+@\S+\.\S{2,}$/.test(v);
    if (i.id === 'mb') return /^5\d{8}$/.test(v.replace(/\s/g, ''));
    if (i.id === 'bd') return !v || new Date(v) < new Date();
    if (i.id === 'tl') return /^\S+@\S+\.\S{2,}$/.test(v) || /^(\+?\d[\d ]{7,})$/.test(v);
    return !!v;
  }
  function check(form) {
    var first = null;
    $$('[data-f]', form).forEach(function (f) {
      var i = $('input:not(.sr)', f), b = !ok(i);
      bad(f, b); if (b && !first) first = i;
    });
    return first;
  }
  $$('[data-f] input').forEach(function (i) {
    i.addEventListener('input', function () { var f = i.closest('[data-f]'); if (f.classList.contains('is-bad') && ok(i)) bad(f, false); });
  });
  var pf = $('[data-profile]');
  if (pf) {
    var good = $('[data-saved]'), no = $('[data-bad]');
    var save = function () { var f = check(pf); good.hidden = !!f; no.hidden = !f; if (f) f.focus(); };
    pf.addEventListener('submit', function (e) { e.preventDefault(); save(); });
    var s = q.get('state');
    if (s === 'saved') save();
    if (s === 'error') { $('#em').value = 'reem@example'; $('#mb').value = '05012'; save(); }
  }
  var tell = $('[data-tell]');
  if (tell) tell.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = check(tell); if (f) { f.focus(); return; }
    $('.tell__k', tell).hidden = false; $('.fld', tell).hidden = true; $('.btn', tell).hidden = true;
  });
  var cm = $('.cm__f');
  if (cm) cm.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('#cm-t'); if (!t.value.trim()) { t.focus(); return; }
    $('.btn', cm).textContent = 'وصل تعليقك، يظهر بعد المراجعة'; $('.btn', cm).disabled = true;
  });

  /* copy and simple confirmations */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.copy || location.href.split('#')[0], t = $('span', b);
      var done = function () { live.textContent = 'نُسخ'; if (t) { t.textContent = 'نُسخ الرابط'; setTimeout(function () { t.textContent = 'انسخ الرابط'; }, 1800); } };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () { live.textContent = v; }); else live.textContent = v;
    });
  });
  $$('[data-say]').forEach(function (b) {
    b.addEventListener('click', function () { b.textContent = b.dataset.say; live.textContent = b.dataset.say; b.disabled = true; });
  });
})();

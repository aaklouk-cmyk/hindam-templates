/* Toul pages.js: enhancement for the pages in pages.css. Everything is readable without it. */
(() => {
  const d = document;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const q = new URLSearchParams(location.search);

  /* search: filters the sample results by the typed word; ?q=none shows the no-results state */
  const found = $('[data-found]'), none = $('[data-none]');
  if (found && none && q.get('q')) {
    const plain = (s) => s.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').trim().toLowerCase();
    const word = q.get('q'), w = plain(word);
    $('#q').value = word === 'none' ? 'جينز' : word;
    $('#q').setAttribute('value', $('#q').value);
    $('[data-qtext]').textContent = $('#q').value;
    let total = 0;
    const count = {};
    $$('[data-hit]').forEach((x) => {
      const hit = plain(x.dataset.k).includes(w);
      x.hidden = !hit;
      count[x.dataset.hit] = (count[x.dataset.hit] || 0) + (hit ? 1 : 0);
      total += hit ? 1 : 0;
    });
    const words = { piece: ['قطعة', 'قطعتان', 'قطع'], post: ['مقال', 'مقالان', 'مقالات'], page: ['صفحة', 'صفحتان', 'صفحات'] };
    Object.keys(count).forEach((k) => {
      const n = count[k], b = $('[data-count="' + k + '"]');
      b.textContent = n;
      b.nextElementSibling.textContent = words[k][n === 1 ? 0 : n === 2 ? 1 : 2];
      $('[data-group="' + k + '"]').hidden = !n;
      b.closest('li').hidden = !n;
    });
    found.hidden = !total;
    none.hidden = !!total;
    if (!total) { $('[data-h]').textContent = 'لا نتائج لـ'; $('.tags--cnt').hidden = true; }
  }

  /* fields: an error is a word, an icon and a border, tied to its field */
  const bad = (i) => {
    const v = i.value.trim();
    if (i.required && !v) return true;
    if (i.type === 'email') return !/^\S+@\S+\.\S+$/.test(v);
    if (i.type === 'tel') return v.replace(/\D/g, '').replace(/^0/, '').length !== 9 && $('[data-sel]').textContent === '+966';
    return false;
  };
  const mark = (i, on) => {
    const box = i.closest('[data-f]') || i.closest('form'), e = $('.err', box);
    if (i.closest('[data-f]')) box.classList.toggle('is-bad', on);
    if (on) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
    if (e) e.hidden = !on;
  };
  const check = (f) => {
    const wrong = $$('input[required],textarea[required]', f).filter((i) => { const b = bad(i); mark(i, b); return b; });
    if (wrong[0]) wrong[0].focus();
    return !wrong.length;
  };
  $$('input[required],textarea[required]').forEach((i) => i.addEventListener('input', () => { if (i.hasAttribute('aria-invalid') && !bad(i)) mark(i, false); }));
  const pf = $('[data-profile]');
  if (pf) {
    const say = (ok) => { $('[data-saved]').hidden = !ok; $('[data-errs]').hidden = ok; };
    pf.addEventListener('submit', (e) => { e.preventDefault(); say(check(pf)); });
    if (q.get('state') === 'saved') say(true);
    if (q.get('state') === 'error') { $('#em').value = 'noura@example'; $('#mb').value = '50 000'; say(check(pf)); }
  }
  $$('form[data-form]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!check(f)) return;
    $('.okm', f).hidden = false;
    $('[type=submit]', f).disabled = true;
  }));

  /* delete account: a second, explicit step */
  const del = $('[data-del]');
  if (del) {
    const set = (o) => { $('#dl-c').hidden = !o; del.setAttribute('aria-expanded', String(o)); };
    del.addEventListener('click', () => { set(true); $('[data-del-no]').focus(); });
    $('[data-del-no]').addEventListener('click', () => { set(false); del.focus(); });
  }

  /* article: the tape mark follows the reading; share */
  const read = $('[data-read]'), prose = $('.prose');
  if (read && prose) {
    const move = () => {
      const b = prose.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.5 - b.top) / (b.height || 1)));
      read.style.top = 24 + p * 558 + 'px';
    };
    addEventListener('scroll', move, { passive: true });
    move();
  }
  $$('[data-rm]').forEach((b) => b.addEventListener('click', () => b.closest('.piece').remove()));
  $$('.stars input').forEach((i) => i.addEventListener('change', () => $$('.stars label').forEach((l) => l.classList.toggle('is-on', +$('input', l).value <= +i.value))));
  const url = encodeURIComponent(location.href), title = encodeURIComponent(d.title);
  $$('[data-share]').forEach((a) => { a.href = a.dataset.share === 'wa' ? 'https://wa.me/?text=' + title + '%20' + url : 'https://x.com/intent/post?text=' + title + '&url=' + url; });
  const copy = $('[data-copy]');
  if (copy) copy.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(location.href); } catch (e) { ok = false; }
    $('[data-copied]').textContent = ok ? 'نُسخ الرابط.' : 'لم يُنسخ. انسخيه من شريط العنوان.';
  });
})();

/* Services side: studio preview, order, follow, desk, bulk buyers. Prices come from Catalog.quote and Packs only.
   Orders live in this browser (store.js). Every value a person typed goes through esc() before it reaches the page. */
(() => {
  const root = document.documentElement; root.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Only pictures we made or kept ourselves may become a src.
  const src = u => /^(data:image\/(jpeg|png|webp);base64,[\w+/=]+|img\/[\w/-]+\.webp|\/_blob\/[\w-]+)$/.test(u || '') ? u : 'img/bg_clean_sq.webp';
  const money = n => `<bdi>${n.toLocaleString('en')}</bdi> ر.س`, plain = n => `${n.toLocaleString('en')} ر.س`;
  const say = m => { const e = $('#live'); if (e) { e.textContent = ''; setTimeout(() => { e.textContent = m; }, 60); } };
  const C = window.Catalog, K = window.Packs, KEY = 'hindam.orders.v1', DRAFT = 'hindam.draft.v1';
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return null; } };
  const NAME = { front: 'واجهة المتجر', photos: 'طقم صور المنتج', video: 'فيديو المنتج 3D' }, PIC = { front: 'front-sq', photos: 'after', video: 'turn-sq' }, PPIC = { 'itlaq-pack': 'shelf-15', 'ready-pack': 'shelf-40', 'brand-pack': 'shelf-80' };
  const INFO = { front: 'التسليم خلال 5 أيام عمل من الدفع، وجولتا تعديل.', photos: 'التسليم خلال 48 ساعة من الدفع، وجولة تعديل واحدة.', video: 'التسليم خلال 72 ساعة من الدفع، وجولة تعديل واحدة.' };
  const isPack = id => !!K.pack(id), label = o => isPack(o.service) ? `باقة ${K.pack(o.service).name}` : NAME[o.service] || NAME.photos;
  const LINE = { base: 'السعر الأساسي', extra: 'منتجات إضافية', bulk: 'سعر الكمية', video: 'فيديو 3D لمنتج واحد', season: 'نسخة لموسم ثانٍ' };
  function quote(o) {
    const p = K.pack(o.service); if (p) return { pack: p, lines: [{ t: `باقة ${p.name}`, sar: p.sar }], sar: p.sar, usd: p.usd, products: 0 };
    const q = C.quote(o); return { ...q, lines: q.lines.map(l => ({ t: (l.key === 'base' ? NAME[q.service] : LINE[l.key]) + (l.n > 1 ? ` × ${l.n}` : ''), sar: l.sar })) };
  }
  const names = s => String(s || '').split(/\n+/).map(x => x.trim()).filter(Boolean).join('، ');
  const sceneName = id => (C.scenes.find(s => s.id === id) || { name: [''] }).name[0];
  const when = t => { try { return new Date(t).toLocaleDateString('ar-u-nu-latn', { day: 'numeric', month: 'long' }); } catch { return ''; } };
  /* five stages: same ids as the catalogue; full-store packages read them their own way */
  const IDS = C ? C.statuses.map(s => s.id) : [], at = o => Math.max(0, IDS.indexOf(o.status));
  const STAGE = { new: 'وصل الطلب', first: 'أول صورة', pay: 'الدفع', work: 'نجهّز الباقي', done: 'التسليم' }, PSTAGE = { new: 'وصل الطلب', first: 'عرض السعر', pay: 'الدفع', work: 'نجهّز المتجر', done: 'التسليم' };
  const stage = (o, id = o.status) => (isPack(o.service) ? PSTAGE : STAGE)[id];
  const HEAD = { new: ['وصلنا طلبك', 'نراجع صور منتجك، وتصلك أول صورة خلال 24 ساعة.'], first: ['أول صورة جاهزة', 'كبّرها وراجع الكتابة واللون. القرار لك، ولم تدفع شيئًا بعد.'], pay: ['بقي الدفع', 'وافقت على أول صورة. نكمل الباقي بعد وصول الدفعة.'], work: ['نجهّز الباقي', 'نراجع كل صورة حرفًا بحرف مع منتجك.'], done: ['ملفاتك جاهزة', 'نزّلها وارفعها في متجرك.'] };
  const PHEAD = { new: ['وصلنا طلبك', 'نراجع تفاصيل متجرك ونكتب لك عرض سعر بالنطاق وموعد البدء.'], first: ['عرض السعر جاهز', 'اقرأه كاملًا قبل أن توافق. لم تدفع شيئًا بعد.'], pay: ['بقيت الدفعة الأولى', 'يبدأ العد بعد ثلاثة أمور: الدفعة، واكتمال المحتوى، وقبول دعوتك لنا في لوحة المتجر.'], work: ['نجهّز متجرك', 'تراه يكتمل داخل لوحة متجرك، وننهيه بطلب تجريبي من الجوال.'], done: ['متجرك جاهز', 'راجعه من جوالك، ومعه فيديو قصير يشرح إضافة منتج ومتابعة طلب.'] };
  const picOf = o => o.first || o.preview || (o.photos || [])[0] || `img/${PPIC[o.service] || PIC[o.service] || PIC.photos}.webp`;
  /* five stages as one quiet line; the picture of the order beside it */
  function lift(o) {
    const i = at(o), dn = o.declined;
    return `<div class="w-lift"><div class="w-lift__d"><img src="${esc(src(picOf(o)))}" alt=""><p><b>${dn ? 'أُلغي' : stage(o)}</b>${dn ? '<small>دون دفع</small>' : o.revise ? '<small>تعديل مطلوب</small>' : ''}</p></div><ol class="w-marks" aria-label="مراحل الطلب">${IDS.map((id, k) => `<li class="${dn ? '' : k < i ? 'past' : k === i ? 'now' : ''}"${k === i && !dn ? ' aria-current="step"' : ''}><b>${stage(o, id)}${k < i ? '<span class="sr">، تمت</span>' : ''}</b></li>`).join('')}</ol></div>`;
  }
  const thumb = o => `<img src="${esc(src(picOf(o)))}" alt="">`;
  const state = o => o.declined ? 'أُلغي دون دفع' : o.revise ? 'تعديل مطلوب' : stage(o);
  // store.js stays quiet when the browser refuses to save, so check after each write.
  async function patch(id, ch) { await Store.patch(id, ch); const r = (saved() || []).find(o => o.id === id); return !!r && Object.keys(ch).every(k => JSON.stringify(r[k]) === JSON.stringify(ch[k])); }
  const NOSAVE = 'لم يحفظ المتصفح هذا التغيير. قد تكون مساحته ممتلئة أو التصفح خاصًا.';

  /* ---------- sample orders, always marked as samples ---------- */
  async function sample(i = 0) {
    const S = [
      { o: { service: 'photos', products: 1, video: false, season: false, picks: ['ruman', 'sand'], item: 'قهوة مختصة 250 جم', name: 'طلب مثال', contact: 'example@example.com', store: '', notes: '' }, p: { status: 'first', first: 'img/after.webp', photos: ['img/before.webp'] } },
      { o: { service: 'front', products: 1, video: false, season: true, picks: ['ramadan'], item: 'قهوة مختصة\nتمر سكري', name: 'مثال ثانٍ', contact: 'sample@example.com', store: '', notes: 'نحتاجها قبل رمضان' }, p: { status: 'work', first: 'img/wide.webp', photos: ['img/before.webp'] } },
      { o: { service: 'ready-pack', products: 0, picks: [], theme: 'raed', item: 'متجر عناية، 32 منتجًا', name: 'مثال ثالث', contact: 'demo@example.com', store: '', notes: '' }, p: { status: 'new' } }];
    await new Promise(r => setTimeout(r, 4));   // store.js makes ids from the clock: never two in one millisecond
    const s = S[i], o = await Store.add({ ...s.o, sample: true }, null, []); const ok = await patch(o.id, s.p); return ok ? o : null;
  }
  const FILES = ['after', 'set1', 'set2'];
  async function step(o, to) { const ch = { status: to }; if (o.sample && to === 'done' && !(o.files || []).length && !isPack(o.service)) ch.files = (o.service === 'front' ? ['wide', 'set3', 'set4'] : FILES).map(f => `img/${f}.webp`); return patch(o.id, ch); }

  /* services: the two lists fold on a phone */
  if (innerWidth <= 760) $$('.w-need details').forEach(d => { d.open = false; });

  /* ---------- studio ---------- */
  if ($('#lab')) {
    const S = { product: 'coffee', scene: 'ruman', fmt: 'sq', scale: 1, tol: 22, title: '', cut: null, own: null, file: null }, q = new URLSearchParams(location.search);
    if (C.scenes.some(s => s.id === q.get('scene'))) S.scene = q.get('scene');
    const cache = {}, err = m => { $('#s-err').textContent = m; };
    const load = u => cache[u] ||= (async () => { let url = u; try { const r = await fetch(u); if (r.ok) url = URL.createObjectURL(await r.blob()); } catch { /* opened as a file: the direct path still shows */ } const i = new Image(); i.src = url; await i.decode(); return i; })().catch(e => { delete cache[u]; throw e; });
    const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const pcut = async id => { const i = await load(`img/cut_${id}.webp`), c = canvas(i.naturalWidth, i.naturalHeight); c.getContext('2d').drawImage(i, 0, 0); return c; };
    function ownCut() {
      const i = S.own, k = Math.min(1, 900 / Math.max(i.width, i.height)), w = Math.max(1, Math.round(i.width * k)), h = Math.max(1, Math.round(i.height * k)), c = canvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(i, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), clear = d.data[3] < 10 || d.data[(w - 1) * 4 + 3] < 10;
      const px = clear ? d.data : Studio.cutout(d.data, w, h, S.tol), b = Studio.bounds(px, w, h); if (!b || b.w * b.h < w * h * 0.004) return null;
      x.putImageData(new ImageData(new Uint8ClampedArray(px), w, h), 0, 0); const o = canvas(b.w, b.h); o.getContext('2d').drawImage(c, -b.x, -b.y); return o;
    }
    let turn = 0; const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches, wait = t => new Promise(r => setTimeout(r, t));
    async function paint(drop) {
      const me = ++turn, sc = C.scenes.find(s => s.id === S.scene), f = Studio.formats[S.fmt], cv = $('#cv'), st = $('#stage');
      const who = S.own ? 'منتجك' : C.products.find(p => p.id === S.product).name[0], cap = `${who}، مشهد ${sc.name[0]}`;
      if (drop && !calm) st.classList.add('w-wait'); $('#cap').textContent = cap;
      $('#s-go').href = `order.html?service=photos&scene=${S.scene}`;
      try {
        const [bg, cut] = await Promise.all([load(`img/bg_${S.scene}_${S.fmt}.webp`), S.own ? S.cut : pcut(S.product), drop && !calm ? wait(260) : 0]);
        if (me !== turn) return; cv.width = f.w; cv.height = f.h; st.style.setProperty('--g', sc.field);
        Studio.draw(cv.getContext('2d'), S.fmt, bg, cut, { scale: S.scale, title: S.title.trim(), color: sc.textOn, shade: sc.id === 'ruman' });
        cv.hidden = false; $('.w-stage__c img').hidden = true; st.classList.remove('w-wait'); cv.setAttribute('aria-label', cap + (S.title ? `، ${S.title}` : '')); clearTimeout(paint.t); paint.t = setTimeout(() => say(cap), 600);
      } catch { if (me === turn) st.classList.remove('w-wait'); if (me === turn) err('لم يُفتح المشهد. حدّث الصفحة وجرّب مرة أخرى.'); }
    }
    async function take(file) {
      err(''); if (!file) return; if (!/^image\//.test(file.type)) return err('هذا الملف ليس صورة. جرّب JPG أو PNG.');
      let b; try { b = await createImageBitmap(file); } catch { return err('لم نتمكن من قراءة الصورة. احفظها JPG وجرّب مرة أخرى.'); }
      const old = { own: S.own, cut: S.cut }; S.own = b; let c = null; try { c = ownCut(); if (!c) { S.tol = 10; c = ownCut(); } } catch { c = null; }
      if (!c) { Object.assign(S, old); return err('لم نميّز المنتج عن الخلفية. صوّره على خلفية سادة بلون مختلف عنه.'); }
      S.cut = c; S.file = file; $('#tolbox').hidden = false; $('#s-tol').value = S.tol; $$('[name=prod]').forEach(r => { r.checked = false; }); paint(true); say('أُضيفت صورتك إلى المشهد');
    }
    const snap = (w, qy) => { const cv = $('#cv'); if (cv.hidden) return ''; const k = Math.min(1, w / cv.width), c = canvas(Math.round(cv.width * k), Math.round(cv.height * k)); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', qy); };
    $('#lab').addEventListener('submit', e => e.preventDefault());
    $('#lab').addEventListener('change', e => { const x = e.target; if (x.name === 'prod') { S.product = x.value; S.own = S.cut = S.file = null; $('#tolbox').hidden = true; err(''); paint(true); } else if (x.name === 'scene') { S.scene = x.value; paint(true); } else if (x.name === 'fmt') { S.fmt = x.value; paint(true); } else if (x.id === 's-file') { take(x.files[0]); try { x.value = ''; } catch { /* host keeps it */ } } });
    $('#lab').addEventListener('input', e => { const x = e.target; if (x.id === 's-title') { S.title = x.value; paint(); } else if (x.id === 's-scale') { S.scale = +x.value; x.setAttribute('aria-valuetext', Math.round(S.scale * 100) + '%'); paint(); } else if (x.id === 's-tol' && S.own) { S.tol = +x.value; const c = ownCut(); if (c) { S.cut = c; paint(); } } });
    for (const ev of ['dragover', 'dragleave', 'drop']) $('#drop').addEventListener(ev, e => { e.preventDefault(); $('#drop').classList.toggle('over', ev === 'dragover'); if (ev === 'drop') take(e.dataTransfer.files[0]); });
    $('#s-save').addEventListener('click', async () => {
      let u = ''; try { u = snap(1200, .9); } catch { u = ''; } if (!u) return err('لم يسمح المتصفح بحفظ المعاينة. خذ لقطة شاشة بدلًا منها.');
      const name = 'hindam-preview.jpg'; try { const d = window.claude && window.claude.use ? await window.claude.use('downloads') : null; if (d) { await d.save({ filename: name, data: await (await fetch(u)).blob() }); return; } } catch { /* plain download below */ }
      const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); say('حُفظت المعاينة');
    });
    $('#s-go').addEventListener('click', () => {
      const d = { scene: S.scene, title: S.title.trim(), item: S.own ? '' : C.products.find(p => p.id === S.product).name[0], preview: '', photo: '' };
      try { d.preview = snap(700, .8); } catch { /* scene still travels in the link */ }
      try { if (S.own) { const k = Math.min(1, 900 / Math.max(S.own.width, S.own.height)), c = canvas(Math.round(S.own.width * k), Math.round(S.own.height * k)), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(S.own, 0, 0, c.width, c.height); d.photo = c.toDataURL('image/jpeg', .82); } } catch { /* they can add it in the order */ }
      try { sessionStorage.setItem(DRAFT, JSON.stringify(d)); } catch { /* private mode */ }
    });
    $$('[name=scene]').forEach(r => { r.checked = r.value === S.scene; }); paint(true);
  }

  /* ---------- order ---------- */
  if ($('#of')) {
    const form = $('#of'), q = new URLSearchParams(location.search), D = { service: 'photos', products: 1, video: false, season: false, picks: ['ruman', 'sand'], theme: '', files: [], preview: '' };
    let land = null, draft = null; const el = n => $(`[name="${n}"]`, form);   // not form.elements: "item" is a method there
    const set = q.get('service'); if (NAME[set] || isPack(set)) D.service = set;
    const th = K.theme(q.get('theme')), lq = q.get('landing'); land = lq ? K.landing(lq, q.get('theme')) : null; if (th) D.theme = th.id; else if (land) D.theme = land.theme;
    const n0 = Math.floor(+q.get('products')); if (n0 > 0) D.products = n0; if (q.get('video') === '1') D.video = true; if (q.get('season') === '1') D.season = true;
    const sc = q.get('scene'); if (C.scenes.some(s => s.id === sc && s.id !== 'clean')) D.picks = [sc, ...D.picks.filter(x => x !== sc)].slice(0, 2);
    try { draft = JSON.parse(sessionStorage.getItem(DRAFT)); } catch { draft = null; }
    const toBlob = u => { const [h, b] = u.split(','), s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: /data:([^;]+)/.exec(h)[1] }); };
    if (draft && draft.scene === sc) { if (/^data:image\/jpeg/.test(draft.preview)) D.preview = draft.preview; if (draft.item) el('item').value = draft.item; if (draft.title) el('notes').value = `الجملة على الصورة: ${draft.title}`; if (/^data:image\/jpeg/.test(draft.photo)) try { D.files.push(new File([toBlob(draft.photo)], 'منتجي.jpg', { type: 'image/jpeg' })); } catch { /* old browser */ } } else draft = null;
    const max = () => (C.services.find(s => s.id === D.service) || { max: 1 }).max, need = () => D.service === 'photos' ? 2 : 1, many = () => !isPack(D.service) && (D.service === 'front' || D.products > 1);
    const urls = new WeakMap(), urlOf = f => { if (!urls.has(f)) urls.set(f, URL.createObjectURL(f)); return urls.get(f); };
    const thumbs = () => { $('#thumbs').innerHTML = D.files.map((f, i) => `<span><img src="${esc(urlOf(f))}" alt="صورة ${i + 1}"><button type="button" data-rm="${i}" aria-label="احذف الصورة ${i + 1}"></button></span>`).join(''); };
    function draw(speak) {
      D.products = isPack(D.service) ? 1 : Math.min(max(), Math.max(1, D.products)); D.picks = D.picks.slice(0, need());
      $$('[data-for]').forEach(x => { x.hidden = !x.dataset.for.split(' ').includes(D.service); });
      $$('[name=service]').forEach(r => { r.checked = r.value === D.service; }); $$('[name=picks]').forEach(r => { r.checked = D.picks.includes(r.value); });
      el('video').checked = D.video; el('season').checked = D.season; el('theme').value = D.theme; $('#nn').value = D.products; $('#nn').max = max();
      $('[data-n="-1"]').disabled = D.products <= 1; $('[data-n="1"]').disabled = D.products >= max();
      $('#pk-l').textContent = need() === 2 ? 'اختر مشهدين' : 'اختر مشهدًا';
      const s = C.services.find(x => x.id === D.service); if (s) $('#qh').textContent = D.service === 'photos' ? (D.products >= C.BULK_FROM ? `سعر الكمية: ${C.BULK_PRICE} ر.س لكل منتج` : `كل منتج إضافي ${s.extra} ر.س، ومن ${C.BULK_FROM} منتجات ${C.BULK_PRICE} ر.س للمنتج`) : `كل منتج إضافي ${s.extra} ر.س`;
      const l = $('label[for=o-item]'), it = $('#o-item'); l.textContent = isPack(D.service) ? 'ماذا يبيع متجرك؟' : many() ? 'أسماء المنتجات، كل اسم في سطر' : 'اسم المنتج'; it.rows = many() ? 4 : 1; it.placeholder = isPack(D.service) ? 'مثال: عطور، 12 منتجًا' : many() ? 'قهوة إثيوبية 250 جم\nقهوة كولومبية 250 جم' : 'مثال: قهوة إثيوبية 250 جم';
      const w = $('#want'); w.hidden = !land; if (land) w.innerHTML = `صفحة الهبوط «${esc(land.name)}» من ${esc(K.theme(land.theme).name)}: ${D.service === 'brand-pack' ? 'نحسبها صفحة الهبوط المشمولة في باقتك إن كانت منشورة وقتها.' : 'نسجّلها مع طلبك، ولا تدخل في هذا السعر.'} <button type="button" data-noland>أزلها</button>`;
      const p = quote(D), pk = p.pack;
      $('#sum-b').innerHTML = `${D.preview ? `<img class="w-pre" src="${esc(src(D.preview))}" alt="معاينتك من صفحة التجربة">` : ''}<dl class="w-lines">${p.lines.map(x => `<div><dt>${esc(x.t)}</dt><dd>${money(x.sar)}</dd></div>`).join('')}</dl><p class="sum tot"><span>المجموع${pk ? ' تقريبًا' : ''}</span><b><bdi>${p.sar.toLocaleString('en')}</bdi><small>ر.س</small></b></p><p class="w-inf">${pk ? `السعر النهائي في عرض مكتوب قبل أي دفع. المدة ${esc(pk.time)} من اكتمال المحتوى والصلاحيات. تُدفع ${esc(pk.pay)}.` : INFO[D.service]}</p>`;
      $('#see').textContent = pk ? 'نرسل عرض سعر مكتوبًا قبل أي دفع. لا نطلب كلمة مرور متجرك.' : 'ترى أول صورة قبل أن تدفع. إن لم تعجبك فلا شيء عليك.'; $('#bar-t').textContent = plain(p.sar);
      if (speak) say(`المجموع ${plain(p.sar)}`);
    }
    const bad = (k, m) => { $(`[data-e="${k}"]`).textContent = m; const x = $(`#o-${k}`); if (x) x.setAttribute('aria-invalid', 'true'); }, ok = k => { const e = $(`[data-e="${k}"]`); if (e) e.textContent = ''; $(`#o-${k}`)?.removeAttribute('aria-invalid'); };
    form.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.n) { D.products += +b.dataset.n; draw(true); if (b.disabled) $('#nn').focus(); ok('item'); } else if (b.dataset.rm) { D.files.splice(+b.dataset.rm, 1); thumbs(); $('#e-files').textContent = ''; $('#o-files').focus(); say(`حُذفت الصورة، بقي ${D.files.length}`); } else if ('noland' in b.dataset) { land = null; draw(); $('#o-item').focus(); }
    });
    form.addEventListener('change', e => {
      const x = e.target;
      if (x.name === 'service') { D.service = x.value; if (!isPack(x.value) && D.picks.length < need()) D.picks = [...new Set([...D.picks, 'ruman', 'sand'])]; ok('picks'); ok('item'); draw(true); }
      else if (x.id === 'nn') { D.products = Math.floor(+x.value) || 1; draw(true); ok('item'); }
      else if (x.name === 'video' || x.name === 'season') { D[x.name] = x.checked; draw(true); }
      else if (x.name === 'theme') { D.theme = x.value; }
      else if (x.name === 'picks') { D.picks = x.checked ? [...D.picks, x.value].slice(-need()) : D.picks.filter(p => p !== x.value); $$('[name=picks]').forEach(p => { p.checked = D.picks.includes(p.value); }); ok('picks'); }
      else if (x.name === 'ok') ok('ok');
      else if (x.id === 'o-files') { const all = [...x.files], im = all.filter(f => /^image\//.test(f.type)), lost = all.length - Math.min(im.length, 5 - D.files.length); D.files = [...D.files, ...im].slice(0, 5); thumbs(); try { x.value = ''; } catch { /* host keeps it */ } $('#e-files').textContent = lost > 0 ? `${lost} من الملفات لم تُضف. الحد 5 صور JPG أو PNG.` : ''; }
    });
    form.addEventListener('input', e => { if (['item', 'name', 'contact'].includes(e.target.name) && e.target.value.trim()) ok(e.target.name); });
    form.addEventListener('submit', async e => {
      e.preventDefault(); const v = n => el(n).value.trim(), bads = [], er = (k, m) => { bad(k, m); bads.push(k); }; $$('[data-e]', form).forEach(x => ok(x.dataset.e)); $('#e-form').textContent = '';
      const contact = v('contact').replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15), list = v('item').split('\n').filter(x => x.trim()), pk = isPack(D.service);
      if (!pk && D.picks.length < need()) er('picks', need() === 2 ? 'اختر مشهدين.' : 'اختر مشهدًا واحدًا.');
      if (!list.length) er('item', pk ? 'اكتب ماذا يبيع متجرك.' : 'اكتب اسم المنتج.'); else if (!pk && D.service !== 'front' && D.products > 1 && list.length !== D.products) er('item', `طلبت ${D.products} منتجات وكتبت ${list.length}. اكتب كل اسم في سطر.`);
      if (!v('name')) er('name', 'اكتب اسمك.');
      if (!/^(\+?[\d\s-]{9,16}|[^\s@]+@[^\s@]+\.[^\s@]{2,})$/.test(contact)) er('contact', 'اكتب رقم واتساب كاملًا أو بريدًا صحيحًا.');
      if (!el('ok').checked) er('ok', 'نحتاج موافقتك حتى نعمل على الصور.');
      if (bads.length) { $('#e-form').textContent = bads.length === 1 ? 'بقي حقل واحد يحتاج إكمالًا.' : `بقيت ${bads.length} حقول تحتاج إكمالًا.`; ($(`#o-${bads[0]}`) || $(`[name=${bads[0]}]`)).focus(); return; }
      const b = $('[type=submit]', form); b.disabled = true;
      const row = { service: D.service, products: pk ? 0 : quote(D).products, video: D.service === 'photos' && D.video, season: D.service === 'front' && D.season, picks: pk ? [] : D.picks, theme: pk || D.service === 'front' ? D.theme : '', landing: land ? `${land.theme}/${land.id}` : '', item: list.join('\n'), name: v('name'), contact, store: v('store'), notes: v('notes') };
      const kept = id => (saved() || []).some(o => o.id === id);
      let o = await Store.add(row, D.preview ? toBlob(D.preview) : null, D.files), full = kept(o.id), lost = D.files.length - (o.photos || []).length;
      if (!full && D.files.length + !!D.preview) { o = await Store.add(row, null, []); full = kept(o.id); lost = D.files.length; }   // pictures were too heavy for this browser
      try { sessionStorage.removeItem(DRAFT); } catch { /* private mode */ }
      const d = $('#done'), price = money(quote(row).sar) + (pk ? ' تقريبًا' : '');
      d.innerHTML = `<div class="w-fin"><div>${full ? `<p class="w-code"><bdi>${esc(o.code)}</bdi></p>` : ''}<h2>${full ? 'حُفظ طلبك' : 'طلبك جاهز، لكنه لم يُحفظ'}</h2><p class="lead">${full ? `${esc(label(row))}، ${price}. الطلب محفوظ في هذا المتصفح فقط، ولم يصل إلى أحد لأن المنصة ما زالت نسخة معاينة.` : 'هذا المتصفح لا يسمح بالحفظ، ربما لأنه في وضع التصفح الخاص. ما كتبته ما زال في الصفحة، فافتحها في نافذة عادية وأرسل مرة أخرى.'}</p>${full && lost > 0 ? `<p><b>${lost === 1 ? 'صورة واحدة لم تُحفظ' : `${lost} صور لم تُحفظ`} لضيق مساحة المتصفح.</b> أضفها من صفحة المتابعة.</p>` : ''}<div class="w-acts">${full ? `<a class="btn" href="track.html?id=${encodeURIComponent(o.id)}">تابع الطلب</a>` : '<button class="btn" type="button" id="again">عُد إلى الطلب</button>'}</div></div></div>`;
      d.hidden = false; form.hidden = true; $('#bar').hidden = true; $('.w-odh .head__t').hidden = true; b.disabled = false; d.focus(); $('#again')?.addEventListener('click', () => { d.hidden = true; form.hidden = false; $('#bar').hidden = false; $('.w-odh .head__t').hidden = false; $('#sum').focus?.(); });
    });
    thumbs(); draw();
    /* the bar steps aside once the bill itself is on screen */
    if ('IntersectionObserver' in window) new IntersectionObserver(e => $('#bar').classList.toggle('off', e[0].isIntersecting), { threshold: .35 }).observe($('#sum'));
  }

  /* ---------- shared bits of follow and desk ---------- */
  const lines = o => `<dl class="w-kv">${[['الخدمة', esc(label(o)) + (o.products > 1 ? ` × ${o.products}` : '')], ['المنتج', esc(names(o.item))], ['السعر', money(quote(o).sar) + (isPack(o.service) ? ' تقريبًا' : '')], (o.picks || []).length && ['المشاهد', o.picks.map(p => esc(sceneName(p))).join('، ')], o.video && ['إضافة', 'فيديو 3D لمنتج واحد'], o.season && ['إضافة', 'نسخة لموسم ثانٍ'], o.theme && ['القالب', esc({ raed: 'رائد', own: 'قالب آخر من متجر سلة' }[o.theme] || (K.theme(o.theme) || { name: '' }).name)], o.landing && ['صفحة الهبوط', esc((l => l ? l.name : '')(K.landing(String(o.landing).split('/')[1], String(o.landing).split('/')[0])))], o.notes && ['ملاحظات', esc(o.notes)]].filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const log = o => (o.log || []).length ? `<div><h3>ما كُتب عن الطلب</h3><ul class="w-log">${o.log.map(n => `<li><small>${esc(n.who || '')}${n.at ? `، ${esc(when(n.at))}` : ''}</small>${esc(n.text)}</li>`).join('')}</ul></div>` : '';
  const pics = (a, t) => a.length ? `<div><h3>${t}</h3><div class="w-thumbs">${a.map((u, i) => `<span><img src="${esc(src(u))}" alt="صورة ${i + 1}"></span>`).join('')}</div></div>` : '';
  const card = (o, on, tagName = 'a') => `<${tagName} class="w-lo" ${tagName === 'a' ? `href="track.html?id=${encodeURIComponent(o.id)}"` : `type="button" data-open="${esc(o.id)}"`}${on ? ' aria-current="true"' : ''}>${thumb(o)}<span><b>${o.sample ? 'مثال: ' : ''}${esc(names(o.item)) || esc(label(o))}</b><small><bdi>${esc(o.code)}</bdi>، ${esc(label(o))}، ${esc(state(o))}</small></span></${tagName}>`;
  const byNew = a => a.sort((x, y) => y.at - x.at), all = async () => byNew(saved() || await Store.all());

  /* ---------- follow ---------- */
  if ($('#tk')) {
    const box = $('#tk'), blank = box.innerHTML; let cur = new URLSearchParams(location.search).get('id'), msg = '';
    const acts = o => {
            if (o.declined) return `<div class="w-acts"><a class="btn" href="order.html">ابدأ طلبًا آخر</a><button class="btn btn--w" type="button" data-act="undo">تراجع عن الإلغاء</button></div>`;
      if (o.status === 'first' && !o.revise) return `<div class="w-acts"><a class="btn" href="#acts">${isPack(o.service) ? 'اقرأ العرض وقرّر' : 'شاهد الصورة وقرّر'}</a></div>`;
      if (o.status === 'pay') return '<p class="w-note">هنا يظهر رابط الدفع بعد ربط بوابة دفع. نسخة المعاينة لا تأخذ أي مبلغ.</p>';
      return '';
    };
    const judge = o => { const pk = isPack(o.service), q = quote(o); return o.status !== 'first' || o.revise || o.declined ? '' : `<section class="w-judge" id="acts"><img src="${esc(src(picOf(o)))}" alt="${pk ? '' : 'أول صورة لمنتجك'}"><div><h2>${pk ? 'هل يناسبك العرض؟' : 'هل أعجبتك؟'}</h2><p class="w-p">${pk ? `${esc(label(o))} بسعر ${money(q.sar)}، والمدة ${esc(q.pack.time)}. الدفع: ${esc(q.pack.pay)}.` : `راجع الكتابة واللون. إن وافقت يصبح المطلوب ${money(q.sar)}، ونكمل الباقي بعد الدفع.`}</p>
        <div class="w-acts"><button class="btn" type="button" data-act="yes">${pk ? 'موافق على العرض' : 'أعجبتني، أكملوا'}</button><button class="btn btn--l" type="button" data-act="ask" aria-expanded="false" aria-controls="chg">أريد تعديلًا</button><button class="btn btn--l" type="button" data-act="no" aria-expanded="false" aria-controls="nope">لا تناسبني</button></div>
        <form id="chg" class="w-sub" hidden novalidate><div class="w-f"><label for="c-t">ما الذي نعدّله؟</label><textarea id="c-t" rows="2" maxlength="300" aria-describedby="e-c" placeholder="${pk ? 'مثال: نبدأ بعد أسبوعين' : 'مثال: قرّبوا المنتج، وخفّفوا الظل'}"></textarea><p class="w-err" id="e-c" role="alert"></p></div><button class="btn" type="submit">أرسل التعديل</button></form>
        <div class="w-sub" id="nope" hidden><p><b>لن تدفع شيئًا.</b> هل نغلق الطلب؟</p><div class="w-row"><button class="btn" type="button" data-act="close">نعم، ألغِ الطلب</button><button class="btn btn--z" type="button" data-act="keep">لا، عودة</button></div></div></div></section>`; };
    const files = o => { if (o.status !== 'done' || isPack(o.service)) return ''; const f = o.files || []; return `<div><h2>ملفاتك</h2>${f.length ? `<div class="w-fls">${f.map((u, i) => `<a href="${esc(src(u))}" download="${esc(o.code)}-${i + 1}"><img src="${esc(src(u))}" alt="">نزّل الملف ${i + 1}</a>`).join('')}</div>` : '<p class="w-note">لم تُرفق الملفات بعد. تظهر هنا فور إضافتها.</p>'}</div>`; };
    async function render(focus) {
      const list = await all(), o = list.find(x => x.id === cur), sky = $('.w-tk'); sky.classList.toggle('has', !!list.length);
      if (!list.length) { box.innerHTML = blank; return; }
      const pk = o && isPack(o.service), hd = o ? (o.declined ? ['أُلغي الطلب', 'لم تدفع شيئًا، ولا يلزمك شيء.'] : o.revise ? ['وصل تعديلك', 'نجهّز نسخة جديدة وتظهر هنا للموافقة.'] : (pk ? PHEAD : HEAD)[o.status]) : ['طلباتك', 'اختر طلبًا لترى مرحلته. الطلبات محفوظة في هذا المتصفح فقط.'];
      const rest = list.filter(x => x !== o), next = o && o.sample && !o.declined && o.status !== 'done' && !(o.status === 'first' && !o.revise), ask = o && !pk && !(o.photos || []).length && o.status !== 'done' && !o.declined;
      const more = o ? [files(o), ask ? `<div><h2>تنقصنا صور منتجك</h2><label class="w-drop"><input type="file" id="t-files" accept="image/*" multiple><span class="w-drop__i"><span><b>أضف من صورة إلى 5 صور</b><small>من الجوال تكفي، والملصق واضح</small></span></span></label><p class="w-err" id="e-t" role="alert"></p></div>` : '', log(o)].filter(Boolean) : [];
      box.innerHTML = (o ? `<div class="w-tk__g">${lift(o)}<div class="w-tk__t"><p class="w-code" id="tk-p">${o.sample ? '<span class="w-tag">طلب مثال</span>' : ''}<span><bdi>${esc(o.code)}</bdi>، ${esc(label(o))}</span></p><h1 id="st-h" tabindex="-1">${hd[0]}</h1><p class="w-p">${hd[1]}</p>${msg ? `<p class="w-err" role="alert">${esc(msg)}</p>` : ''}${acts(o)}
        ${next ? `<div class="w-note"><p>في الطلب الحقيقي ينقله صاحب الاستوديو. هنا يمكنك نقله لترى ما بعده.</p><button class="btn" type="button" data-act="next">${o.revise ? 'اعرض النسخة المعدّلة' : 'المرحلة التالية'}</button></div>` : ''}</div></div>${judge(o)}
        <section class="w-body">${more.length ? `<div>${more.join('')}</div>` : ''}<div><h2>تفاصيل الطلب</h2>${lines(o)}${pics(o.photos || [], 'صورك')}</div></section>` : `<div class="w-tk__g"><div class="w-tk__t"><h1 id="st-h" tabindex="-1">${hd[0]}</h1><p class="w-p">${hd[1]}</p></div></div>`) + (rest.length ? `<section class="w-more"${o ? '' : ' style="padding-top:24px"'}>${o ? '<h2>طلبات أخرى</h2>' : '<h2 class="sr">الطلبات</h2>'}<div class="w-ls">${rest.map(x => card(x)).join('')}</div></section>` : '');
      msg = ''; if (focus) $('#st-h')?.focus();
    }
    const get = async () => (await all()).find(x => x.id === cur), note = (o, text) => [...(o.log || []), { who: 'أنت', at: Date.now(), text }];
    const put = async (ch, m) => { if (!await patch(cur, ch)) msg = NOSAVE; await render(true); say(msg || m); };
    box.addEventListener('click', async e => {
      if (e.target.closest('[data-sample]')) { const o = await sample(0); if (!o) { say(NOSAVE); $('.w-tk__t', box).insertAdjacentHTML('beforeend', `<p class="w-err" role="alert">${NOSAVE}</p>`); return; } cur = o.id; try { history.replaceState(null, '', `?id=${o.id}`); } catch { /* sandboxed */ } return render(true); }
      const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, o = await get(); if (!o) return;
      const show = (id, on) => { $(`#${id}`).hidden = !on; $$('[aria-controls]', box).forEach(x => { if (x.getAttribute('aria-controls') === id) x.setAttribute('aria-expanded', on); }); };
      if (a === 'yes') put({ status: 'pay', log: note(o, isPack(o.service) ? 'وافقت على العرض' : 'وافقت على أول صورة') }, 'سُجّلت موافقتك');
      else if (a === 'ask') { show('nope', false); show('chg', true); $('#c-t').focus(); } else if (a === 'no') { show('chg', false); show('nope', true); $('[data-act=close]').focus(); } else if (a === 'keep') { show('nope', false); $('[data-act=no]').focus(); }
      else if (a === 'close') put({ declined: true, log: note(o, 'ألغيت الطلب دون دفع') }, 'أُلغي الطلب'); else if (a === 'undo') put({ declined: false, log: note(o, 'تراجعت عن الإلغاء') }, 'عاد الطلب');
      else if (a === 'next' && o.sample) { const ok = o.revise ? await patch(cur, { revise: false, first: 'img/set1.webp' }) : await step(o, C.nextStatus(o.status)); if (!ok) msg = NOSAVE; render(true); }
    });
    box.addEventListener('submit', async e => { e.preventDefault(); const v = $('#c-t').value.trim(); if (!v) { $('#e-c').textContent = 'اكتب التعديل أولًا.'; $('#c-t').setAttribute('aria-invalid', 'true'); $('#c-t').focus(); return; } const o = await get(); if (o) put({ revise: true, log: note(o, v) }, 'وصل تعديلك'); });
    box.addEventListener('change', async e => { if (e.target.id !== 't-files') return; const f = [...e.target.files].filter(x => /^image\//.test(x.type)).slice(0, 5); if (!f.length) { $('#e-t').textContent = 'اختر صورًا بصيغة JPG أو PNG.'; return; } const u = await Store.keepFiles(f); if (!u.length) { $('#e-t').textContent = 'لم نتمكن من قراءة الصور. جرّب صورًا أخرى.'; return; } put({ photos: u }, 'أُضيفت الصور'); });
    render();
  }

  /* ---------- desk ---------- */
  if ($('#dk')) {
    const box = $('#dk'), blank = box.innerHTML; let cur = '', only = '', msg = '';
    const live = o => !o.declined, inStage = (o, s) => s === 'x' ? o.declined : live(o) && o.status === s;
    async function render(focus) {
      const list = await all(); if (!list.length) { box.innerHTML = blank; $('#dk-s').textContent = 'شاشة صاحب الاستوديو وحده.'; return; }
      const open = list.find(o => o.id === cur), act = list.filter(live), real = act.filter(o => !o.sample);
      $('#dk-s').innerHTML = `عدد الطلبات ${act.length}، وقيمتها ${money(real.reduce((a, o) => a + quote(o).sar, 0))} دون الأمثلة.`;
      const G = [...IDS, ...(list.some(o => o.declined) ? ['x'] : [])], nm = s => s === 'x' ? 'أُلغي' : STAGE[s], show = G.filter(s => (!only || only === s) && list.some(o => inStage(o, s)));
      const i = open ? at(open) : 0, nx = open && IDS[i + 1], pv = open && IDS[i - 1], pk = open && isPack(open.service);
      const cnt = s => list.filter(o => inStage(o, s)).length;
      box.innerHTML = `<div class="w-stgs" role="group" aria-label="المراحل"><button type="button" data-only="" aria-pressed="${!only}"><span><b>${list.length}</b></span><span>كل الطلبات</span></button>${IDS.map((s, k) => `<button type="button" data-only="${s}" aria-pressed="${only === s}"><span><b>${cnt(s)}</b></span><span>${STAGE[s]}</span></button>`).join('')}</div>
      <div class="w-dk__g${open ? ' is-open' : ''}"><div class="w-dk__l">${show.map(s => `<section><h2>${nm(s)}</h2><div class="w-ls">${list.filter(o => inStage(o, s)).map(o => card(o, o.id === cur, 'button')).join('')}</div></section>`).join('') || '<p class="lead">لا طلبات في هذه المرحلة.</p>'}</div>
      <div class="w-dk__d">${open ? `<button class="btn btn--w w-back" type="button" data-back>كل الطلبات</button><header><h2 id="dk-h" tabindex="-1">${esc(names(open.item)) || esc(label(open))}</h2><p class="lead">${open.sample ? '<span class="w-tag">طلب مثال</span> ' : ''}<bdi>${esc(open.code)}</bdi>، ${esc(state(open))}</p></header>${msg ? `<p class="w-err" role="alert">${esc(msg)}</p>` : ''}
        ${open.declined ? '<p class="w-note">ألغاه العميل دون دفع. لا يلزم شيء.</p>' : `<div class="w-row">${nx ? `<button class="btn" type="button" data-to="${nx}" data-next>انقله إلى: ${stage(open, nx)}</button>` : ''}${pv ? `<button class="btn btn--w" type="button" data-to="${pv}">أعده إلى: ${stage(open, pv)}</button>` : ''}</div>`}
        <div class="w-dk__c"><div>${open.first ? `<img class="w-first" src="${esc(src(open.first))}" alt="أول صورة مرفقة">` : ''}${pk ? '' : `<label class="w-drop"><input type="file" id="d-first" accept="image/*"><span class="w-drop__i"><span><b>${open.first ? 'استبدل أول صورة' : 'أرفق أول صورة'}</b><small>تظهر للعميل فورًا وينتقل الطلب إلى «أول صورة»</small></span></span></label>${i >= 3 ? `<label class="w-drop"><input type="file" id="d-files" accept="image/*" multiple><span class="w-drop__i"><span><b>أرفق ملفات التسليم</b><small>${(open.files || []).length ? `المرفق الآن: ${open.files.length}` : 'حتى 5 ملفات'}</small></span></span></label>` : ''}`}${pics(open.photos || [], 'صور العميل')}
          <form id="d-note" novalidate><div class="w-f"><label for="d-t">ملاحظة يراها العميل</label><textarea id="d-t" rows="2" maxlength="300" aria-describedby="e-d"></textarea><p class="w-err" id="e-d" role="alert"></p></div><button class="btn" type="submit">أضف الملاحظة</button></form></div>
        <div><div><h3>العميل</h3><dl class="w-kv"><div><dt>الاسم</dt><dd>${esc(open.name)}</dd></div><div><dt>التواصل</dt><dd><bdi>${esc(open.contact)}</bdi></dd></div>${open.store ? `<div><dt>المتجر</dt><dd><bdi>${esc(open.store)}</bdi></dd></div>` : ''}<div><dt>وصل في</dt><dd>${esc(when(open.at))}</dd></div></dl></div><div><h3>الطلب</h3>${lines(open)}</div>${log(open)}<p><a href="track.html?id=${encodeURIComponent(open.id)}">افتح صفحة العميل</a></p></div></div>` : '<h2>اختر طلبًا</h2><p class="lead">تفاصيله وأزرار نقله تظهر هنا.</p>'}</div></div>`;
      msg = ''; if (focus) $(focus)?.focus();
    }
    const get = async () => (await all()).find(o => o.id === cur), put = async (ch, m, f = '#dk-h') => { if (!await patch(cur, ch)) msg = NOSAVE; await render(f); say(msg || m); };
    box.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('samples' in b.dataset) { b.disabled = true; let ok = true; for (const i of [2, 1, 0]) ok = !!await sample(i) && ok; await render(); if (!ok) { b.disabled = false; $('.empty', box)?.insertAdjacentHTML('beforeend', `<p class="w-err" role="alert">${NOSAVE}</p>`); } }
      else if ('only' in b.dataset) { only = b.dataset.only; await render(`[data-only="${only}"]`); }
      else if (b.dataset.open) { cur = b.dataset.open; await render('#dk-h'); } else if ('back' in b.dataset) { const k = cur; cur = ''; await render(`[data-open="${k}"]`); }
      else if (b.dataset.to) {
        const o = await get(), to = b.dataset.to; if (!o || o.declined || !IDS.includes(to)) return;
        if (to === 'first' && !isPack(o.service) && !o.first) { msg = 'أرفق أول صورة قبل نقل الطلب إلى هذه المرحلة.'; return render('#d-first'); }
        if (o.revise && to === 'pay') { msg = 'العميل طلب تعديلًا. أرفق النسخة الجديدة وانتظر موافقته.'; return render('#d-first'); }
        if (to === 'done' && !isPack(o.service) && !o.sample && !(o.files || []).length) { msg = 'أرفق ملفات التسليم أولًا.'; return render('#d-files'); }
        msg = await step(o, to) ? '' : NOSAVE; await render('#dk-h'); say(msg || `انتقل إلى ${stage(o, to)}`);
      }
    });
    box.addEventListener('change', async e => {
      const x = e.target; if (x.id !== 'd-first' && x.id !== 'd-files') return; const f = [...x.files].filter(z => /^image\//.test(z.type)), u = f.length ? await Store.keepFiles(x.id === 'd-first' ? f.slice(0, 1) : f) : [];
      if (!u.length) { msg = 'لم نتمكن من قراءة الملف. اختر صورة JPG أو PNG.'; return render('#dk-h'); }
      put(x.id === 'd-first' ? { first: u[0], status: 'first', revise: false } : { files: u }, x.id === 'd-first' ? 'أُرفقت أول صورة' : 'أُرفقت الملفات');
    });
    box.addEventListener('submit', async e => { e.preventDefault(); const v = $('#d-t').value.trim(); if (!v) { $('#e-d').textContent = 'اكتب الملاحظة أولًا.'; $('#d-t').focus(); return; } const o = await get(); if (o) put({ log: [...(o.log || []), { who: 'الاستوديو', at: Date.now(), text: v }] }, 'أُضيفت الملاحظة'); });
    render();
  }

  /* ---------- bulk buyers ---------- */
  if ($('#by')) {
    const fill = () => $$('.w-msg').forEach(m => { m.textContent = Partners.message(0, $('#b-store').value.trim(), $('#b-item').value.trim(), m.dataset.kind); });
    $('#by').addEventListener('input', e => { if (/^b-/.test(e.target.id)) fill(); });
    const n = new URLSearchParams(location.search).get('niche'), r = $$('[name=niche]').find(x => x.value === n); if (r) r.checked = true;
    $('#by').addEventListener('click', async e => {
      const b = e.target.closest('[data-copy]'); if (!b) return; const m = $('.w-msg', b.closest('.w-m')), last = $('span', b), was = 'انسخ الرسالة';
      const show = t => { last.textContent = t; say(t); clearTimeout(b.t); b.t = setTimeout(() => { last.textContent = was; }, 2600); };
      try { await navigator.clipboard.writeText(m.textContent); show('نُسخت الرسالة'); } catch { const g = document.createRange(); g.selectNodeContents(m); const s = getSelection(); s.removeAllRanges(); s.addRange(g); show('حددنا النص، انسخه من جهازك'); }
    });
  }
})();

/* «رتّب متجرك»: the rules sit in one table (RULES), decide() is pure, show() raises the openings of the facade and writes the answer.
   The home sentence arrives as ?sell=&goal=&need= and is translated by unpack(). */
(function (root) {
  const RULES = {
    themes: {
      nafha: { slug: 'nafha', name: 'نفحة', price: 289, page: 'theme-nafha.html' },
      samar: { slug: 'finjal', name: 'سَمَر', price: 289, page: 'theme-samar.html' },
      toul: { slug: 'sadl', name: 'طُول', price: 269, page: 'theme-toul.html' },
      mamsha: { slug: 'bastah', name: 'مَمشى', price: 369, page: 'theme-mamsha.html' }
    },
    // what you sell -> theme, why, photo scene, and what does not suit it
    sectors: {
      perfume: { name: 'عطور وعود وبخور', say: 'العطور', pic: 'nafha/img/p1n.jpg', theme: 'nafha', scene: 'oud', why: 'العطر لا يُشمّ من الشاشة، فالقالب يشرح الثبات والفوحان والحجم قبل السعر.', video: 'للقوارير غير الشفافة فقط، لأن الملصق يدور كاملًا. نحتاج ملفه أو صوره من كل الجهات.' },
      coffee: { name: 'قهوة وتمور وضيافة', say: 'القهوة والتمر', pic: 'finjal/img/p4.jpg', theme: 'samar', scene: 'ruman', why: 'مبني حول الصينية وعدد الضيوف، فيطلب العميل ما يكفي مجلسه.' },
      abaya: { name: 'عبايات وأزياء محتشمة', say: 'العبايات', pic: 'sadl/img/p2.jpg', theme: 'toul', scene: 'clean', why: 'الطول أول سؤال في العباية، وهنا هو أول ما تراه العميلة.', noVideo: 'الفيديو مخصّص للعلب والأكياس والقوارير غير الشفافة، ولا يناسب القماش. لم نضفه.' },
      digital: { name: 'منتجات رقمية ودورات', say: 'الدورات والملفات', pic: 'bastah/img/p10.jpg', theme: 'mamsha', scene: 'pist', why: 'يبيع الملف والدورة بوضوح: ماذا تشتري، ومتى يصلك.', noVideo: 'المنتج الرقمي ليس له علبة تدور في فيديو. لم نضفه.', noPhotos: 'طقم الصور للمنتجات التي تُلمس. منتجك ملف أو دورة، فلم نضفه، وواجهة المتجر أنفع لك.' },
      home: { name: 'منزل وهدايا', say: 'أغراض المنزل', pic: 'bastah/img/p4.jpg', theme: 'mamsha', scene: 'sand', why: 'يرتّب أقسامًا كثيرة من دون أن يضيع الزائر بينها.' },
      tech: { name: 'أجهزة وإلكترونيات', say: 'الأجهزة', pic: 'bastah/img/p1.jpg', theme: 'mamsha', scene: 'clean', why: 'بحث ظاهر وأقسام مرتّبة، لمن يعرف الجهاز الذي يريده.' },
      kids: { name: 'أطفال', say: 'أغراض الأطفال', pic: 'bastah/img/p5.jpg', theme: 'mamsha', scene: 'pist', why: 'ألوان مرحة وأقسام واضحة لأهل يتسوّقون على عجل.' },
      other: { name: 'منتجات أخرى', say: 'منتجات منوّعة', pic: 'bastah/img/p9.jpg', theme: 'mamsha', scene: 'clean', why: 'قالب متعدد الأقسام. هو الأقرب لك حتى نعرف منتجك أكثر.' }
    },
    seasons: {
      adha: { name: 'عيد الأضحى', on: '2027-05-16', date: '16 مايو 2027 (متوقع)' },
      school: { name: 'العودة للمدارس', on: '2027-08-22', date: '22 أغسطس 2027 (متوقع)' },
      national: { name: 'اليوم الوطني', on: '2027-09-23', date: '23 سبتمبر 2027' },
      white: { name: 'الجمعة البيضاء', on: '2027-11-26', date: '26 نوفمبر 2027' },
      ramadan: { name: 'رمضان 1448', on: '2027-02-08', date: '8 فبراير 2027 (متوقع)' },
      none: { name: 'بلا موسم' }
    },
    landingPrice: 349, // expected, a pack of three
    landings: {
      itlaq: ['ليلة واحدة، رائحة واحدة', 'تطلق بها عطرًا واحدًا قبل الموسم.'],
      'nafha/eid': ['هدية تُفتح مرتين', 'العطر أقرب هدية للعيد، والصفحة تبيعه مغلّفًا.'],
      ayyinah: ['جرّبه على ثوبك أولًا', 'من لا يعرف عطرك يبدأ بعيّنة، ثم يشتري الزجاجة.'],
      'eid-tray': ['كم ضيف عندك العيد؟', 'يختار عدد ضيوفه، فتترتّب له الصينية.'],
      dallah: ['دلّة واحدة تكفي عمر', 'قصة منتج واحد، تصلح طوال السنة.'],
      hadiya: ['صندوق يسبقك عند أهلك', 'صندوق هدية جاهز مع عرض الموسم.'],
      drop: ['سبع قطع، ثم يُقفل', 'كمية محدودة وصادقة تناسب عرضًا قصيرًا.'],
      tafseel: ['على طولك بالضبط', 'أداة المقاس تزيل أكبر تردّد عند شراء العباية.'],
      'sadl/eid': ['جاهزة قبل العيد', 'تعرض آخر يوم للطلب، فتشتري العميلة وهي مطمئنة.'],
      dawrah: ['تعلّم إكسل في ستة مساءات', 'صفحة دورة واحدة، تشرح ما يتعلّمه المشتري كل مساء.'],
      takhfeed: ['تخفيض بلا لفّ ولا دوران', 'سعر قبل وسعر بعد لمنتج واحد. استخدمها حين يكون عندك تخفيض حقيقي.'],
      madrasa: ['الحقيبة جاهزة', 'قائمة المدرسة كلها في طلب واحد.']
    },
    // theme (or theme/sector) -> season -> landing page
    pick: {
      nafha: { adha: 'nafha/eid', ramadan: 'itlaq', national: 'itlaq', '*': 'ayyinah' },
      samar: { adha: 'eid-tray', ramadan: 'hadiya', national: 'hadiya', white: 'hadiya', '*': 'dallah' },
      toul: { adha: 'sadl/eid', ramadan: 'sadl/eid', national: 'drop', white: 'drop', '*': 'tafseel' },
      mamsha: { '*': 'takhfeed' },
      'mamsha/digital': { white: 'takhfeed', national: 'takhfeed', '*': 'dawrah' },
      'mamsha/kids': { school: 'madrasa', '*': 'takhfeed' }
    },
    // landing pages by theme, by the short name the home sentence sends
    goals: {
      nafha: { itlaq: 'itlaq', eid: 'nafha/eid', ayyinah: 'ayyinah' },
      samar: { 'eid-tray': 'eid-tray', dallah: 'dallah', hadiya: 'hadiya' },
      toul: { drop: 'drop', tafseel: 'tafseel', eid: 'sadl/eid' },
      mamsha: { dawrah: 'dawrah', takhfeed: 'takhfeed', madrasa: 'madrasa' }
    },
    goalSeason: { eid: 'adha', 'eid-tray': 'adha', madrasa: 'school' }, // the rest carry no date of their own
    // where the store is now -> is each piece needed now?
    states: {
      none: { name: 'ما عندي متجر', say: 'لم يُفتح بعد', theme: true, landing: false, themeNote: 'تبدأ به متجرك.', landNote: 'لا تحتاجها الآن. افتح المتجر أولًا، ثم خذها مع أول إعلان.' },
      weak: { name: 'عندي متجر وشكله ضعيف', say: 'مفتوح وشكله ضعيف', theme: true, landing: 'season', themeNote: 'هذا ما يغيّر شكل متجرك.', landNote: 'لا موسم أمامك، فالقالب وحده يكفي الآن.' },
      sell: { name: 'متجري شغّال وأريد مبيعات أكثر', say: 'شغّال وأريد مبيعات أكثر', theme: false, landing: true, themeNote: 'اختياري. متجرك شغّال، فلا تغيّر القالب إلا إذا كان الشكل هو المشكلة.', landNote: '' }
    },
    setups: [
      { id: 'launch', order: 'itlaq-pack', upTo: 15, name: 'إطلاق', sar: 1490, usd: 397, time: '3 أيام عمل' },
      { id: 'ready', order: 'ready-pack', upTo: 40, name: 'متجر جاهز للبيع', sar: 2900, usd: 773, time: '5 إلى 7 أيام', banners: true },
      { id: 'full', order: 'brand-pack', upTo: 80, name: 'علامة كاملة', sar: 5500, usd: 1467, time: '10 إلى 14 يومًا', banners: true, landing: true }
    ]
  };
  const DEFAULT = { sector: 'perfume', state: 'weak', season: 'adha', photos: 3, front: false, video: false, setup: 0, goal: '' };
  const pickOf = (o, k, d) => (Object.prototype.hasOwnProperty.call(o, k) ? k : d);
  const valOf = (o, k, d) => (o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : d);
  const clampN = v => Math.min(30, Math.max(0, Math.floor(Number(v) || 0)));
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  function decide(raw, Catalog) {
    const a = { ...DEFAULT, ...raw };
    a.sector = pickOf(RULES.sectors, a.sector, 'other'); a.state = pickOf(RULES.states, a.state, 'weak'); a.season = pickOf(RULES.seasons, a.season, 'none');
    a.photos = clampN(a.photos);
    const sec = RULES.sectors[a.sector], st = RULES.states[a.state], theme = { id: sec.theme, ...RULES.themes[sec.theme] };
    const table = RULES.pick[sec.theme + '/' + a.sector] || RULES.pick[sec.theme], own = RULES.goals[sec.theme] || {}, asked = valOf(own, a.goal, ''), key = asked || table[a.season] || table['*'];
    const lp = { key, file: key.split('/').pop(), slug: theme.slug, name: RULES.landings[key][0], why: RULES.landings[key][1], price: RULES.landingPrice };
    lp.asked = !!asked; lp.now = st.landing === true || (st.landing === 'season' && (a.season !== 'none' || lp.asked));
    lp.note = lp.now ? '' : st.landNote;
    theme.now = st.theme; theme.why = sec.why; theme.note = st.themeNote;

    const services = [], tips = [], done = id => Catalog.services.find(s => s.id === id).time[0];
    const wantPhotos = a.photos > 0 && !sec.noPhotos, wantVideo = !!a.video && !sec.noVideo;
    if (a.photos > 0 && sec.noPhotos) tips.push({ id: 'noPhotos', text: sec.noPhotos });
    if (a.video && sec.noVideo) tips.push({ id: 'noVideo', text: sec.noVideo });
    if (wantVideo && sec.video) tips.push({ id: 'videoNote', text: sec.video });
    if (wantPhotos) { const q = Catalog.quote({ service: 'photos', products: a.photos }); services.push({ id: 'photos', n: q.products, sar: q.sar, time: done('photos'), detail: count(q.products) + '، 5 صور لكل منتج' }); }
    if (a.front) { const q = Catalog.quote({ service: 'front' }); services.push({ id: 'front', sar: q.sar, time: done('front'), detail: '3 بنرات، وصورة لكل منتج من أهم 5' }); }
    if (wantVideo) { // cheaper as an add-on when photos are ordered too
      const sar = wantPhotos ? Catalog.quote({ service: 'photos', products: a.photos, video: true }).sar - Catalog.quote({ service: 'photos', products: a.photos }).sar : Catalog.quote({ service: 'video' }).sar;
      services.push({ id: 'video', sar, addon: wantPhotos, time: done('video'), detail: wantPhotos ? 'لمنتج واحد، بسعر الإضافة لأنك طلبت الصور' : 'لمنتج واحد، 6 ثوانٍ طولي ومربع' });
    }
    if (a.setup) {
      const p = RULES.setups.find(x => a.setup <= x.upTo) || RULES.setups[2];
      services.push({ id: 'setup', pack: p.id, order: p.order, sar: p.sar, time: 'خلال ' + p.time + ' من اكتمال المحتوى', detail: 'باقة «' + p.name + '»، حتى ' + p.upTo + ' منتجًا. السعر النهائي في عرض مكتوب' });
      if (a.state === 'sell') tips.push({ id: 'setupSell', text: 'متجرك شغّال، فغالبًا لا تحتاج تركيبًا من الصفر. واجهة المتجر بـ 749 ر.س قد تكفي.' });
      if (p.banners && a.front) tips.push({ id: 'frontInSetup', text: 'باقة «' + p.name + '» فيها 5 بنرات، فقد تستغني عن خدمة الواجهة وتوفّر 749 ر.س.', drop: 'front', label: 'احذف الواجهة' });
      if (p.landing && lp.now) { lp.included = true; lp.note = 'باقة «علامة كاملة» فيها صفحة هبوط، فلا تشترِ الحزمة الآن.'; }
      tips.push({ id: 'raed', text: 'نركّب اليوم على ثيم «رائد» المجاني من سلة. وحين يُنشر قالب «' + theme.name + '» تشتريه من سلة وتنقل متجرك إليه.' });
    }
    if (a.front && wantPhotos && a.photos <= 5) {
      const s = services.find(x => x.id === 'photos').sar;
      tips.push({ id: 'photosInFront', text: 'واجهة المتجر فيها صورة لكل منتج من أهم 5. إن كفتك صورة واحدة للمنتج، احذف طقم الصور ووفّر ' + fmt(s) + ' ر.س.', drop: 'photos', label: 'احذف طقم الصور' });
    }
    if (lp.now && !lp.included) tips.push({ id: 'plus', text: 'صفحة الهبوط تحتاج باقة «سلة بلس» أو أعلى، ونطاقًا خاصًا بمتجرك.' });
    if (a.season === 'ramadan') tips.push({ id: 'soon', text: 'رمضان قريب، والقوالب وصفحات الهبوط لم تُنشر بعد. ما يلحق الموسم هو الصور والواجهة، فابدأ بها.' });
    if (a.state === 'none' && !a.setup) tips.push({ id: 'free', text: 'القالب لم يُنشر بعد. تستطيع أن تفتح متجرك اليوم بثيم «رائد» المجاني من سلة، ثم تنتقل إلى «' + theme.name + '» حين ينزل.' });
    const ours = services.reduce((t, s) => t + s.sar, 0), salla = (theme.now ? theme.price : 0) + (lp.now && !lp.included ? lp.price : 0);
    // one order at a time: the store itself first, then the photos. A video priced as an add-on travels inside the photo order.
    const main = services.find(s => s.id === 'setup') || services[0] || null, rest = services.filter(s => s !== main && !s.addon);
    return { a, sec, st, theme, landing: lp, season: RULES.seasons[a.season], services, tips, ours, salla, main, rest, orderUrl: main ? orderUrl(main, a, sec, theme, lp) : '' };
  }
  function count(n) { return n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : n <= 10 ? n + ' منتجات' : n + ' منتجًا'; }
  function orderUrl(s, a, sec, theme, lp) {
    const q = new URLSearchParams({ service: s.order || s.id }); // same ids as the order page
    if (s.id === 'photos') { q.set('products', s.n); if (a.video && !sec.noVideo) q.set('video', '1'); }
    q.set('scene', a.season === 'ramadan' ? 'ramadan' : sec.scene); q.set('theme', theme.id); q.set('landing', lp.file);
    return 'order.html?' + q;
  }
  const NAMES = { photos: 'طقم صور المنتج', front: 'واجهة المتجر', video: 'فيديو المنتج 3D', setup: 'تركيب المتجر' };
  const SAY = { photos: 'صور المنتج', front: 'واجهة المتجر', video: 'فيديو المنتج 3D', setup: 'من يجهّزه' };
  function asText(d) {
    const L = ['خطة متجري من هندام', 'أبيع: ' + d.sec.name, 'القالب: ' + d.theme.name + '، السعر المتوقع ' + d.theme.price + ' ر.س' + (d.theme.now ? '' : ' (اختياري)'),
      'صفحة الهبوط: «' + d.landing.name + '»' + (d.landing.included ? ' (ضمن باقة التركيب)' : d.landing.now ? '، السعر المتوقع لحزمة من ثلاث ' + d.landing.price + ' ر.س' : ' (لاحقًا)')];
    if (d.season.date) L.push('الموسم: ' + d.season.name + '، ' + d.season.date);
    if (!d.services.length) L.push('الخدمات: لا شيء');
    d.services.forEach(s => L.push(NAMES[s.id] + ': ' + s.detail + '، ' + fmt(s.sar) + ' ر.س'));
    L.push('تدفعه لهندام: ' + fmt(d.ours) + ' ر.س', 'من متجر سلة لما ينزل: ' + fmt(d.salla) + ' ر.س (متوقع، لا يُدفع الآن)');
    return L.join('\n');
  }

  /* ---------- the page ---------- */
  function show(doc, d) {
    const $ = s => doc.querySelector(s), $$ = s => [...doc.querySelectorAll(s)];
    const put = (k, v) => $$(`[data-v="${k}"]`).forEach(e => { if (e.textContent !== v) e.textContent = v; });
    const vis = (sel, on) => $$(sel).forEach(e => { e.hidden = !on; });
    const pic = (k, src) => $$(`[data-img=${k}]`).forEach(i => { if (i.getAttribute('src') !== src) i.setAttribute('src', src); });
    $$('[data-paint]').forEach(e => { ['nafha', 'samar', 'toul', 'mamsha'].forEach(t => e.classList.toggle('t-' + t, t === d.theme.id)); });
    pic('theme', `img/t/${d.theme.slug}-d.webp`); pic('landing', `img/t/${d.landing.slug}-${d.landing.file}.webp`); pic('photo', d.sec.pic); pic('banner', `img/wide.webp`);
    const pack = d.services.find(x => x.id === 'setup'), size = pack ? { launch: 15, ready: 40, full: 80 }[pack.pack] : 15; pic('shelf', `img/shelf-${size}.webp`);
    put('setupAsk', fmt((RULES.setups.find(x => pack && x.id === pack.pack) || RULES.setups[0]).sar));
    // the sentence, same words as the home
    const need = d.services.map(s => SAY[s.id]);
    put('sSell', d.sec.say); put('sState', d.st.say); put('sSeason', d.a.season === 'none' ? 'بلا موسم' : d.season.name);
    put('sNeed', !need.length ? 'لا شيء' : need.length === 1 ? need[0] : need.slice(0, -1).join(' و') + ' و' + need[need.length - 1]);
    // openings: open = needed now
    const on = { theme: d.theme.now, landing: d.landing.now }; ['photos', 'front', 'video', 'setup'].forEach(k => { on[k] = d.services.some(s => s.id === k); });
    Object.keys(on).forEach(k => $$(`[data-open=${k}]`).forEach(e => e.classList.toggle('is-open', on[k])));
    put('theme', d.theme.name); put('themeWhy', d.theme.why); put('themeNote', d.theme.note); put('themePrice', fmt(d.theme.price));
    put('themeState', d.theme.now ? 'السعر المتوقع' : 'اختياري، والسعر المتوقع');
    put('landing', d.landing.name); put('landWhy', d.landing.why); put('landNote', d.landing.note); vis('[data-v=landNote]', !!d.landing.note);
    put('landPrice', d.landing.included ? 'ضمن الباقة' : fmt(d.landing.price)); vis('[data-has=landUnit]', !d.landing.included);
    put('landState', d.landing.included ? 'لا تدفع مرتين' : d.landing.now ? 'متوقع لكل ثلاث صفحات' : 'لاحقًا، متوقع لكل ثلاث صفحات');
    const season = d.a.season === 'none' ? '' : `${d.season.name}، ${d.season.date}`; put('season', season); vis('[data-has=season]', !!season);
    ['photos', 'front', 'video', 'setup'].forEach(id => {
      const s = d.services.find(x => x.id === id); vis(`[data-part=${id}]`, !!s); if (!s) return;
      put(id + 'Detail', s.detail); put(id + 'Price', fmt(s.sar)); put(id + 'Time', s.time);
      const url = orderUrl(s.addon ? d.services.find(x => x.id === 'photos') : s, d.a, d.sec, d.theme, d.landing);
      $$(`[data-order=${id}]`).forEach(l => { l.setAttribute('href', url); const t = l.querySelector('span'); if (t) t.textContent = s.addon ? 'تُطلب مع طقم الصور' : 'اطلب ' + NAMES[id]; });
    });
    vis('[data-part=nothing]', !d.services.length);
    const make = d.services.some(s => s.id !== 'setup');
    put('oursNote', !d.services.length ? 'لم تختر خدمة، فلا شيء عليك لنا.' : ((make ? 'ترى أول صورة قبل أن تدفع، وإن لم تعجبك فلا شيء عليك. ' : '') + (pack ? (pack.pack === 'launch' ? 'باقة التركيب تُدفع كاملة قبل البدء.' : 'باقة التركيب نصفها قبل البدء ونصفها عند التسليم.') : '')).trim());
    put('ours', fmt(d.ours)); put('salla', fmt(d.salla));
    put('sum', d.services.length ? `الخدمات ${fmt(d.ours)} ر.س` : 'بلا خدمات');
    const parts = []; if (d.theme.now) parts.push(`قالب ${d.theme.name} ${d.theme.price}`); if (d.landing.now && !d.landing.included) parts.push(`ثلاث صفحات هبوط ${d.landing.price}`);
    put('sallaParts', parts.length ? parts.join('، ') : 'لا شيء مطلوب الآن');
    $$('[data-go=order]').forEach(b => { b.hidden = !d.main; if (d.orderUrl) b.setAttribute('href', d.orderUrl); });
    put('orderLabel', d.main ? (d.rest.length ? 'ابدأ بطلب ' : 'اطلب ') + NAMES[d.main.id] : '');
    const box2 = $('[data-rest]'); if (box2) { box2.querySelectorAll('li').forEach(li => li.remove());
      d.rest.forEach(s => { const li = doc.createElement('li'), l = doc.createElement('a'); l.href = orderUrl(s, d.a, d.sec, d.theme, d.landing); l.textContent = NAMES[s.id] + '، ' + fmt(s.sar) + ' ر.س'; li.append(l); box2.append(li); }); }
    vis('[data-has=rest]', d.rest.length > 0);
    $$('[data-go=theme]').forEach(b => b.setAttribute('href', d.theme.page));
    $$('[data-go=landing]').forEach(b => b.setAttribute('href', `../${d.landing.slug}/landing/${d.landing.file}.html`));
    const box = $('[data-tips]'); box.textContent = '';
    d.tips.forEach(t => { const li = doc.createElement('li'), p = doc.createElement('p'); li.setAttribute('data-tip', t.id); p.textContent = t.text; li.append(p);
      if (t.drop) { const b = doc.createElement('button'); b.type = 'button'; b.className = 'btn'; b.setAttribute('data-drop', t.drop); b.textContent = t.label; li.append(b); } box.append(li); });
    vis('[data-has=tips]', d.tips.length > 0);
  }

  function read(form) {
    const f = n => form.elements[n], v = n => { const e = f(n); return e ? e.value : ''; }, c = n => !!(f(n) && f(n).checked);
    return { sector: v('sector'), state: v('state'), season: v('season'), photos: c('photos') ? Math.max(1, clampN(v('n'))) : 0, front: c('front'), video: c('video'), setup: c('setup') ? Number(v('size')) || 15 : 0 };
  }
  function fill(form, a) {
    const set = (n, val) => form.querySelectorAll(`[name=${n}]`).forEach(r => { r.checked = r.value === String(val); }), box = (n, on) => { form.elements[n].checked = on; };
    set('sector', a.sector); set('state', a.state); set('season', a.season); box('photos', a.photos > 0); if (a.photos) form.elements.n.value = a.photos;
    box('front', !!a.front); box('video', !!a.video); box('setup', !!a.setup); if (a.setup) set('size', a.setup);
    box('nothing', !(a.photos || a.front || a.video || a.setup));
  }
  const pack = a => new URLSearchParams({ ...(a.goal ? { goal: a.goal } : {}), sector: a.sector, state: a.state, season: a.season, photos: a.photos, front: +a.front, video: +a.video, setup: a.setup }).toString();
  function unpack(s) {
    const q = new URLSearchParams(s), a = { ...DEFAULT };
    // the home sentence: sell = theme, goal = landing page, need = one service
    if (q.has('sell')) {
      const sell = q.get('sell'), goal = q.get('goal') || '', known = !!valOf(valOf(RULES.goals, sell, {}), goal, '');
      a.sector = valOf({ nafha: 'perfume', samar: 'coffee', toul: 'abaya', mamsha: known && goal === 'dawrah' ? 'digital' : known && goal === 'madrasa' ? 'kids' : 'home' }, sell, DEFAULT.sector);
      if (known) { a.goal = goal; a.season = valOf(RULES.goalSeason, goal, 'none'); }
      const need = q.get('need'); if (['photos', 'video', 'front', 'setup'].includes(need)) { a.photos = need === 'photos' ? 1 : 0; a.front = need === 'front'; a.video = need === 'video'; a.setup = need === 'setup' ? 15 : 0; if (need === 'setup') a.state = 'none'; }
    } else if (q.has('goal')) a.goal = q.get('goal');
    ['sector', 'state', 'season'].forEach(k => { if (q.has(k)) a[k] = q.get(k); });
    if (q.has('photos')) a.photos = clampN(q.get('photos')); ['front', 'video'].forEach(k => { if (q.has(k)) a[k] = q.get(k) === '1'; });
    if (q.has('setup')) a.setup = [15, 40, 80].includes(+q.get('setup')) ? +q.get('setup') : 0;
    const byTheme = { nafha: 'perfume', samar: 'coffee', toul: 'abaya', mamsha: 'home' }, t = q.get('theme'); if (byTheme[t] && !q.has('sector')) a.sector = byTheme[t];
    a.sector = pickOf(RULES.sectors, a.sector, 'perfume'); a.state = pickOf(RULES.states, a.state, 'weak'); a.season = pickOf(RULES.seasons, a.season, 'none');
    a.goal = pickOf(RULES.goals[RULES.sectors[a.sector].theme], a.goal, '') ? a.goal : '';
    return a;
  }

  function start(win, Catalog) {
    const doc = win.document, form = doc.querySelector('[data-plan]'); if (!form) return;
    const KEY = 'hindam.plan', mem = { get() { try { return win.localStorage.getItem(KEY) || ''; } catch { return ''; } }, set(v) { try { win.localStorage.setItem(KEY, v); } catch { /* private mode */ } } };
    doc.documentElement.classList.add('js');
    const today = new Date(); // hide a season once its date has passed
    form.querySelectorAll('[name=season]').forEach(r => { const s = RULES.seasons[r.value], out = r.closest('label').querySelector('[data-days]'); if (!s.on) return; const days = Math.ceil((new Date(s.on + 'T00:00:00') - today) / 864e5); if (days < 0) r.closest('label').hidden = true; else if (out) out.textContent = days === 0 ? 'اليوم' : `باقي ${days} يومًا`; });
    const now = win.location.search.length > 1 ? win.location.search.slice(1) : mem.get();
    let goal = ''; if (now) { const a = unpack(now); goal = a.goal; fill(form, a); } // goal lives until the trade or the season changes
    let d; const live = doc.querySelector('[data-live]');
    const run = first => {
      const a = { ...read(form), goal }; d = decide(a, Catalog); show(doc, d); mem.set(pack(a));
      form.querySelector('[data-count]').hidden = !a.photos; form.querySelector('[data-size]').hidden = !a.setup;
      try { win.history.replaceState(null, '', '?' + pack(a)); } catch { /* file preview */ }
      if (!first && live) live.textContent = `واجهتك الآن: قالب ${d.theme.name}، وصفحة «${d.landing.name}»، والخدمات ${fmt(d.ours)} ريال.`;
      const out = doc.querySelector('[data-copybox]'); if (out && !out.hidden) out.querySelector('textarea').value = asText(d);
    };
    form.addEventListener('submit', e => { e.preventDefault(); run(); doc.getElementById('result').scrollIntoView(); });
    form.addEventListener('change', e => {
      const t = e.target, all = ['photos', 'front', 'video', 'setup'];
      if (t.name === 'nothing' && t.checked) all.forEach(n => { form.elements[n].checked = false; });
      if (t.name === 'nothing' && !t.checked && !all.some(n => form.elements[n].checked)) t.checked = true;
      if (all.includes(t.name)) form.elements.nothing.checked = !all.some(n => form.elements[n].checked);
      if (t.name === 'sector' || t.name === 'season') goal = '';
      if (t.name === 'n') t.value = Math.max(1, clampN(t.value));
      run();
    });
    form.addEventListener('input', e => { if (e.target.name === 'n' && e.target.value) run(); });
    form.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (!b) return; form.elements.n.value = Math.min(30, Math.max(1, clampN(form.elements.n.value) + Number(b.dataset.step))); run(); });
    doc.addEventListener('click', e => { const b = e.target.closest('[data-drop]'); if (!b) return; form.elements[b.dataset.drop].checked = false; run(); doc.getElementById('result').focus({ preventScroll: true }); });
    const btn = doc.querySelector('[data-copy]'), box = doc.querySelector('[data-copybox]'), msg = doc.querySelector('[data-copymsg]');
    btn.addEventListener('click', async () => {
      const text = asText(d), area = box.querySelector('textarea');
      try { await win.navigator.clipboard.writeText(text); box.hidden = true; msg.textContent = 'نسخنا الخطة. الصقها حيث تريد.'; }
      catch { box.hidden = false; area.value = text; area.focus(); area.select(); msg.textContent = 'المتصفح منع النسخ التلقائي. النص محدّد أمامك، انسخه بنفسك.'; }
    });
    run(true);
    const dock = doc.querySelector('.p-dock'); if (dock && win.IntersectionObserver) new win.IntersectionObserver(es => dock.classList.toggle('is-off', es[0].isIntersecting || es[0].boundingClientRect.top < 0)).observe(doc.getElementById('result'));
  }
  /* ---------- help search ---------- */
  const plain = t => t.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  function help(win) {
    const doc = win.document, box = doc.querySelector('[data-find]'); if (!box) return;
    const items = [...doc.querySelectorAll('.q')].map(e => ({ e, t: plain(e.textContent) })), out = doc.querySelector('[data-found]'), wasOpen = items.map(i => i.e.open);
    box.closest('form').hidden = false;
    const run = () => {
      const words = plain(box.value).split(/\s+/).filter(Boolean); let n = 0;
      items.forEach((i, k) => { const hit = words.every(w => i.t.includes(w)); i.e.hidden = !hit; if (hit) n++; i.e.open = words.length ? hit && n <= 2 : wasOpen[k]; });
      doc.querySelectorAll('.p-grp').forEach(g => { g.hidden = !g.querySelector('.q:not([hidden])'); });
      out.textContent = !words.length ? '' : n === 0 ? 'لا سؤال بهذه الكلمات. جرّب كلمة أقصر، مثل «دفع» أو «تركيب».' : n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالان' : n <= 10 ? n + ' أسئلة' : n + ' سؤالًا';
    };
    box.addEventListener('input', run); box.closest('form').addEventListener('submit', e => { e.preventDefault(); run(); });
  }

  /* ---------- tuner demo ---------- */
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const inkOn = h => (1.05 / (lum(h) + 0.05) >= 4.5 ? '#ffffff' : '#111111');
  const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  function tuner(win) {
    const doc = win.document, lab = doc.querySelector('[data-lab]'); if (!lab) return;
    const shop = lab.querySelector('.p-shop'), q = n => lab.querySelector(`[name=${n}]`), put = (k, v) => doc.querySelectorAll(`[data-o=${k}]`).forEach(e => { e.textContent = v; });
    const vars = (c, r, s) => [['--c', c], ['--ct', inkOn(c)], ['--rr', r + 'px'], ['--ss', s + 'px']].forEach(([k, v]) => shop.style.setProperty(k, v));
    let color = '#8A1F45', before = false;
    const draw = () => {
      const r = +q('radius').value, s = +q('space').value;
      if (before) vars('#707070', 0, 8); else vars(color, r, s);
      put('color', color.toUpperCase()); put('r', r + ' بكسل'); put('s', s + ' بكسل');
      put('rn', r <= 4 ? 'حادة' : r <= 12 ? 'خفيفة' : r <= 22 ? 'متوسطة' : 'ناعمة'); put('sn', s <= 12 ? 'مضغوطة' : s <= 20 ? 'عادية' : 'فسيحة');
      put('css', `:root {\n  --store-color: ${color};\n  --store-on-color: ${inkOn(color)};\n  --store-radius: ${r}px;\n  --store-space: ${s}px;\n}`);
      put('view', before ? 'المتجر كما كان' : 'المتجر بعد الضابط');
    };
    lab.addEventListener('input', e => {
      if (e.target.name === 'view') { before = e.target.value === 'before' && e.target.checked; draw(); return; }
      if (before) { before = false; const v = lab.querySelector('[name=view][value=after]'); if (v) v.checked = true; }
      if (e.target.name === 'color') color = e.target.value;
      if (e.target.name === 'hue') { color = hsl(+e.target.value, 0.7, 0.36); lab.querySelectorAll('[name=color]').forEach(c => { c.checked = false; }); }
      draw();
    });
    lab.querySelector('[data-reset]').addEventListener('click', () => { color = '#707070'; before = false; q('radius').value = 0; q('space').value = 8; const v = lab.querySelector('[name=view][value=after]'); if (v) v.checked = true; lab.querySelectorAll('[name=color]').forEach(c => { c.checked = false; }); draw(); });
    draw();
  }
  const api = { inkOn, RULES, DEFAULT, decide, show, asText, start, unpack, pack, orderUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.Plan = api; start(window, window.Catalog); help(window); tuner(window); }
})(typeof self !== 'undefined' ? self : this);

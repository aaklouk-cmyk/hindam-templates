/* Store setup packages: fixed prices, one place. USD is the binding price, SAR is for guidance.
   Also the names of our themes and landing pages, so a link can prefill the order. */
(function (root) {
  const packs = [
    { id: 'itlaq-pack', name: 'إطلاق', sar: 1490, usd: 397, time: '3 أيام عمل', items: 15, edits: 'جولة واحدة', support: 'غير مشمول', pay: 'كاملة قبل البدء', banners: 'غير مشمولة', brand: 'شعار نصي وألوان', links: 'الدفع والشحن', measure: 'غير مشمول', page: 'غير مشمولة',
      line: 'لمن يفتح متجره الأول ويريد أن يبيع هذا الأسبوع.' },
    { id: 'ready-pack', name: 'متجر جاهز للبيع', sar: 2900, usd: 773, time: 'من 5 إلى 7 أيام', items: 40, edits: 'جولتان', support: '14 يومًا', pay: 'نصفها قبل البدء ونصفها عند التسليم', banners: '5 بنرات', brand: 'شعار نصي وألوان', links: 'الدفع والشحن، وتقديم طلب تابي وتمارا', measure: 'البكسلات وGA4 وSEO أساسي', page: 'غير مشمولة',
      line: 'لمن سيبدأ إعلاناته من أول يوم.' },
    { id: 'brand-pack', name: 'علامة كاملة', sar: 5500, usd: 1467, time: 'من 10 إلى 14 يومًا', items: 80, edits: 'جولتان', support: '30 يومًا', pay: 'نصفها قبل البدء ونصفها عند التسليم', banners: '5 بنرات', brand: 'هوية بصرية كاملة', links: 'الدفع والشحن، وتقديم طلب تابي وتمارا', measure: 'البكسلات وGA4 وSEO أساسي', page: 'صفحة واحدة، مع تخصيص صفحة المنتج',
      line: 'لمن عنده منتج ثابت ويريد اسمًا يُعرف بشكله.' }
  ];
  const themes = [{ id: 'nafha', dir: 'nafha', name: 'نفحة' }, { id: 'samar', dir: 'finjal', name: 'سَمَر' }, { id: 'toul', dir: 'sadl', name: 'طُول' }, { id: 'mamsha', dir: 'bastah', name: 'مَمشى' }];
  const landings = [['nafha', 'itlaq', 'ليلة واحدة، رائحة واحدة'], ['nafha', 'eid', 'هدية تُفتح مرتين'], ['nafha', 'ayyinah', 'جرّبه على ثوبك أولًا'], ['samar', 'eid-tray', 'كم ضيف عندك العيد؟'], ['samar', 'dallah', 'دلّة واحدة تكفي عمر'], ['samar', 'hadiya', 'صندوق يسبقك عند أهلك'], ['toul', 'drop', 'سبع قطع، ثم يُقفل'], ['toul', 'tafseel', 'على طولك بالضبط'], ['toul', 'eid', 'جاهزة قبل العيد'], ['mamsha', 'dawrah', 'تعلّم إكسل في ستة مساءات'], ['mamsha', 'takhfeed', 'تخفيض بلا لفّ ولا دوران'], ['mamsha', 'madrasa', 'الحقيبة جاهزة']].map(([theme, id, name]) => ({ theme, id, name }));
  const pack = id => packs.find(p => p.id === id) || null;
  const theme = id => themes.find(t => t.id === id || t.dir === id) || null;
  const landing = (id, th) => { const t = theme(th), own = landings.filter(l => l.id === id); return own.find(l => t && l.theme === t.id) || (t ? null : own[0]) || null; };
  const api = { packs, themes, landings, pack, theme, landing };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Packs = api;
})(typeof self !== 'undefined' ? self : this);

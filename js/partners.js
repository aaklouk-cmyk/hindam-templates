/* Bulk-buyer guide: company types that buy in quantity, by store niche. No people, no scraped contacts. */
(function (root) {
  const niches = [
    { id: 'perfume', name: ['عطور وعود', 'Perfume and oud'] }, { id: 'coffee', name: ['قهوة', 'Coffee'] },
    { id: 'dates', name: ['تمور وضيافة', 'Dates and hosting'] }, { id: 'care', name: ['عناية وتجميل', 'Skin care'] }
  ];
  const kinds = {
    events: { name: ['شركات تنظيم المناسبات', 'Event companies'], why: ['تحتاج توزيعات للضيوف بكميات قبل كل مناسبة.', 'They need guest gifts in quantity before each event.'], where: ['أدلة الشركات ومواقعها الرسمية', 'Business directories and their own sites'], ask: ['توزيعات للضيوف، بالعدد والتاريخ المطلوبين', 'guest gifts in quantity'], say: 'يمكننا تجهيز توزيعات لضيوف مناسباتكم، بالعدد والتاريخ اللذين تحددونهما.' },
    corp: { name: ['شركات الهدايا المؤسسية', 'Corporate gift firms'], why: ['تجمع صناديق هدايا لموظفي الشركات وعملائها.', 'They build gift boxes for staff and clients.'], where: ['مواقعها الرسمية ونماذج الموردين', 'Their sites and supplier forms'], ask: ['منتج يدخل في صناديقها، بسعر كمية', 'a product for their gift boxes'], say: 'نقترح أن يكون منتجنا ضمن صناديق الهدايا التي تجهّزونها، ولدينا أسعار خاصة للكميات.' },
    hotel: { name: ['الفنادق والشقق المخدومة', 'Hotels and serviced flats'], why: ['ترحّب بضيوفها بمنتج محلي صغير.', 'They welcome guests with a small local product.'], where: ['صفحة المشتريات أو الموردين في مواقعها', 'Procurement pages on their sites'], ask: ['عبوة ترحيب صغيرة لغرف الضيوف', 'a small welcome pack for rooms'], say: 'نقترح عبوة ترحيب صغيرة توضع في غرف الضيوف، ويمكننا أن نرسل لكم عيّنة أولًا.' },
    office: { name: ['المكاتب ومساحات العمل', 'Offices and co-working spaces'], why: ['تطلب الصنف نفسه كل شهر.', 'They reorder the same item every month.'], where: ['مواقعها وصفحات التواصل العامة', 'Their sites and public contact pages'], ask: ['توريد شهري بكمية ثابتة', 'a fixed monthly supply'], say: 'يمكننا توريد المنتج لمكاتبكم كل شهر، بكمية وسعر ثابتين نتفق عليهما.' },
    cafe: { name: ['المقاهي', 'Cafés'], why: ['تعرض منتجات محلية على رفوفها.', 'They stock local products on their shelves.'], where: ['زيارة المقهى، أو نموذج التواصل', 'A visit or the contact form'], ask: ['رفّ تجربة لمدة شهر', 'a one-month trial shelf'], say: 'نقترح أن نجرّب عرض المنتج على رفّ عندكم لمدة شهر، ثم تقررون بعد أن تروا البيع.' },
    salon: { name: ['الصالونات والمنتجعات', 'Salons and spas'], why: ['تستخدم المنتج أمام العميلة ثم تبيعه لها.', 'They use it in front of the client, then sell it.'], where: ['حساباتها التجارية ونموذج التواصل', 'Business pages and contact form'], ask: ['عبوات تجربة، ثم كمية للبيع', 'salon trial packs'], say: 'نقترح أن نرسل لكم عبوات تجربة تستخدمونها في الصالون، ثم تقررون إن كنتم تريدون بيعه.' }
  };
  const map = { perfume: ['events', 'corp', 'hotel', 'salon'], coffee: ['office', 'corp', 'cafe', 'hotel'], dates: ['corp', 'events', 'hotel', 'office'], care: ['salon', 'hotel', 'corp', 'events'] };
  function message(l, store, product, kind) {
    const k = kinds[kind], s = store || (l ? '[your store]' : '[اسم متجرك]'), p = product || (l ? '[your product]' : '[منتجك]');
    return l ? `Hello, I run ${s}. We make ${p} and I would like to offer you ${k.ask[1]}. If this is relevant, who handles suppliers so I can send one page with prices and quantities? If not, no problem and I will not write again.`
      : `السلام عليكم ورحمة الله،\nمعكم ${s}، ونبيع ${p}.\n${k.say}\nمن المسؤول عن الموردين لديكم؟ نرسل إليه صفحة واحدة فيها المنتج والكميات والأسعار.\nوإن لم يناسبكم العرض الآن فشكرًا لوقتكم، ولن نكرر الرسالة.`;
  }
  const api = { niches, kinds, map, message };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Partners = api;
})(typeof self !== 'undefined' ? self : this);

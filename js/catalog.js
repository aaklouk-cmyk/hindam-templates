/* Catalogue and pricing. Plain data + one pure function, so tests can run it in Node. */
(function (root) {
  const USD = 3.75; // SAR per USD, fixed peg

  const services = [
    { id: 'front', img: 'front_card', price: 749, extra: 0, max: 1, hours: 120, unit: ['للمتجر كامل', 'for the whole store'],
      name: ['واجهة المتجر', 'Storefront look'],
      line: ['بنرات وصور لأهم 5 منتجات، كلها بستايل واحد.', 'Banners plus images of your top 5 products, one look.'],
      gets: [['3 بنرات للكمبيوتر والجوال', '3 banners, desktop and phone'], ['صورة لكل منتج من أهم 5', 'One image for each of 5 products'], ['3 صور ستوري للإعلان', '3 story images for ads'], ['ترتيب مقترح للصفحة الرئيسية', 'Suggested home page order']],
      time: ['خلال 5 أيام عمل من الدفع', 'Within 5 working days of payment'], edits: ['تعديلين', '2 rounds of edits'] },
    { id: 'photos', img: 'jar_pist_sq', price: 249, extra: 199, max: 30, hours: 48, unit: ['للمنتج الواحد', 'per product'],
      name: ['طقم صور المنتج', 'Product photo set'],
      line: ['5 صور لمنتج واحد، جاهزة للرفع في سلة.', '5 images of one product, ready to upload to Salla.'],
      gets: [['صورة بخلفية نظيفة للصفحة', 'Clean background shot'], ['مشهدين من اختيارك', 'Two scenes you pick'], ['لقطة قريبة للتفاصيل', 'Close-up of the details'], ['صورة مزايا مكتوبة بالعربي', 'Benefits image in Arabic'], ['وصف المنتج هدية', 'Product description, free']],
      time: ['خلال 48 ساعة من الدفع', 'Within 48 hours of payment'], edits: ['تعديل واحد', '1 round of edits'] },
    { id: 'video', img: 'coffee_ruman_sq', video: 'coffee_turn', price: 299, extra: 249, max: 5, hours: 72, unit: ['للمنتج الواحد', 'per product'],
      name: ['فيديو المنتج 3D', '3D product video'],
      line: ['منتجك يلف دورة كاملة، والكتابة عليه مثل الأصل.', 'Your product turns full circle with its real label.'],
      gets: [['فيديو 6 ثواني طولي ومربع', '6-second video, tall and square'], ['نفس ملصق منتجك بدون تغيير', 'Your own label, unchanged'], ['صورة غلاف للفيديو', 'Cover image'], ['مناسب لصفحة المنتج والإعلان', 'Fits the product page and ads']],
      time: ['خلال 72 ساعة من الدفع', 'Within 72 hours of payment'], edits: ['تعديل واحد', '1 round of edits'],
      note: ['للعلب والأكياس والبرطمانات والقوارير غير الشفافة. نحتاج ملف الملصق أو صوره من كل الجهات.', 'For boxes, bags, jars and opaque bottles. We need the label file or photos of every side.'] }
  ];

  const VIDEO_ADDON = 199;   // video for one product when bought with photos
  const BULK_FROM = 10, BULK_PRICE = 190;   // same price per product for big orders and agencies
  const SEASON_ADDON = 249;  // a second season version of the storefront

  const scenes = [
    { id: 'ruman', name: ['رمّان', 'Pomegranate'], field: '#b8123f', ink: '#ffffff', textOn: '#ffffff', tint: null },
    { id: 'ramadan', name: ['ليلة رمضان', 'Ramadan night'], field: '#25093a', ink: '#ffffff', textOn: '#ffe2b0', tint: 'rgba(60,20,70,.14)' },
    { id: 'oud', hero: 'perfume', name: ['خشب وعود', 'Wood and oud'], field: '#dcbd97', ink: '#3b1a0c', textOn: '#3b1a0c', tint: null },
    { id: 'sand', name: ['كثبان', 'Dunes'], field: '#f3c5a6', ink: '#3b0818', textOn: '#4a1526', tint: 'rgba(255,190,140,.10)' },
    { id: 'pist', name: ['فستق', 'Pistachio'], field: '#c5e34f', ink: '#3b0818', textOn: '#3b0818', tint: null },
    { id: 'clean', name: ['نظيفة', 'Clean'], field: '#efebea', ink: '#3b0818', textOn: '#3b0818', tint: null }
  ];

  const products = [
    { id: 'coffee', name: ['كيس قهوة', 'Coffee bag'] },
    { id: 'perfume', name: ['قارورة عطر', 'Perfume bottle'] },
    { id: 'jar', name: ['برطمان كريم', 'Cream jar'] },
    { id: 'dates', name: ['علبة تمر', 'Date box'] }
  ];

  const statuses = [
    { id: 'new', name: ['وصل الطلب', 'Order received'], hint: ['نراجع صور منتجك، وأول صورة توصلك خلال 24 ساعة.', 'We check your photos. The first image reaches you within 24 hours.'] },
    { id: 'first', name: ['أول صورة جاهزة', 'First image ready'], hint: ['شوفها واحكم. إذا ما ناسبتك ما عليك شي.', 'Have a look. If it is not for you, you owe nothing.'] },
    { id: 'pay', name: ['بانتظار الدفع', 'Waiting for payment'], hint: ['نكمل الباقي بعد وصول الدفعة.', 'We finish the rest once payment arrives.'] },
    { id: 'work', name: ['نجهّز الباقي', 'Finishing the set'], hint: ['نراجع كل صورة حرف بحرف مع منتجك.', 'Every image is checked against your product.'] },
    { id: 'done', name: ['تم التسليم', 'Delivered'], hint: ['الملفات جاهزة للرفع في متجرك.', 'Files are ready to upload to your store.'] }
  ];

  /** Price an order. Unknown or out-of-range input is clamped, never trusted. */
  function quote(o) {
    const s = services.find(x => x.id === (o && o.service)) || services.find(x => x.id === 'photos');
    const n = Math.min(s.max, Math.max(1, Math.floor(Number(o && o.products) || 1)));
    const bulk = s.id === 'photos' && n >= BULK_FROM;
    const lines = bulk ? [{ key: 'bulk', sar: BULK_PRICE * n, n }] : [{ key: 'base', sar: s.price, n: 1 }];
    if (n > 1 && !bulk) lines.push({ key: 'extra', sar: s.extra * (n - 1), n: n - 1 });
    if (s.id === 'photos' && o && o.video) lines.push({ key: 'video', sar: VIDEO_ADDON, n: 1 });
    if (s.id === 'front' && o && o.season) lines.push({ key: 'season', sar: SEASON_ADDON, n: 1 });
    const sar = lines.reduce((a, l) => a + l.sar, 0);
    return { service: s.id, products: n, lines, sar, usd: Math.round(sar / USD) };
  }

  const nextStatus = id => { const i = statuses.findIndex(s => s.id === id); return statuses[Math.min(statuses.length - 1, i + 1)].id; };

  const api = { services, scenes, products, statuses, quote, nextStatus, VIDEO_ADDON, SEASON_ADDON, BULK_FROM, BULK_PRICE, USD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Catalog = api;
})(typeof self !== 'undefined' ? self : this);

/* سَمَر / Samar · theme.js — enhancement only: every page is complete without it */
(function(root){
'use strict';
/* tiers = real Salla products the merchant links in settings: price and content come from them */
var BOX=[
  {max:4,ar:['صندوق الجلسة','يكفي من 2 إلى 4'],en:['The Sit-down box','For 2 to 4 guests'],price:98,list:{ar:['قهوة شقراء بالهيل 100 غ','سكّري مفتّل 500 غ','{sweet} 9 حبات','هيل حبّ 25 غ'],en:['Blond coffee with cardamom 100 g','Sukkari dates 500 g','9 pieces of {sweet}','Whole cardamom 25 g']}},
  {max:12,ar:['صندوق الضيافة','يكفي من 5 إلى 12'],en:['The Hosting box','For 5 to 12 guests'],price:186,list:{ar:['قهوة شقراء بالهيل 250 غ','سكّري مفتّل 1 كغ','{sweet} 24 حبة','هيل حبّ 50 غ'],en:['Blond coffee with cardamom 250 g','Sukkari dates 1 kg','24 pieces of {sweet}','Whole cardamom 50 g']}},
  {max:20,ar:['صندوق العزيمة','يكفي من 13 إلى 20'],en:['The Gathering box','For 13 to 20 guests'],price:324,list:{ar:['قهوة شقراء بالهيل 500 غ','سكّري مفتّل 2 كغ','{sweet} 40 حبة','هيل حبّ 100 غ'],en:['Blond coffee with cardamom 500 g','Sukkari dates 2 kg','40 pieces of {sweet}','Whole cardamom 100 g']}},
  {max:30,ar:['صندوق المناسبة','يكفي من 21 إلى 30'],en:['The Occasion box','For 21 to 30 guests'],price:472,list:{ar:['قهوة شقراء بالهيل 750 غ','سكّري مفتّل 3 كغ','{sweet} 60 حبة','هيل حبّ 150 غ'],en:['Blond coffee with cardamom 750 g','Sukkari dates 3 kg','60 pieces of {sweet}','Whole cardamom 150 g']}}
];
var SWEET={ar:{home:'معمول بالتمر',azima:'شوكولاتة بالهيل',eid:'معمول العيد',gift:'شوكولاتة بالهيل'},en:{home:'date ma’amoul',azima:'cardamom chocolate',eid:'Eid ma’amoul',gift:'cardamom chocolate'}};
function pick(n){for(var i=0;i<BOX.length;i++) if(n<=BOX[i].max) return BOX[i]; return BOX[3]}
function guests(n,l){ if(l==='en') return 'guests'; return n===2?'ضيفين':n<=10?'ضيوف':'ضيفًا'}
var api={pick:pick,SWEET:SWEET,guests:guests};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ---------- browser ---------- */
var d=document,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var lang=d.documentElement.lang==='en'?'en':'ar', say=function(t){var l=$('#live');if(l)l.textContent=t};

/* guest tray tool: the number lives in <output>, the box follows it */
var b=$('[data-build]');
if(b){
  var out=$('output',b),n=+out.textContent,occ='home';
  var upd=function(){
    var box=pick(n);
    out.textContent=n;$('[data-word]',b).textContent=guests(n,lang);
    $('[data-name]',b).textContent=box[lang][0];$('[data-fit]',b).textContent=box[lang][1];$('[data-price]',b).textContent=box.price;
    $$('[data-list] span',b).forEach(function(x,i){x.textContent=box.list[lang][i].replace('{sweet}',SWEET[lang][occ])});
    $('[data-enough]',b).textContent=lang==='en'?'That is '+n*3+' cups of coffee and '+n*4+' dates.':'يعني '+n*3+' فنجال قهوة و'+n*4+' حبة تمر.';
    $$('[data-step]',b).forEach(function(c){c.disabled=+c.dataset.step<0?n<=2:n>=30});
  };
  $$('[data-occ]',b).forEach(function(c){c.addEventListener('click',function(){occ=c.dataset.occ;$$('[data-occ]',b).forEach(function(x){var on=x===c;x.classList.toggle('is-on',on);x.setAttribute('aria-pressed',on)});upd()})});
  $$('[data-step]',b).forEach(function(c){c.addEventListener('click',function(){n=Math.max(2,Math.min(30,n+ +c.dataset.step));upd()})});
  upd();
}
/* submenu, drawer, grid toggle, quantity, option chips, gallery */
$$('[aria-expanded][aria-controls]').forEach(function(t){t.addEventListener('click',function(){var p=d.getElementById(t.getAttribute('aria-controls')),o=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',o);if(p.id==='rail'){p.classList.toggle('is-open',o);if(o){var a=$('a,button',p);a&&a.focus()}}else p.hidden=!o})});
var shut=function(){var r=$('.rail.is-open');if(!r)return;r.classList.remove('is-open');var t=$('.hd [aria-controls=rail]');t.setAttribute('aria-expanded','false');t.focus()};
d.addEventListener('keydown',function(e){if(e.key==='Escape')shut()});
d.addEventListener('click',function(e){if(e.target.closest('[data-close]')||($('.rail.is-open')&&!e.target.closest('.rail')&&!e.target.closest('.hd')))shut()});
$$('[data-view]').forEach(function(t){t.addEventListener('click',function(){var g=t.dataset.view==='grid';list.classList.toggle('is-grid',g);$$('[data-view]').forEach(function(x){var on=x===t;x.classList.toggle('is-on',on);x.setAttribute('aria-pressed',on)})})});
var fmt=function(x){return String(Math.round(x*100)/100)},badge=function(n){$$('.cup b').forEach(function(c){c.textContent=n})};
/* cart: line totals, sum, VAT inside the price, guests served, remove, empty. In the theme these numbers come from Salla's cart event */
var full=$('#cart-full'),empt=$('#cart-empty'),empty=function(){full.hidden=true;empt.hidden=false;badge(0)};
var sum=function(){
  var L=$$('.ln',full),t=0,q=0,g=0; if(!L.length){empty();empt.querySelector('a').focus();return}
  L.forEach(function(l){var n=+$('.stepper b',l).textContent,u=+l.dataset.unit;t+=n*u;q+=n;g+=n*+l.dataset.serves;$('.price',l).firstChild.nodeValue=fmt(n*u)+' '});
  $('[data-sub]').textContent=fmt(t);t+=25;$('[data-total]').textContent=fmt(t);$('[data-vat]').textContent=fmt(t*15/115);badge(q);
  $('[data-items]').textContent=lang==='en'?L.length+(L.length>1?' items':' item'):L.length===1?'صنف واحد':L.length===2?'صنفان':L.length+' أصناف';
  var s=$('[data-serve]');s.hidden=!g;if(g){$('[data-guests]').textContent=g+' '+guests(g,lang);}
};
$$('.stepper[data-qty]').forEach(function(s){var o=$('b',s);$$('button',s).forEach(function(x,i){x.addEventListener('click',function(){o.textContent=Math.max(1,+o.textContent+(i?1:-1));if(full&&full.contains(s))sum()})})});
$$('.ln__x').forEach(function(x){x.addEventListener('click',function(){var l=x.closest('.ln'),n=l.nextElementSibling||l.previousElementSibling;l.remove();sum();say(lang==='en'?'Item removed':'حُذف الصنف من السلة');n&&$('.ln__x',n).focus()})});
var cp=$('[data-coupon]');cp&&cp.addEventListener('click',function(){var m=$('.bill__msg'),v=$('.bill__f input').value.trim();m.hidden=false;m.textContent=lang==='en'?(v?'“'+v+'” is not valid or has expired.':'Enter the code first.'):v?'الرمز «'+v+'» غير صالح أو انتهت مدته.':'اكتب الرمز أولًا.'});
/* category: one filter state shared by the panel and the roast scale */
var list=$('#list'),roast='',stock=false;
var url=new URLSearchParams(location.search),query=(url.get('q')||'').trim(),bare=url.get('state')==='empty',plain=function(x){return x.toLowerCase().replace(/[\u064b-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه')};
if(list&&$('#none')){
  var run=function(){
    var n=0;
    $$('[data-roast]',list).forEach(function(l){var on=(!roast||l.dataset.roast===roast)&&(!stock||!('out' in l.dataset))&&(!query||plain(l.textContent).indexOf(plain(query))>-1)&&!bare;l.hidden=!on;n+=on});
    $$('.grp',list).forEach(function(g){g.hidden=!$('[data-roast]:not([hidden])',g)});
    $('#none').hidden=n>0||bare||(query&&!roast&&!stock);$('#none-q').hidden=n>0||bare||!query||!!roast||stock;$('#none-cat').hidden=!bare;$('#count').textContent=lang==='en'?(n?n+(n>1?' products':' product'):'No results'):n===0?'لا نتائج':n===1?'منتج واحد':n===2?'منتجان':n+' منتجات';
    $$('[data-filter]').forEach(function(x){var on=x.dataset.filter===roast;x.setAttribute('aria-pressed',on);if(x.matches('.chip'))x.classList.toggle('is-on',on)});
    var k=$('[data-instock]');k.setAttribute('aria-pressed',stock);k.classList.toggle('is-on',stock);
  };
  $$('[data-filter]').forEach(function(x){x.addEventListener('click',function(){roast=roast===x.dataset.filter?'':x.dataset.filter;run()})});
  $('[data-instock]').addEventListener('click',function(){stock=!stock;run()});
  $$('[data-reset]').forEach(function(x){x.addEventListener('click',function(){roast='';stock=false;run()})});
  var rq=/roast=(\w+)/.exec(location.search);if(rq)roast=rq[1];if(query){$$('[data-q]').forEach(function(x){x.textContent=query});$('#rail input').value=query}
  if(bare)$$('.bar').forEach(function(x){x.hidden=true});
  if(rq||query||bare)run();
}
$$('[data-search]').forEach(function(t){t.addEventListener('click',function(){$('.hd [aria-controls=rail]').click();$('#rail input').focus()})});
$$('[data-save]').forEach(function(t){t.addEventListener('click',function(){var on=t.getAttribute('aria-pressed')!=='true';t.setAttribute('aria-pressed',on);$('span',t).textContent=lang==='en'?(on?'Saved':'Save'):on?'محفوظة':'احفظها'})});
$$('[data-opts]').forEach(function(g){$$('.chip:not(.is-off)',g).forEach(function(c){c.addEventListener('click',function(){$$('.chip',g).forEach(function(x){x.classList.toggle('is-on',x===c);x.setAttribute('aria-pressed',x===c)});if(c.dataset.price)$$('[data-buyprice]').forEach(function(p){p.textContent=c.dataset.price})})})});
$$('[data-thumb]').forEach(function(t){t.addEventListener('click',function(){var i=$('#shot');i.src=t.dataset.thumb;$$('[data-thumb]').forEach(function(x){x.setAttribute('aria-pressed',x===t)})})});
$$('[data-add]').forEach(function(t){var o=t.classList.contains('btn')?t:$('span',t),w=o.textContent;t.addEventListener('click',function(){
  var q=t.closest('.buy__row')||($('.buy')&&t.closest('.stick')),n=q?+$('.buy .stepper b').textContent:1,c=$('.cup b');badge(+c.textContent+n);
  t.classList.add('is-added');o.textContent=lang==='en'?'Added':'أُضيف';say(lang==='en'?'Added to cart':'أُضيف إلى السلة');
  clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('is-added');o.textContent=w},1600)})});
if(/state=empty/.test(location.search)&&full&&empt)empty();
if(/view=grid/.test(location.search)){var gv=$('[data-view=grid]');gv&&gv.click()}
})(this);

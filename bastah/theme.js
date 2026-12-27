/* Mamsha · small progressive enhancement. Every page is complete without it. */
(function(){
  'use strict';
  var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
  var ltr=d.documentElement.dir==='ltr',T=ltr?
    {added:'Added to your basket',left:'<b>{n} SAR</b> to go for free delivery',free:'Delivery is free on this order',sar:'SAR',freeS:'Free',wf:'free on this order',wq:'Quick buy opens here',items:'{n} items',start:'Start here',saved:'Saved to your list',unsaved:'Removed from your list'}:
    {added:'أُضيفت إلى سلتك',left:'باقٍ <b>{n} ر.س</b> ويصير التوصيل مجانًا',free:'التوصيل مجاني لهذا الطلب',sar:'ر.س',freeS:'مجاني',wf:'مجانًا لهذا الطلب',wq:'هنا تفتح نافذة الشراء السريع من سلة',items:'{n} قطع',start:'ابدأ من هنا',saved:'حُفظ في المفضلة',unsaved:'أُزيل من المفضلة'};
  var fmt=function(n){return Number(n).toLocaleString('en-US')};
  /* toast + basket count */
  var toast=$('.toast'),timer;
  function say(m){if(!toast)return;toast.textContent=m;toast.hidden=false;clearTimeout(timer);timer=setTimeout(function(){toast.hidden=true},2600)}
  $$('[data-add]').forEach(function(b){b.addEventListener('click',function(){var c=$('[data-count]');if(c)c.textContent=+c.textContent+1;say(T.added)})});
  /* offer: real end date, then an "ended" state. No countdown that restarts. */
  $$('.offer[data-ends]').forEach(function(o){if(new Date(o.dataset.ends)<new Date())o.classList.add('is-ended')});
  /* comparison: show differences only */
  var diff=$('[data-diff]');
  if(diff)diff.addEventListener('change',function(){$$('.cmp tbody tr').forEach(function(r){var v=$$('td',r).map(function(x){return x.textContent.trim()});r.hidden=diff.checked&&v.every(function(x){return x===v[0]})})});
  /* school list sum */
  var sum=$('[data-sum]');
  if(sum)$$('.slist input').forEach(function(i){i.addEventListener('change',function(){var t=0;$$('.slist input:checked').forEach(function(x){t+=+x.dataset.p});$('b',sum).textContent=fmt(t)})});
  /* gallery */
  var main=$('.gal-i');
  $$('.thm').forEach(function(t){t.addEventListener('click',function(){$$('.thm').forEach(function(x){x.classList.remove('is-on');x.removeAttribute('aria-current')});t.classList.add('is-on');t.setAttribute('aria-current','true');if(main)main.src=$('img',t).getAttribute('src')})});
  $$('.opt input').forEach(function(i){i.addEventListener('change',function(){$$('.opt',i.closest('fieldset')||d).forEach(function(o){o.classList.toggle('is-on',$('input',o).checked)})})});
  /* menu and filter sheet */
  var menu=$('#menu');
  $$('[data-menu]').forEach(function(b){b.addEventListener('click',function(){menu.showModal?menu.showModal():menu.setAttribute('open','')})});
  $$('[data-menu-x]').forEach(function(b){b.addEventListener('click',function(){menu.close?menu.close():menu.removeAttribute('open')})});
  var sb=$('.side-b'),sd=$('.side');
  function side(o){sd.classList.toggle('is-open',o);sb.setAttribute('aria-expanded',o);d.body.style.overflow=o?'hidden':'';if(o)$('button',sd).focus();else sb.focus()}
  if(sb){sb.addEventListener('click',function(e){e.preventDefault();side(!sd.classList.contains('is-open'))});
    $$('[data-side-x]').forEach(function(b){b.addEventListener('click',function(){side(false)})});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&sd.classList.contains('is-open'))side(false)})}
  /* gift box by budget */
  $$('[data-gift] [data-kit]').forEach(function(i){i.addEventListener('change',function(){
    $('[data-kit-l]').innerHTML=i.dataset.kit.split('|').map(function(x){x=x.split(':');return '<li><span>'+x[0]+'</span><b>'+(+x[1]?x[1]+' '+T.sar:T.freeS)+'</b></li>'}).join('');$('[data-kit-t]').textContent=i.dataset.sum})});
  $$('.side [type=reset]').forEach(function(b){b.addEventListener('click',function(){$$('.side input[type=checkbox]').forEach(function(x){x.checked=false})})});
  /* quantity + cart */
  var cart=$('[data-cart]');
  function total(){
    if(!cart)return;var s=0,n=0;
    $$('.ci',cart).forEach(function(r){var q=+$('[data-qv]',r).textContent,p=+r.dataset.price;s+=q*p;n+=q;$('[data-line]',r).textContent=fmt(q*p)});
    var free=+cart.dataset.free,ship=+cart.dataset.ship,ok=s>=free;
    $('[data-sub]').textContent=fmt(s);$('[data-tot]').textContent=fmt(s+(ok?0:ship));
    $('[data-shipv]').textContent=ok?T.freeS:ship+' '+T.sar;
    var wf=s>=+cart.dataset.wrapFree,w1=$('[data-wrapv]'),w2=$('[data-wrapt]');if(w1)w1.textContent=wf?T.wf:cart.dataset.wrap+' '+T.sar;if(w2)w2.textContent=wf?T.freeS:cart.dataset.wrap+' '+T.sar+(ltr?' if added':' عند إضافته');
    $('[data-ship-b]').style.width=Math.min(100,s/free*100)+'%';
    $('[data-ship-t]').innerHTML=ok?T.free:T.left.replace('{n}',fmt(free-s));
    var c=$('[data-count]');if(c)c.textContent=n;var ct=$('[data-count-t]');if(ct)ct.textContent=T.items.replace('{n}',n);
    if(!n)empty();
  }
  function empty(){var e=$('[data-empty]');if(!e)return;e.hidden=false;if(cart)cart.hidden=true;var t=$('.cart-t');if(t)t.hidden=true;var c=$('[data-count]');if(c)c.textContent=0;var h=$('h2',e);if(h){var h1=d.createElement('h1');h1.innerHTML=h.innerHTML;h.replaceWith(h1)}var m=$('[data-more]');if(m)m.textContent=T.start}
  $$('.qty').forEach(function(q){$$('button',q).forEach(function(b){b.addEventListener('click',function(){var o=$('[data-qv]',q);o.textContent=Math.max(1,+o.textContent+ +b.dataset.q);total()})})});
  $$('[data-quick]').forEach(function(b){b.addEventListener('click',function(){say(T.wq)})});
  $$('[data-save]').forEach(function(b){b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);say(on?T.saved:T.unsaved)})});
  $$('[data-rm]').forEach(function(b){b.addEventListener('click',function(){b.closest('.ci').remove();total()})});
  if(/[?&]state=empty/.test(location.search))empty();
})();

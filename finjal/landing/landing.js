/* سَمَر · landing pages. Enhancement only: with JS off every page is complete and the choice still works (radio + :has). */
(function(root){
'use strict';
var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],
    MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
/* whole days left until the merchant's real end date; null hides the line (no date, bad date, or passed) */
function daysLeft(end,now){var t=Date.parse(end||'');if(isNaN(t)||t<=now)return null;return Math.floor((t-now)/864e5)}
function dayWord(n){return n===0?'اليوم آخر يوم':n===1?'باقي يوم واحد':n===2?'باقي يومان':n<=10?'باقي '+n+' أيام':'باقي '+n+' يومًا'}
/* delivery = visit minus lead days, and never on Friday. Returns a UTC date or null */
function arrive(iso,lead){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(iso||'');if(!m)return null;var t=new Date(Date.UTC(+m[1],m[2]-1,+m[3]));t.setUTCDate(t.getUTCDate()-lead);if(t.getUTCDay()===5)t.setUTCDate(t.getUTCDate()-1);return t}
function say(t){return DAYS[t.getUTCDay()]+' '+t.getUTCDate()+' '+MONTHS[t.getUTCMonth()]}
var api={daysLeft:daysLeft,dayWord:dayWord,arrive:arrive,say:say};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

var d=document,lp=d.querySelector('.lp');if(!lp)return;
var all=function(s){return [].slice.call(lp.querySelectorAll(s))},live=d.getElementById('live');

/* 1 size: the radios are the source of truth, the chips in the buy box only set them */
var radios=all('input[type=radio]:not([name=stamp])'),chips=all('[data-set]');
function pick(v,quiet){
  lp.dataset.pick=v;
  radios.forEach(function(r){r.checked=r.value===v});
  chips.forEach(function(c){var on=c.dataset.set===v;c.classList.toggle('is-on',on);c.setAttribute('aria-pressed',on)});
  if(!quiet&&live){var p=lp.querySelector('#buy .lp-price [data-s="'+v+'"]'),h=lp.querySelector('#buy h2 [data-s="'+v+'"]');live.textContent=(h?h.textContent+'، ':'')+(p?p.textContent+' ريال':'')}
  lp.dispatchEvent(new CustomEvent('samar:pick',{detail:v,bubbles:true}));
}
radios.forEach(function(r){r.addEventListener('change',function(){if(r.checked)pick(r.value)})});
chips.forEach(function(c){c.addEventListener('click',function(){pick(c.dataset.set)})});
var now=radios.filter(function(r){return r.checked})[0];if(now)pick(now.value,true);

/* 2 the card */
all('input[name=stamp]').forEach(function(r){r.addEventListener('change',function(){lp.dataset.stampOn=r.value})});
all('[data-in]').forEach(function(i){
  var o=lp.querySelector('[data-out="'+i.dataset.in+'"]'),n=i.dataset.in==='msg'&&lp.querySelector('[data-count]'),first=i.defaultValue;
  var up=function(){o.textContent=i.value.trim()||first;if(n)n.textContent=i.value.length+' من '+i.maxLength};
  i.addEventListener('input',up);up();
});

/* 3 dates */
var v=lp.querySelector('[data-visit]');
if(v){
  var box=v.closest('[data-lead]'),out=box.querySelector('[data-arrive]'),lead=+box.dataset.lead||1;
  v.min=new Date(Date.now()+3*864e5).toISOString().slice(0,10);
  v.addEventListener('change',function(){var t=arrive(v.value,lead);out.textContent=t?say(t):'اختر يومًا'});
}
all('[data-end]').forEach(function(s){var n=daysLeft(s.dataset.end,Date.now()),l=s.querySelector('[data-left]');if(l&&n!==null){l.textContent=dayWord(n);l.hidden=false}else if(l)l.hidden=true});

/* 4 buy: opens Salla's own quick buy (a side sheet on phones). In this preview it only announces it */
all('[data-buy]').forEach(function(b){b.addEventListener('click',function(){
  var e=new CustomEvent('samar:buy',{detail:lp.dataset.pick,bubbles:true,cancelable:true});b.dispatchEvent(e);
  if(live)live.textContent='يفتح الشراء السريع من سلة';
})});
/* 5 the sticky bar steps aside when the real buy box is on screen */
var bar=lp.querySelector('.lp-bar'),near=[d.getElementById('buy'),lp.querySelector('.lp-hero .btn')].filter(Boolean),seen=[];
if(bar&&'IntersectionObserver' in window){bar.classList.add('is-away');var io=new IntersectionObserver(function(xs){xs.forEach(function(x){seen[near.indexOf(x.target)]=x.isIntersecting});bar.classList.toggle('is-away',seen.some(Boolean))},{threshold:.2});near.forEach(function(x){io.observe(x)})}
})(this);

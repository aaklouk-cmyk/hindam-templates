/* سَمَر / Samar · pages.js — states of search, account, orders. Every page is complete without it */
(function(){
'use strict';
var d=document,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var url=new URLSearchParams(location.search),state=url.get('state')||'',q=(url.get('q')||'').trim();
var show=function(sel,on){$$(sel).forEach(function(x){x.hidden=!on})};
/* search: only «هيل» has drawn results in this prototype, ?q=none is the empty state */
var ask=$('.ask input');
if(ask&&q){ask.value=q==='none'?'ماتشا':q;$$('[data-q]').forEach(function(x){x.textContent=ask.value});if(q==='none'){show('[data-hit]',false);show('[data-none]',true)}}
/* orders and blog states */
if($('.ords')&&state==='empty'){show('[data-hit]',false);show('[data-none]',true)}
if($('.bl')&&state==='one'){show('[data-many]',false);show('[data-one]',true)}
/* one attribute drives order and form states */
var when=function(v){$$('[data-when]').forEach(function(x){x.hidden=x.dataset.when.split(' ').indexOf(v)<0})};
if($('.track')&&/^(prep|ship|done)$/.test(state))when(state);
var p=$('#profile');
if(p){
  var mark=function(id,bad){var i=d.getElementById(id);i.setAttribute('aria-invalid',bad);i.closest('.fl').classList.toggle('is-bad',bad);d.getElementById('e-'+id).hidden=!bad};
  var check=function(){
    var e=!/^\S+@\S+\.\S+$/.test($('#email').value),m=!/^5\d{8}$/.test($('#mobile').value.replace(/\D/g,''));
    mark('email',e);mark('mobile',m);
    var bad=$('.note--bad');bad.hidden=!(e||m);$('b',bad).textContent=e&&m?'خانتين تحتاج تعديل قبل الحفظ: البريد والجوال.':'خانة تحتاج تعديل قبل الحفظ: '+(e?'البريد.':'الجوال.');
    $('.note--ok').hidden=e||m;if(e||m)(e?$('#email'):$('#mobile')).focus();return !(e||m)};
  p.addEventListener('submit',function(ev){ev.preventDefault();check()});
  if(state==='error'){$('#email').value='nouf@example';$('#mobile').value='50 000';check()}
  if(state==='saved')check();
  var del=$('#del');del.addEventListener('input',function(){$('[data-del]').disabled=del.value.trim()!=='حذف'});
}
/* small confirmations */
var msg=function(btn,sel,text){btn&&btn.addEventListener('click',function(){$(sel).textContent=text})};
msg($('[data-again]'),'.acts__m','أضفنا الأصناف الثلاثة إلى سلتك.');
msg($('[data-cancel]'),'.acts__m','وصل طلب الإلغاء للمتجر.');
$$('[data-rate]').forEach(function(b){b.addEventListener('click',function(){$('.acts__m').textContent='تفتح نافذة التقييم من سلة.'})});
var cp=$('[data-copy]');cp&&cp.addEventListener('click',function(){var ok=function(){$('.share__ok').textContent='نُسخ الرابط'};navigator.clipboard?navigator.clipboard.writeText(location.href).then(ok,ok):ok()});
$$('.cmt__f,.ntf').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var i=$('textarea,input',f),s=$('[role=status]',f);if(!i.value.trim()){s.textContent='الخانة فاضية.';i.focus();return}s.textContent=f.matches('.ntf')?'سجّلناك. نرسل لك أول ما يرجع.':'وصل تعليقك، ويظهر بعد المراجعة.';i.value=''})});
})();

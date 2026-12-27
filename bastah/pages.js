/* Mamsha · pages.js: states and small helpers for pages.css pages. Everything reads without it. */
(function(){
  'use strict';
  var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
  var q=new URLSearchParams(location.search),state=q.get('state'),term=(q.get('q')||'').trim(),timer;
  function say(m){var t=$('.toast');if(!t)return;t.textContent=m;t.hidden=false;clearTimeout(timer);timer=setTimeout(function(){t.hidden=true},2600)}
  function none(){var n=$('[data-none]'),f=$('[data-found],[data-list]');if(!n||!f)return;f.remove();n.hidden=false;var h=$('h2',n);if(h&&!$('h1')){var x=d.createElement('h1');x.innerHTML=h.innerHTML;h.replaceWith(x)}}
  /* search: the typed word stays in every field */
  if($('[data-found]')){
    if(term==='none'){none();d.title='لا نتائج | مَمشى';var h=$('.hd .find input');if(h){h.value='';h.focus()}}
    else{if(term)$$('.hd .find input').forEach(function(i){i.value=term});$('[data-none]').remove()}
  }
  if($('[data-list]')){if(state==='empty')none();else{var x=$('[data-none]');if(x)x.remove()}}
  /* profile */
  var pf=$('[data-profile]');
  if(pf){
    var ok=$('#saved'),bad=$('#failed'),rule={
      fn:function(v){return v?'':'اكتب الاسم الأول'},ln:function(v){return v?'':'اكتب الاسم الأخير'},
      em:function(v){return /^\S+@\S+\.\S{2,}$/.test(v)?'':'ينقص البريد علامة @ أو اسم الموقع'},
      mb:function(v){return /^\d{7,10}$/.test(v.replace(/\D/g,''))?'':'اكتب الرقم بلا صفر البداية، 9 أرقام'}};
    var mark=function(id,m){var w=$('[data-f='+id+']'),i=$('#'+id),e=$('#'+id+'-e');w.classList.toggle('is-bad',!!m);e.hidden=!m;$('span',e).textContent=m;if(m){i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',id+'-e')}else{i.removeAttribute('aria-invalid');i.removeAttribute('aria-describedby')}return !!m};
    var run=function(){var n=Object.keys(rule).filter(function(k){return mark(k,rule[k]($('#'+k).value.trim()))});ok.hidden=n.length>0;bad.hidden=!n.length;if(n.length)$('b',bad).textContent='لم نحفظ بعد، راجع '+(n.length===1?'حقلًا واحدًا':n.length===2?'حقلين':n.length+' حقول');(n.length?$('#'+n[0]):ok).focus()};
    pf.addEventListener('submit',function(e){e.preventDefault();run()});
    pf.addEventListener('reset',function(){Object.keys(rule).forEach(function(k){mark(k,'')});ok.hidden=bad.hidden=true});
    if(state==='saved')ok.hidden=false;
    if(state==='error'){$('#em').value='noura.example.com';$('#mb').value='50';run()}
  }
  var dz=$('[data-dz]');if(dz)dz.addEventListener('input',function(){$('[data-dzb]').disabled=dz.value.trim()!=='حذف'});
  /* downloads: what is left goes down, and the button stops at zero */
  $$('[data-dl]').forEach(function(b){b.addEventListener('click',function(){var r=b.closest('.df'),l=$('[data-left]',r),n=Math.max(0,+l.textContent-1);l.textContent=n;$$('.df-m i',r).forEach(function(i,k){i.classList.toggle('on',k<n)});if(!n)b.disabled=true;say('بدأ التحميل')})});
  $$('[data-rate]').forEach(function(b){b.addEventListener('click',function(){say('هنا تفتح نافذة التقييم من سلة')})});
  $$('[data-cancel]').forEach(function(b){b.addEventListener('click',function(){b.disabled=true;b.textContent='أُرسل الطلب، ننتظر رد المتجر'})});
  /* article */
  $$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var done=function(){say(d.documentElement.dir==='ltr'?'Link copied':'نُسخ الرابط')};if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(done,function(){});else done()})});
  $$('[data-share]').forEach(function(a){var u=encodeURIComponent(location.href),t=encodeURIComponent(d.title);a.href=a.dataset.share==='x'?'https://x.com/intent/post?url='+u+'&text='+t:'https://wa.me/?text='+t+'%20'+u;a.target='_blank';a.rel='noopener'});
  var cf=$('[data-comment]');
  if(cf)cf.addEventListener('submit',function(e){e.preventDefault();var t=$('textarea',cf),v=t.value.trim();if(!v)return;var li=d.createElement('li'),s=d.createElement('small');li.textContent=v;s.textContent='بانتظار مراجعة المتجر';li.appendChild(s);$('[data-cml]').appendChild(li);$('[data-cm0]').hidden=true;t.value='';say('وصل تعليقك')});
  var nt=$('[data-notify]');
  if(nt)nt.addEventListener('submit',function(e){e.preventDefault();var i=$('input',nt);if(!i.value.trim()){i.focus();return}var m=$('.msg',nt);m.hidden=false;m.focus()});
  var ak=$('[data-ask]');
  if(ak)ak.addEventListener('submit',function(e){e.preventDefault();var t=$('textarea',ak);if(!t.value.trim()){t.focus();return}t.value='';say('وصلتنا رسالتك')});
})();

/* landings: count, ?theme=nafha. The filter itself is plain CSS and works without this file. */
(()=>{const $=s=>document.querySelector(s),all=[...document.querySelectorAll('.lps li')],c=$('[data-count]');if(!c)return;
const word=n=>n===1?'صفحة واحدة':n===2?'صفحتان':n<11?n+' صفحات':n+' صفحة';
const upd=()=>{const t=$('input[name=th]:checked').value;c.textContent=word(all.filter(x=>t==='all'||x.classList.contains('of-'+t)).length)};
document.querySelectorAll('input[name=th]').forEach(r=>r.addEventListener('change',upd));
const q=document.getElementById('th-'+new URLSearchParams(location.search).get('theme'));if(q)q.checked=true;upd()})();

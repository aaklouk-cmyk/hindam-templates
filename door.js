/* Everything works without this file. It closes the menu on a tap outside and keeps the photo bill in step with the catalogue. */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const menu=$('.menu');if(menu){document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;$('summary',menu).focus()}})}
const bill=$('#bill');if(bill){const n=$('#n'),v=$('#v');
 const calc=()=>{const q=Math.min(30,Math.max(1,Math.floor(+n.value)||1));const t=(q>=10?190*q:249+199*(q-1))+(v.checked?199:0);$('#tot').textContent=t.toLocaleString('en-US');$('#per').textContent=q>=10?'190 ر.س لكل منتج':'249 للأول، و199 لكل منتج بعده';return[q,t]};
 $$('[data-d]',bill).forEach(b=>b.addEventListener('click',()=>{n.value=Math.min(30,Math.max(1,(Math.floor(+n.value)||1)+ +b.dataset.d));calc()}));
 n.addEventListener('input',calc);n.addEventListener('blur',()=>{n.value=calc()[0]});v.addEventListener('change',calc);calc()}
})();

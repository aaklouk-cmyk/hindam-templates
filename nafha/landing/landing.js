/* ضَوْع: landing pages. Enhancement only; every page reads complete without it. No network, no storage, no tracking. */
(()=>{
  const d=document,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)];
  const DAY=864e5, atMidnight=s=>{const t=Date.parse(s+'T00:00:00+03:00');return Number.isNaN(t)?null:t};
  const setPrice=p=>$$('[data-price]').forEach(e=>e.textContent=p);

  // Buy: the real bundle calls Salla's own quick buy here. The preview only says so.
  const say=$('.lp-say'); let hush;
  d.addEventListener('click',e=>{
    if(!e.target.closest('[data-buy]')||!say) return;
    say.textContent='هنا تفتح سلة نافذة الشراء السريع.'; clearTimeout(hush); hush=setTimeout(()=>say.textContent='',3200);
  });

  // itlaq: size picks price everywhere
  $$('.nights input').forEach(i=>i.addEventListener('change',()=>{setPrice(i.dataset.p);$$('[data-size]').forEach(e=>e.textContent=i.dataset.n)}));
  const kept=$('.nights input:checked'); if(kept){setPrice(kept.dataset.p);$$('[data-size]').forEach(e=>e.textContent=kept.dataset.n)}

  // phone bar: waits until the button in the lead has left the screen, so only one buy button shows at a time
  const bar=$('.lp-bar'), first=$('.lead [data-buy],.gfl [data-buy]');
  if(bar&&first&&'IntersectionObserver' in window)
    new IntersectionObserver(e=>bar.classList.toggle('is-down',e[0].isIntersecting||e[0].boundingClientRect.top>0)).observe(first);

  // eid: the card writes itself. textContent only, never HTML.
  const base={}; $$('[data-out]').forEach(o=>base[o.dataset.out]=o.textContent);
  $$('[data-in]').forEach(i=>{
    const k=i.dataset.in,o=$(`[data-out="${k}"]`); if(!o) return;
    const put=()=>{const v=i.value.trim(); o.textContent=v?(k==='from'?'من '+v:v):base[k]; if(k==='to') o.classList.toggle('is-long',v.length>9)};
    i.addEventListener('input',put); put();
  });
  // eid: days left, only from the merchant's own date, silent when missing or past
  const last=$('[data-last]'), left=$('[data-left]');
  if(last&&left){
    const t=atMidnight(last.dataset.last), n=t===null?-1:Math.ceil((t+DAY-Date.now())/DAY)-1;
    left.textContent=n<0?'':n===0?'اليوم آخر يوم':n===1?'باقي يوم واحد':n===2?'باقي يومان':n<11?`باقي ${n} أيام`:`باقي ${n} يومًا`;
  }

  // ayyinah: two answers, one sample
  const PICK={'day-clean':'misk','day-flower':'hamd','day-wood':'misk','majlis-clean':'ward','majlis-flower':'ward','majlis-wood':'bakhur','night-clean':'hamd','night-flower':'ward','night-wood':'oud'};
  const form=$('.match');
  if(form){
    const out=$('.match__r',form); form.addEventListener('submit',e=>e.preventDefault());
    form.addEventListener('change',()=>{
      const f=new FormData(form),a=f.get('when'),b=f.get('like');
      if(!a||!b){out.textContent='بقي سؤال واحد.';return}
      const key=PICK[a+'-'+b];
      $$('.s5').forEach(s=>{const hit=s.dataset.key===key;s.classList.toggle('is-hit',hit);if(hit)out.textContent=`ابدأ بـ«${$('h3',s).textContent}». البقية معها في العلبة.`});
    });
  }
  // offer: outside the merchant's dates the page falls back to the regular price
  const of=$('[data-regular]');
  if(of){
    const a=atMidnight(of.dataset.from||''),b=atMidnight(of.dataset.to||''),n=Date.now();
    if(a===null||b===null||n<a||n>=b+DAY){of.classList.add('is-over');d.body.classList.add('is-over');setPrice(of.dataset.regular)}
  }
})();

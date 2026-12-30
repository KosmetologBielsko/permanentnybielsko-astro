(() => {
 const hero=document.querySelector('.bh-cover');
 if(!hero) return;
 const q=selector=>hero.querySelector(selector);
 const chooser=q('.bh-choose'), buttons=Array.from(chooser.querySelectorAll('button'));
 const items=buttons.map(el=>JSON.parse(el.dataset.slide));
 const photo=q('.bh-art img');
 const chat=q('.bh-whatsapp[data-areas]');
 const topics=chat ? JSON.parse(chat.dataset.areas) : null;
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 const notice=document.querySelector('[data-cookie-consent]');
 if(notice && window.ResizeObserver) {
    const sync=()=>hero.style.setProperty('--bh-notice',Math.ceil(notice.getBoundingClientRect().height)+'px');
    new ResizeObserver(sync).observe(notice,{box:'border-box'});
    sync();
 }
 let current=0, touch=null;
 function switchTo(n,focus=false){
   const next=(n+items.length)%items.length;
   if(focus)buttons[next].focus({preventScroll:true});
   if(current===next)return;
   current=next;
   const a=items[current];
   hero.dataset.area=a.area;
   photo.srcset=a.srcset;photo.src=a.src;photo.alt=a.alt;
   q('h1 span').textContent=a.first;q('h1 em').textContent=a.second;
   q('h1').setAttribute('aria-label',[a.first,a.second,q('.for-town')?.textContent].filter(Boolean).join(' ')+' · Bielsko-Biała');
   q('.bh-desc').textContent=a.lead;
   q('.bh-effects').href=a.photos;
   q('.bh-fees').href=a.price;
   if(chat)chat.href=topics[a.area] || topics.default;
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
   if(!still.matches && photo.animate)photo.animate([{opacity:.55,transform:'scale(1.02)'},{opacity:1,transform:'scale(1)'}],{duration:380,easing:'ease-out'});
 }
 buttons.forEach((btn,i)=>btn.addEventListener('click',()=>switchTo(i)));
 chooser.addEventListener('keydown',e=>{
   const n={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:items.length-1}[e.key];
   if(typeof n==='number'){e.preventDefault();switchTo(n,true)}
 });
 hero.addEventListener('touchstart',e=>{
   touch=e.touches.length===1 && !e.target.closest('button,a') ? e.touches[0] : null;
 },{passive:true});
 hero.addEventListener('touchend',e=>{
   if(!touch)return;
   const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
   touch=null;
   if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5)switchTo(current+(dx<0?1:-1));
 },{passive:true});
 hero.addEventListener('touchcancel',()=>touch=null);
 chooser.hidden=false;
})();

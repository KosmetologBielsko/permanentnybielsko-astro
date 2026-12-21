// The links still open the original images in browsers without dialog support.
(() => {
 const links=Array.from(document.querySelectorAll('a[data-bh-photo]'));
 if(!links.length||!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;
 const lang=document.documentElement.lang.split('-')[0];
 const [title,close,prev,next]=({
  pl:['Galeria prac','Zamknij','Poprzednie zdjęcie','Następne zdjęcie'],
  en:['Studio gallery','Close','Previous photo','Next photo'],
  cs:['Galerie prací','Zavřít','Předchozí fotografie','Další fotografie']
 })[lang]||[];
 const dialog=document.createElement('dialog');
 dialog.className='bh-photo-view';
 dialog.setAttribute('aria-label',title);
 const button=(label,path)=>`<button type="button" aria-label="${label}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="${path}"/></svg></button>`;
 dialog.innerHTML=`<div class="bh-photo-top"><span></span>${button(close,'M5 5l14 14M5 19 19 5')}</div>
  <img alt=""><div class="bh-photo-bottom">${button(prev,'M14 5l-7 7 7 7')}<span aria-live="polite"></span>${button(next,'M10 5l7 7-7 7')}</div>`;
 document.body.append(dialog);
 const [exit,left,right]=dialog.querySelectorAll('button');
 const [count,caption]=dialog.querySelectorAll('span');
 const img=dialog.querySelector('img');
 let index=0,origin=null;
 function show(i){
  index=(i+links.length)%links.length;
  const link=links[index];
  count.textContent=(index+1)+' / '+links.length;
  caption.textContent=link.closest('figure').querySelector('figcaption').textContent;
  img.alt=link.querySelector('img').alt;
  img.src=link.href;
 }
 links.forEach((link,i)=>link.addEventListener('click',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.button!==0||e.defaultPrevented)return;
  e.preventDefault();
  show(i);
  dialog.showModal();
 }));
 exit.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 left.addEventListener('click',()=>show(index-1));
 right.addEventListener('click',()=>show(index+1));
 dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));
  }
 });
 dialog.addEventListener('touchstart',e=>{
  origin=e.touches.length===1 && (window.visualViewport?.scale||1)<=1?e.touches[0]:null;
 },{passive:true});
 dialog.addEventListener('touchend',e=>{
  if(!origin)return;
  const dx=e.changedTouches[0].clientX-origin.clientX;
  const dy=e.changedTouches[0].clientY-origin.clientY;
  const control=e.target.closest('button');
  if(control&&Math.hypot(dx,dy)<12&&e.cancelable){
   // A quick tap after a swipe can lose its synthetic click on mobile.
   e.preventDefault();
   control.click();
  }else if(Math.abs(dx)>45&&Math.abs(dx)>1.4*Math.abs(dy)){
   if(e.cancelable)e.preventDefault();
   show(index+(dx<0?1:-1));
  }
  origin=null;
 },{passive:false});
 dialog.addEventListener('touchcancel',()=>{origin=null});
})();

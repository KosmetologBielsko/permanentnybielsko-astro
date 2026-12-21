(()=>{
 const root=document.querySelector('.bh-career-cover');
 if(!root)return;
 const list=root.querySelector('[role=tablist]');
 const tabs=Array.from(list.querySelectorAll('button'));
 const panels=tabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
 let active=tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true');
 function select(n,focus=false) {
  active=(n+tabs.length)%tabs.length;
  tabs.forEach((tab,i)=>{
   const current=active===i;
   tab.setAttribute('aria-selected',String(current));
   tab.tabIndex=current?0:-1;
   panels[i].hidden=!current;
  });
  if(focus)tabs[active].focus({preventScroll:true});
 }
 tabs.forEach((tab,i)=>tab.addEventListener('click',()=>select(i)));
 list.addEventListener('keydown',e=>{
  const keys={ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:tabs.length-1};
  if(!Object.hasOwn(keys,e.key))return;
  e.preventDefault();
  select(keys[e.key],true);
 });
 const group=root.querySelector('.bh-career-events');
 let start;
 group.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 group.addEventListener('touchcancel',()=>{start=null});
 group.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  start=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))select(active+(dx<0?1:-1));
 },{passive:true});
 list.hidden=false;
})();

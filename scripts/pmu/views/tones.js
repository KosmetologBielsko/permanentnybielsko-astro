// Native radio controls work with keyboard, mouse and touch even before this optional swipe enhancement.
(()=>{
  const root=document.querySelector('.bh-tones');
  if(!root)return;
  const art=root.querySelector('.bh-tones-art');
  const shades=Array.from(root.querySelectorAll('input[name="bh-tone"]'));
  let start;
  art.addEventListener('touchstart',e=>{
    start=e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  art.addEventListener('touchcancel',()=>{start=null},{passive:true});
  art.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)<40||Math.abs(dx)<1.4*Math.abs(dy))return;
    const current=shades.findIndex(input=>input.checked);
    shades[(current+shades.length+(dx<0?1:-1))%shades.length].click();
  },{passive:true});
})();

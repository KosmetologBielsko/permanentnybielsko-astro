(() => {
  const panel=document.querySelector('.bh-optic');
  if(!panel)return;
  const frame=panel.querySelector('.bh-optic-photo');
  const ring=frame.querySelector('.bh-optic-ring');
  const [base,detail]=frame.querySelectorAll('img');
  const selector=panel.querySelector('.bh-optic-switch');
  const buttons=[...selector.querySelectorAll('button')];
  let x=.36,y=.59;
  function paint(){
    const w=frame.clientWidth,h=frame.clientHeight,r=ring.offsetWidth/2;
    if(!w||!h)return;
    x=Math.min(1-r/w,Math.max(r/w,x));
    y=Math.min(1-r/h,Math.max(r/h,y));
    frame.style.setProperty('--bx',x*100+'%');
    frame.style.setProperty('--by',y*100+'%');
  }
  function choose(button){
    const {method,photo,alt}=button.dataset;
    buttons.forEach(b=>{
      b.setAttribute('aria-pressed',String(b===button));
      panel.querySelector('#'+b.getAttribute('aria-controls')).hidden=b!==button;
    });
    base.alt=alt;
    base.src=detail.src=photo;
    [x,y]=method==='silky'?[.36,.59]:[.43,.35];
    paint();
  }
  function move(e){
    const rect=frame.getBoundingClientRect();
    x=(e.clientX-rect.x)/rect.width;
    y=(e.clientY-rect.y)/rect.height;
    paint();
  }
  frame.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    frame.setPointerCapture(e.pointerId);
    move(e);
  });
  frame.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse' || frame.hasPointerCapture(e.pointerId))move(e);
  });
  frame.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    x+=e.key==='ArrowRight' ? .05 : e.key==='ArrowLeft' ? -.05 : 0;
    y+=e.key==='ArrowDown' ? .05 : e.key==='ArrowUp' ? -.05 : 0;
    paint();
  });
  buttons.forEach(b=>b.addEventListener('click',()=>choose(b)));
  selector.hidden=false;
  frame.tabIndex=0;
  panel.classList.add('bh-optic-ready');
  const method=new URLSearchParams(location.search).get('method');
  choose(buttons.find(b=>b.dataset.method===method)||buttons[0]);
  if('ResizeObserver' in window)new ResizeObserver(paint).observe(frame);
  else window.addEventListener('resize',paint);
})();

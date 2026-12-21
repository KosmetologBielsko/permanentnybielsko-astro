(()=>{
  const root=document.querySelector('.pmu-gallery .rg');
  if(!root)return;
  const q=(s)=>root.querySelector(s),all=(s)=>Array.from(root.querySelectorAll(s));
  const box=q('.rg-stage'),wall=q('.rg-photos'),dialog=q('.rg-modal'),preview=q('.rg-preview');
  if(!dialog.showModal)return;
  function fallback(image,source){
    image.onerror=()=>{
      image.onerror=null;
      image.removeAttribute('srcset');
      image.src=source;
    };
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:760px), (max-width:1024px) and (orientation:portrait)');
  const filters=all('[data-area]'),toggle=q('[data-grid]'),jump=all('.rg-bottom [data-step]');
  const types={silky:['b','brwi'],cien:['c','brwi'],usta:['u','usta'],oczy:['k','kreski']};
  const media=new Map();
  for(const anchor of document.querySelectorAll('.pmu-gallery-photo [data-pmu-photo]')){
    const found=anchor.pathname.match(/\/(silky|cien|usta|oczy)-(\d+)\.webp$/);
    if(!found)continue;
    const [,type,key]=found,[abbr,area]=types[type],img=anchor.querySelector('img');
    if(img)media.set(abbr+Number(key),{img,type,area,anchor});
  }
  const portfolio='b12 u7 k8 b4 c6 u23 b14 k3 u13 b1 c3 k1 b8 u26 b2 k4 b19 u27 c12 k5 b10 u4 b16 k12 c14 b7 k15 c1 u1 b6 c8 u9 b3'
    .split(' ').map(key=>media.get(key)).filter(Boolean);
  if(!portfolio.length)return;
  let photos=[],offset=0,index=0,grid=false;
  // x, y and diameter as percentages of the artwork, largest first
  const wide=[[50,50,31],[26,37,19],[73,61,17],[72,18,14],[32,79,14],[12,76,15],[9,24,12],[88,29,18],[89,79,15],[19,5,8],[60,96,10],[40,3,7],[79,96,8],[0,56,9],[99,55,8]];
  const tall=[[51,49,46],[15,26,26],[86,69,26],[79,16,29],[26,83,27],[9,57,20],[41,11,17],[92,39,19],[58,90,17],[5,91,10],[99,94,15],[8,4,9]];
  const wrap=i=>(i+photos.length)%photos.length;
  function paint(){
    const coords=mobile.matches?tall:wide;
    box.classList.toggle('rg-grid',grid);
    toggle.textContent=grid?toggle.dataset.round:toggle.dataset.grid;
    jump.forEach(b=>b.hidden=grid);
    wall.style.translate='none';
    const nodes=photos.slice(0,grid?photos.length:coords.length).map((_,i)=>{
      const number=wrap(offset+i),item=photos[number],btn=document.createElement('button');
      const [x,y,d]=coords[i]||[0,0,0];
      btn.type='button';
      btn.style.cssText='--x:'+x+'%;--y:'+y+'%;--d:'+d+'%';
      const image=document.createElement('img');
      fallback(image,item.img.src);
      image.alt=item.img.alt+' · '+(number+1);
      image.decoding='async';
      if(grid)image.loading='lazy';
      if(!i&&!grid)image.fetchPriority='high';
      image.sizes=grid?'(max-width:760px) 30vw, 15vw':Math.ceil(d*1.08)+'vw';
      image.srcset=item.img.srcset;
      image.src=item.img.src;
      btn.append(image);
      btn.onclick=()=>show(number);
      return btn;
    });
    const restore=wall.contains(document.activeElement);
    wall.replaceChildren(...nodes);
    if(restore)nodes[0].focus({preventScroll:true});
    if(!reduced.matches)wall.animate([{opacity:.55,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:320,easing:'ease-out'});
  }
  function select(area){
    if(!portfolio.some(item=>item.area===area))area='all';
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.area===area)));
    photos=portfolio.filter(item=>area==='all'||item.area===area);
    offset=0;
    box.scrollTop=0;
    paint();
  }
  function show(n){
    index=wrap(n);
    const {type,img,anchor}=photos[index],link=q('[data-type="'+type+'"]');
    fallback(preview,img.src);
    preview.alt=img.alt;
    preview.sizes='(max-width:760px) 92vw, 460px';
    preview.srcset=img.srcset?img.srcset+', '+anchor.href+' '+Number(img.getAttribute('width'))+'w':'';
    preview.src=anchor.href;
    all('.rg-link').forEach(el=>el.hidden=el!==link);
    q('[data-lips]').hidden=type!=='usta';
    q('[data-brows]').hidden=type!=='silky'&&type!=='cien';
    if(!q('[data-brows]').hidden)q('[data-brows]').search='?method='+type;
    q('#rg-title').textContent=link.dataset.name;
    q('.rg-price').textContent=link.dataset.price;
    q('.rg-paging span').textContent=(index+1)+' / '+photos.length;
    const galleryId=anchor.closest('[data-pmu-gallery-section]')?.id||'pmu-gallery';
    if(!dialog.open){
      dialog.showModal();
      window.dispatchEvent(new CustomEvent('pa:gallery-open',{detail:{galleryId}}));
    }
    window.dispatchEvent(new CustomEvent('pa:gallery-view',{detail:{galleryId,assetUrl:anchor.href,assetKind:'image'}}));
  }
  function move(step){
    if(dialog.open)show(index+step);
    else if(!grid){offset=wrap(offset+step);paint()}
  }
  for(const el of [box,preview]){
    let start;
    el.addEventListener('pointerdown',e=>{start=e.pointerType!=='mouse'&&e.isPrimary?e:null});
    el.addEventListener('pointercancel',()=>start=null);
    el.addEventListener('pointerup',e=>{
      if(!start||start.pointerId!==e.pointerId)return;
      const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>44&&Math.abs(dx)>1.4*Math.abs(dy))move(dx<0?1:-1);
    });
  }
  box.addEventListener('pointermove',e=>{
    if(grid||reduced.matches||e.pointerType!=='mouse')return;
    const r=box.getBoundingClientRect();
    wall.style.translate=((.5-(e.clientX-r.left)/r.width)*3)+'% '+((.5-(e.clientY-r.top)/r.height)*5)+'%';
  });
  box.onpointerleave=()=>wall.style.translate='none';
  root.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||(!dialog.open&&(grid||!wall.contains(e.target))))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  };
  filters.forEach(btn=>btn.onclick=()=>select(btn.dataset.area));
  all('[data-step]').forEach(btn=>btn.onclick=()=>move(Number(btn.dataset.step)));
  q('.rg-close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  toggle.onclick=()=>{grid=!grid;offset=0;box.scrollTop=0;paint()};
  mobile.addEventListener('change',paint);
  q('.rg-fallback').hidden=true;
  [box,q('.rg-tools'),q('.rg-bottom')].forEach(el=>el.hidden=false);
  select(new URLSearchParams(location.search).get('area'));
})();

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
  // Use the same source IDs in all languages and in both gallery dialogs.
  const key='bh.gallery.favourites.v1';
  const picks=new Map();
  const browLead=['b21','b22','b23','b24','b25','b1'];
  const order='b21 u7 k8 b4 c6 u23 b14 k3 u13 b12 c3 k1 b1 b22 b23 b24 b25 b8 u26 b2 k4 b19 u27 c12 k5 b10 u4 b16 k12 c14 b7 k15 c1 u1 b6 c8 u9 b3';
  for(const id of order.split(' ').concat([...media.keys()])) {
    const item=media.get(id);
    if(item)picks.set(id,{...item,id});
  }
  if(!picks.size)return;
  const portfolio=[...picks.values()];
  const fav=q('.rg-fav'),saved=q('.rg-saved'),motion=q('.rg-motion'),empty=q('.rg-empty');
  const warning=q('.rg-warning'),hint=q('.rg-hint');
  const normalHint=hint.textContent;
  const archive=document.querySelector('[data-pmu-gallery-dialog]');
  const extra=fav.cloneNode(true);
  extra.hidden=true;
  archive?.querySelector('[data-pmu-dialog-close]')?.before(extra);
  let archiveItem;
  function read(value){
    const ids=JSON.parse(value||'[]');
    return new Set(Array.isArray(ids)?ids.filter(id=>picks.has(id)):[]);
  }
  let likes=new Set();
  try{likes=read(localStorage.getItem(key))}catch{ /* Keep the gallery usable without storage. */ }
  let photos=[],area='all',index=0,grid=false,paused=reduced.matches;
  let playing=false,hover=false,inView=true,start=null,blockedUntil=0;
  let width=0,height=0,step=0,rows=3,scroll=0,goal=0,time=0,raf=0,last=0;
  const cells=new Map();
  const wrap=i=>((i%photos.length)+photos.length)%photos.length;
  const still=()=>grid||area==='saved';
  function mark(btn,item){
    if(!item)return;
    const on=likes.has(item.id),name=on?fav.dataset.remove:fav.dataset.add;
    btn.setAttribute('aria-pressed',String(on));
    btn.querySelector('span').textContent=name;
    btn.setAttribute('aria-label',name);
    btn.title=name;
  }
  function update(){
    saved.querySelector('b').textContent=likes.size;
    saved.classList.toggle('has-items',likes.size>0);
    mark(fav,photos[index]);mark(extra,archiveItem);
    for(const b of wall.children)b.classList.toggle('is-saved',likes.has(b.dataset.id));
  }
  function save(item){
    if(!item)return;
    if(likes.has(item.id))likes.delete(item.id);else likes.add(item.id);
    try{
      if(likes.size)localStorage.setItem(key,JSON.stringify([...likes]));
      else localStorage.removeItem(key);
      warning.hidden=true;
    }catch{warning.hidden=false}
    hint.hidden=!photos.length||!warning.hidden;
    update();
  }
  fav.onclick=()=>save(photos[index]);
  extra.onclick=()=>save(archiveItem);
  window.addEventListener('pa:gallery-view',e=>{
    if(!archive?.open)return;
    archiveItem=portfolio.find(item=>item.anchor.href===e.detail?.assetUrl);
    extra.hidden=!archiveItem;
    mark(extra,archiveItem);
  });
  function syncSaved(){
    if(area==='saved'&&!dialog.open&&!archive?.open){
      const current=document.activeElement;
      const restore=wall.contains(current),id=current?.dataset?.id;
      select('saved',true);
      if(restore)([...wall.children].find(b=>b.dataset.id===id)||wall.firstElementChild||saved).focus({preventScroll:true});
    }else update();
    schedule();
  }
  window.addEventListener('storage',e=>{
    if(e.key!==key&&e.key!==null)return;
    try{likes=read(e.newValue);syncSaved()}catch{}
  });
  archive?.addEventListener('close',syncSaved);
  dialog.addEventListener('close',syncSaved);
  function tile(number,flat){
    const item=photos[number],btn=document.createElement('button'),image=document.createElement('img');
    btn.type='button';
    btn.dataset.id=item.id;
    btn.classList.toggle('is-saved',likes.has(item.id));
    image.alt=item.img.alt+' · '+(number+1);
    image.decoding='async';image.draggable=false;
    if(flat)image.loading='lazy';
    if(number===0&&!flat)image.fetchPriority='high';
    fallback(image,item.anchor.href);
    image.sizes=area==='saved'?'(max-width:350px) 92vw, 320px':flat?'(max-width:760px) 30vw, 15vw':Math.ceil(step)+'px';
    image.srcset=item.img.srcset;
    image.src=item.img.src;
    btn.append(image,saved.querySelector('svg').cloneNode(true));
    const badge=item.anchor.querySelector('.pmu-gallery-badge');
    if(badge)btn.append(badge.cloneNode(true));
    btn.onclick=e=>{if(!e.detail||performance.now()>=blockedUntil)show(number)};
    return btn;
  }
  // Virtual rows only mount the circles touching the stage. Scale each at
  // its distance from the optical centre, without cropping the original file.
  function place(){
    if(!width||!height||!step||still()||!photos.length)return;
    const first=Math.floor(scroll-width/(2*step))-1;
    const end=Math.ceil(scroll+width/(2*step))+1;
    const visible=new Set(),mid=Math.floor(rows/2);
    for(let col=first;col<=end;col++)for(let row=-mid;row<=mid;row++){
      const slot=col*rows+row;
      const x=(col-scroll+.5*(Math.abs(row)%2))*step;
      const y=row*step*.865;
      const near=Math.exp(-1.22*(x*x+y*y)/(step*step));
      const size=.788+.165*near+.07*Math.cos(slot*4.83+time*.45);
      const dx=x+width/2,dy=y+height/2+step*.022*Math.sin(time*.67+slot*7.06);
      const r=size*step/2;
      if(dx+r<0||dx-r>width||dy+r<0||dy-r>height)continue;
      visible.add(slot);
      let b=cells.get(slot);
      if(!b){
        // Every photo can reach the centre, even when outer rows are cropped.
        b=tile(wrap(col+Math.round(row*photos.length/rows)),false);b.style.width=step+'px';
        wall.append(b);cells.set(slot,b);
      }
      b.style.transform='translate3d('+(dx-step/2).toFixed(2)+'px,'+(dy-step/2).toFixed(2)+'px,0) scale('+size.toFixed(4)+')';
      b.style.opacity=String(1-.20*Math.max(0,Math.min(1,Math.abs(x)*4/width-1)));
      b.tabIndex=slot===Math.round(scroll)*rows?0:-1;
    }
    for(const [k,b] of cells)if(!visible.has(k)){
      cells.delete(k);b.remove();
    }
  }
  function schedule(){
    if(!raf&&!document.hidden&&inView&&!still()&&!dialog.open&&!archive?.open)
      raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=0;
    if(document.hidden||!inView||still()||dialog.open||archive?.open)return;
    if(now-last<30){schedule();return}
    const dt=Math.min(.06,(now-last)/1000);last=now;
    playing=!paused&&!hover&&!start&&!wall.contains(document.activeElement);
    if(playing){time+=dt;goal+=dt*14/Math.max(1,step)}
    if(!start)scroll+=(goal-scroll)*(reduced.matches?1:1-Math.exp(-dt*11));
    if(Math.abs(goal-scroll)<.001)scroll=goal;
    place();
    if(playing||scroll!==goal)schedule();
  }
  function measure(){
    if(still())return;
    const w=box.clientWidth,h=box.clientHeight;
    if(!w||!h||w===width&&h===height)return;
    width=w;height=h;
    step=Math.max(104,Math.min(w*(mobile.matches ? .38 : .192),h*.51,350));
    rows=Math.max(3,2*Math.ceil((h/step-.9)/1.73)+1);
    cells.clear();wall.replaceChildren();place();schedule();
  }
  function setMotion(value){
    paused=value;
    motion.setAttribute('aria-label',paused?motion.dataset.play:motion.dataset.pause);
    motion.title=motion.getAttribute('aria-label');
    motion.classList.toggle('is-paused',paused);schedule();
  }
  function paint(){
    const flat=still();
    box.classList.toggle('rg-grid',flat);
    box.classList.toggle('rg-favourites',area==='saved');
    jump.forEach(b=>b.hidden=flat);
    motion.hidden=flat;
    toggle.hidden=area==='saved';
    toggle.textContent=grid?toggle.dataset.round:toggle.dataset.grid;
    q('.rg-bottom').hidden=area==='saved';
    empty.hidden=!!photos.length;
    wall.hidden=!photos.length;
    hint.hidden=!photos.length||!warning.hidden;
    hint.textContent=area==='saved'?hint.dataset.saved:normalHint;
    width=height=0;cells.clear();wall.replaceChildren();
    if(flat)wall.append(...photos.map((_,n)=>tile(n,true)));
    else measure();
    update();
  }
  function select(next,keep=false){
    area=filters.some(b=>b.dataset.area===next)?next:'all';
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.area===area)));
    photos=area==='saved'?[...likes].map(id=>picks.get(id)):portfolio.filter(item=>area==='all'||item.area===area);
    if(area==='brwi'){
      const lead=browLead.map(id=>picks.get(id)).filter(Boolean);
      photos=lead.concat(photos.filter(item=>!browLead.includes(item.id)));
    }
    const top=keep?box.scrollTop:0;
    scroll=goal=index=0;
    paint();box.scrollTop=top;
  }
  function show(n){
    index=wrap(n);
    mark(fav,photos[index]);
    all(".rg-paging button").forEach(b=>b.disabled=photos.length<2);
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
  function move(delta){
    if(dialog.open){if(photos.length>1)show(index+delta);return}
    if(still())return;
    goal=Math.round(goal)+delta;
    if(wall.contains(document.activeElement)||reduced.matches){
      const focus=wall.contains(document.activeElement);
      scroll=goal;place();
      if(focus)cells.get(goal*rows)?.focus({preventScroll:true});
    }else schedule();
  }
  box.addEventListener('pointerdown',e=>{
    if(still()||e.button!==0||!e.isPrimary||!step)return;
    blockedUntil=0;goal=scroll;start={id:e.pointerId,x:e.clientX,y:e.clientY,origin:scroll,drag:false};
  });
  box.addEventListener('pointermove',e=>{
    if(!start||start.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(!start.drag){
      if(Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){start=null;schedule();return}
      if(Math.abs(dx)<7)return;
      start.drag=true;box.setPointerCapture(e.pointerId);
      box.classList.add('rg-dragging');
    }
    scroll=goal=start.origin-dx/step;place();
  });
  function end(e){
    if(e.type==='lostpointercapture'&&e.target!==box)return;
    if(!start||start.id!==e.pointerId)return;
    if(start.drag)blockedUntil=performance.now()+350;
    start=null;box.classList.remove('rg-dragging');schedule();
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,end);
  box.addEventListener('pointerenter',e=>{hover=e.pointerType==='mouse'});
  box.addEventListener('pointerleave',()=>{hover=false;schedule()});
  wall.addEventListener('focusout',schedule);
  let swipe;
  preview.addEventListener('pointerdown',e=>{swipe=e.isPrimary&&e.pointerType!=='mouse'?e:null});
  preview.addEventListener('pointercancel',()=>swipe=null);
  preview.addEventListener('pointerup',e=>{
    if(!swipe||swipe.pointerId!==e.pointerId)return;
    const dx=e.clientX-swipe.clientX,dy=e.clientY-swipe.clientY;
    swipe=null;
    if(Math.abs(dx)>44&&Math.abs(dx)>1.4*Math.abs(dy))move(dx<0?1:-1);
  });
  root.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||(!dialog.open&&(still()||!wall.contains(e.target))))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  };
  filters.forEach(btn=>btn.onclick=()=>select(btn.dataset.area));
  all('[data-step]').forEach(btn=>btn.onclick=()=>move(Number(btn.dataset.step)));
  q('.rg-close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  empty.querySelector('button').onclick=()=>{select('all');filters[0].focus({preventScroll:true})};
  toggle.onclick=()=>{grid=!grid;scroll=goal=0;paint();box.scrollTop=0};
  motion.onclick=()=>setMotion(!paused);
  reduced.addEventListener('change',()=>setMotion(reduced.matches));
  document.addEventListener('visibilitychange',schedule);
  if('ResizeObserver'in window)new ResizeObserver(measure).observe(box);
  else window.addEventListener('resize',measure);
  if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;schedule();
  }).observe(box);
  q('.rg-fallback').hidden=true;
  [box,q('.rg-tools'),q('.rg-bottom')].forEach(el=>el.hidden=false);
  setMotion(paused);
  select(new URLSearchParams(location.search).get('area'));
})();

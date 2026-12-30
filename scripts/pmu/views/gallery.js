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
  const order='b1 u7 k8 b4 c6 u23 b14 k3 u13 b12 c3 k1 b8 u26 b2 k4 b19 u27 c12 k5 b10 u4 b16 k12 c14 b7 k15 c1 u1 b6 c8 u9 b3';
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
  // Preserve public work numbers across filters, language switches and
  // rearrangements. Append new IDs here; never renumber existing ones.
  const numbers='b1 u7 k8 b4 c6 u23 b14 k3 u13 b12 c3 k1 b8 u26 b2 k4 b19 u27 c12 k5 b10 u4 b16 k12 c14 b7 k15 c1 u1 b6 c8 u9 b3 b5 b9 b11 b13 b15 b17 b18 b20 c4 c2 c5 c7 c9 c10 c11 c13 c15 c16 u2 u3 u5 u6 u8 u10 u11 u12 u14 u15 u16 u17 u18 u19 u20 u21 u22 u24 u25 k2 k6 k7 k9 k10 k11 k13 k14'.split(' ');
  const share=q('.rg-share'),send=q('.rg-send'),draft=q('.rg-draft'),chooser=q('.rg-chooser');
  const repick=q('.rg-repick'),options=q('.rg-options'),samples=q('.rg-examples'),strip=q('.rg-selected');
  const groupButton=q('.rg-many'),singleButton=q('.rg-modal .rg-invite');
  const confirm=q('.rg-confirm'),title=q('#rg-share-title'),message=q('.rg-message');
  const status=q('.rg-live'),stack=q('.rg-stack'),progress=q('.rg-progress');
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.toggleAttribute('data-in-view',entry.isIntersecting);
    }).observe(groupButton);
  }
  const archiveLinks=archive?.querySelector('.pmu-gallery-dialog-links');
  const archiveInvite=singleButton.cloneNode(true);
  archiveLinks?.append(archiveInvite);
  const eligible=new Map();
  for(const item of portfolio){
    const number=numbers.indexOf(item.id)+1;
    const path=item.anchor.pathname;
    const file=path.match(/^\/images\/galeria-10\/(silky|cien|usta|oczy)\/\1-(\d+)\.webp$/);
    if(!number||!file||types[file[1]][0]+Number(file[2])!==item.id)continue;
    eligible.set(item.id,{number,item,href:'https://www.permanentnybielsko.com'+path});
  }
  let choices=[],selected=[],fromFavourites=false;
  function previewImage(choice) {
    const image=document.createElement('img');
    image.alt=choice.item.img.alt;
    image.decoding='async';
    image.src=choice.item.img.src;
    fallback(image,choice.href);
    return image;
  }
  function sharingControls(){
    choices=[...likes].map(id=>eligible.get(id)).filter(Boolean);
    groupButton.hidden=!choices.length;
    stack.replaceChildren(...choices.slice(0,3).map(previewImage));
    if(choices.length>3){
      const count=document.createElement('b');
      count.textContent='+'+(choices.length-3);
      stack.append(count);
    }
    hint.hidden=!photos.length||!warning.hidden;
    if(share.open&&fromFavourites)share.close();
  }
  const describe=choice=>samples.dataset.caption+' '+choice.number;
  function compose(){
    if(!selected.length||selected.length>3)return;
    chooser.hidden=true;draft.hidden=false;
    strip.replaceChildren();samples.replaceChildren();
    repick.hidden=!fromFavourites||choices.length<2;
    const variant=selected.length===1?'one':'many';
    title.textContent=title.dataset[variant];
    message.textContent=message.dataset[variant];
    const lines=[message.textContent,''];
    for(const choice of selected){
      const label=describe(choice);
      const frame=document.createElement('div'),num=document.createElement('span');
      num.textContent='#'+choice.number;
      frame.append(previewImage(choice),num);strip.append(frame);
      const link=document.createElement('a');
      link.href=choice.href;link.target='_blank';link.rel='noopener noreferrer';
      link.textContent=label;
      lines.push('❤️ '+label,choice.href);
      samples.append(link);
    }
    send.href='https://wa.me/48730900125?text='+encodeURIComponent(lines.join('\n'));
    share.scrollTop=0;
  }
  function refreshSelection(){
    const total=selected.length;
    confirm.disabled=total===0;
    progress.textContent=total+' / 3'+(total===3?' · '+progress.dataset.limit:'');
    Array.from(options.children).forEach((button,i)=>{
      const on=selected.includes(choices[i]);
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-disabled',String(!on&&total>=3));
    });
  }
  function choose(){
    send.removeAttribute('href');
    title.textContent=title.dataset.choose;
    draft.hidden=true;chooser.hidden=false;
    options.replaceChildren();
    for(const choice of choices){
      const button=document.createElement('button'),number=document.createElement('span');
      button.type='button';
      number.textContent='#'+choice.number;
      button.setAttribute('aria-label',describe(choice));
      button.append(previewImage(choice),number);
      button.onclick=()=>{
        if(selected.includes(choice))selected=selected.filter(p=>p!==choice);
        else if(selected.length<3)selected.push(choice);
        refreshSelection();
      };
      options.append(button);
    }
    refreshSelection();share.scrollTop=options.scrollTop=0;
  }
  function openMessage(item){
    fromFavourites=!item;
    selected=item?[eligible.get(item.id)].filter(Boolean):[...choices];
    if(!selected.length)return;
    if(selected.length>3){selected=[];choose()}
    else compose();
    share.showModal();
    share.scrollTop=0;
    title.focus({preventScroll:true});
  }
  singleButton.onclick=()=>openMessage(photos[index]);
  archiveInvite.onclick=()=>openMessage(archiveItem);
  groupButton.onclick=()=>openMessage();
  confirm.onclick=()=>{compose();title.focus({preventScroll:true})};
  repick.onclick=()=>{choose();options.firstElementChild?.focus({preventScroll:true})};
  q('.rg-exit').onclick=()=>share.close();
  q('.rg-return').onclick=()=>{
    share.close();
    if(dialog.open)dialog.close();
    if(archive?.open)archive.close();
    if(area==='saved'&&fromFavourites){
      select('all');
      saved.focus({preventScroll:true});
      root.scrollIntoView({block:'start'});
    }
  };
  share.onclick=e=>{if(e.target===share)share.close()};
  share.addEventListener('close',()=>{if(!share.open)send.removeAttribute('href');schedule()});
  function mark(btn,item){
    if(!item)return;
    const on=likes.has(item.id),name=on?fav.dataset.remove:fav.dataset.add;
    btn.setAttribute('aria-pressed',String(on));
    if(btn.querySelector('span'))btn.querySelector('span').textContent=name;
    const choice=eligible.get(item.id);
    btn.setAttribute('aria-label',name+(choice?' · '+describe(choice):''));
    btn.title=name;
  }
  function update(){
    sharingControls();
    saved.querySelector('b').textContent=likes.size;
    saved.classList.toggle('has-items',likes.size>0);
    mark(fav,photos[index]);mark(extra,archiveItem);
    for(const tile of wall.children){
      const item=picks.get(tile.dataset.id);
      if(!item)continue;
      tile.classList.toggle('is-saved',likes.has(item.id));
      mark(tile.querySelector('.rg-heart'),item);
    }
  }
  function save(item){
    if(!item)return;
    if(likes.has(item.id))likes.delete(item.id);else likes.add(item.id);
    try{
      if(likes.size)localStorage.setItem(key,JSON.stringify([...likes]));
      else localStorage.removeItem(key);
      warning.hidden=true;
    }catch{warning.hidden=false}
    syncSaved();
    status.textContent=(likes.has(item.id)?status.dataset.saved:status.dataset.removed)+' · '+likes.size;
  }
  fav.onclick=()=>save(photos[index]);
  extra.onclick=()=>save(archiveItem);
  window.addEventListener('pa:gallery-view',e=>{
    if(!archive?.open)return;
    archiveItem=portfolio.find(item=>item.anchor.href===e.detail?.assetUrl);
    extra.hidden=!archiveItem;
    mark(extra,archiveItem);
    archiveInvite.hidden=!eligible.has(archiveItem?.id);
  });
  function syncSaved(){
    if(area==='saved'&&!dialog.open&&!archive?.open){
      const current=document.activeElement,tile=current?.closest('.rg-tile');
      const restore=wall.contains(current),id=tile?.dataset.id,pos=[...wall.children].indexOf(tile);
      select('saved',true);
      if(restore){
        const next=[...wall.children].find(b=>b.dataset.id===id)||wall.children[pos]||wall.lastElementChild;
        (next?.querySelector('.rg-open')||saved).focus({preventScroll:true});
      }
    }else update();
    schedule();
  }
  window.addEventListener('storage',e=>{
    if(e.key!==key&&e.key!==null)return;
    try{likes=read(e.newValue);syncSaved()}catch{}
  });
  archive?.addEventListener('close',()=>{archiveItem=undefined;syncSaved()});
  dialog.addEventListener('close',syncSaved);
  function tile(number,flat){
    const item=photos[number],btn=document.createElement('button'),image=document.createElement('img');
    const card=document.createElement('div'),heart=document.createElement('button');
    card.className='rg-tile';
    card.dataset.id=btn.dataset.id=heart.dataset.id=item.id;
    btn.type=heart.type='button';
    btn.className='rg-open';
    heart.className='rg-heart';
    heart.append(saved.querySelector('svg').cloneNode(true));
    mark(heart,item);
    card.classList.toggle('is-saved',likes.has(item.id));
    image.alt=item.img.alt+' · '+(eligible.get(item.id)?.number??number+1);
    image.decoding='async';image.draggable=false;
    if(flat)image.loading='lazy';
    if(number===0&&!flat)image.fetchPriority='high';
    fallback(image,item.anchor.href);
    image.sizes=area==='saved'?'(max-width:350px) 92vw, 320px':flat?'(max-width:760px) 45vw, 20vw':Math.ceil(step)+'px';
    image.srcset=item.img.srcset;
    image.src=item.img.src;
    btn.append(image);card.append(btn,heart);
    btn.onclick=e=>{if(!e.detail||performance.now()>=blockedUntil)show(number)};
    heart.onclick=e=>{if(!e.detail||performance.now()>=blockedUntil)save(item)};
    return card;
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
      const tab=slot===Math.round(scroll)*rows?0:-1;
      if(!b.firstElementChild.hasAttribute('tabindex')||b.firstElementChild.tabIndex!==tab)b.firstElementChild.tabIndex=b.lastElementChild.tabIndex=tab;
      const edge=Math.min(dx,width-dx,dy,height-dy);
      b.classList.toggle('rg-edge',edge<r*.38||dx+r*.70>width-20||dy+r*.70>height-20);
      b.style.setProperty('--scale',size.toFixed(4));
    }
    for(const [k,b] of cells)if(!visible.has(k)){
      cells.delete(k);b.remove();
    }
  }
  function schedule(){
    if(!raf&&!document.hidden&&inView&&!still()&&!dialog.open&&!archive?.open&&!share.open)
      raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=0;
    if(document.hidden||!inView||still()||dialog.open||archive?.open||share.open)return;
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
    toggle.querySelector('span').textContent=grid?toggle.dataset.round:toggle.dataset.grid;
    q('.rg-bottom').hidden=flat;
    empty.hidden=!!photos.length;
    wall.hidden=!photos.length;
    hint.hidden=!photos.length||!warning.hidden;
    hint.textContent=area==='saved'&&photos.length>1?hint.dataset.saved:normalHint;
    width=height=0;cells.clear();wall.replaceChildren();
    if(flat)wall.append(...photos.map((_,n)=>tile(n,true)));
    else measure();
    update();
  }
  function select(next,keep=false){
    area=filters.some(b=>b.dataset.area===next)?next:'all';
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.area===area)));
    photos=area==='saved'?[...likes].map(id=>picks.get(id)):portfolio.filter(item=>area==='all'||item.area===area);
    const top=keep?box.scrollTop:0;
    scroll=goal=index=0;
    paint();box.scrollTop=top;
  }
  function show(n){
    index=wrap(n);dialog.scrollTop=0;
    mark(fav,photos[index]);
    const entry=eligible.get(photos[index].id);
    singleButton.hidden=!entry;
    q('.rg-number').textContent=entry?' · '+describe(entry):'';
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
      if(focus)cells.get(goal*rows)?.firstElementChild.focus({preventScroll:true});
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
    if(share.open||e.altKey||e.ctrlKey||e.metaKey||(!dialog.open&&(still()||!wall.contains(e.target))))return;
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

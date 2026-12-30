(() => {
 const section=document.getElementById('pytania');
 if (!section) return;
 const q=selector=>section.querySelector(selector);
 const all=selector=>Array.from(section.querySelectorAll(selector));
 const input=q('#find'), entries=all('.faqentry'), filters=all('[data-group]'), groups=all('.qa-group');
 const expand=q('#all'), empty=q('#none'), status=q('#found'), chat=q('.askmore');
 const plain=s=>s.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/[^a-z0-9]+/g,' ').trim();
 const index=entries.map(card=>plain([card.dataset.cat,card.dataset.keys,card.querySelector('summary').textContent,card.querySelector('p').textContent].join(' ')));
 const chatByTopic=new Map([['',chat.href]]);
 let visible=entries;

 function syncExpand(){
  const opened=visible.length>0 && visible.every(card=>card.open);
  expand.textContent=opened?'Zwiń wszystkie':'Rozwiń wszystkie';
  expand.setAttribute('aria-expanded',String(opened));
  expand.hidden=!visible.length;
 }
 function filter(topic,reset=true){
  chat.href=chatByTopic.get(topic) || chatByTopic.get('');
  const terms=plain(input.value).split(' ').filter(Boolean);
  visible=[];
  entries.forEach((card,i)=>{
   card.hidden=(topic!=='' && card.dataset.cat!==topic) || !terms.every(term=>index[i].includes(term));
   if(!card.hidden) visible.push(card);
   if(reset) card.open=visible[0]===card;
  });
  groups.forEach(group=>group.hidden=!group.querySelector('.faqentry:not([hidden])'));
  filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.group===topic)));
  empty.hidden=visible.length>0;
  status.textContent='Liczba pytań · '+visible.length;
  syncExpand();
 }
 function selectTopic(topic){
  input.value='';
  filter(topic);
  q('.faqbox').scrollIntoView({block:'start'});
 }
 filters.forEach(btn=>btn.addEventListener('click',()=>selectTopic(btn.dataset.group)));
 input.addEventListener('input',()=>filter(''));
 input.addEventListener('keydown',e=>{if(e.key==='Escape'){input.value='';filter('')}});
 q('#reset').addEventListener('click',()=>selectTopic(''));
 section.addEventListener('toggle',event=>{if(event.target.matches('.faqentry'))syncExpand()},true);
 expand.addEventListener('click',()=>{
  const shouldOpen=expand.getAttribute('aria-expanded')!=='true';
  visible.forEach(card=>card.open=shouldOpen);
  syncExpand();
 });
 const header=document.querySelector('[data-site-header]');
 const promo=document.querySelector('.studio-link');
 function measureHeader(){
  const offset=Math.max(header?.getBoundingClientRect().bottom||0,promo?.getBoundingClientRect().bottom||0);
  document.documentElement.style.setProperty('--qa-space',Math.ceil(offset+22)+'px');
 }
 measureHeader();
 window.addEventListener('resize',measureHeader);

 // Keep non-JS answers navigable with native details/summary and real anchors.
 function openFromURL(){
  const entry=document.getElementById(location.hash.slice(1));
  if(!entry || !entry.matches('#pytania .faqentry'))return;
  if(entry.hidden){input.value='';filter('',false)}
  entry.open=true;
  entry.scrollIntoView({block:'start',behavior:'instant'});
 }
 filter('',false);
 window.addEventListener('hashchange',openFromURL);
 if(location.hash)openFromURL();

 const hero=document.querySelector('.bh-cover');
 if(!hero)return;
 const find=selector=>hero.querySelector(selector);
 const chooser=find('.bh-choose'), buttons=Array.from(chooser.querySelectorAll('button[data-slide]'));
 const items=buttons.map(button=>JSON.parse(button.dataset.slide));
 const photo=find('.bh-art img'), title=find('h1'), direct=find('.bh-direct');
 const wa=find('.bh-effects'),fees=find('.bh-fees');
 const topic=slide=>slide.area ? slide.label : '';
 items.forEach(item=>{if(item.whatsapp)chatByTopic.set(topic(item),item.whatsapp)});
 const notice=document.querySelector('[data-cookie-consent]');
 if(notice && window.ResizeObserver) {
  const sync=()=>hero.style.setProperty('--bh-notice',Math.ceil(notice.getBoundingClientRect().height)+'px');
  new ResizeObserver(sync).observe(notice,{box:'border-box'});
  sync();
 }
 let current=0,touch=null;
 function switchTo(n,focus=false){
  current=(n+items.length)%items.length;
  if(focus)buttons[current].focus({preventScroll:true});
  const item=items[current];
  hero.dataset.area=item.area;
  if(item.srcset)photo.srcset=item.srcset;
  else photo.removeAttribute('srcset');
  photo.src=item.src;
  photo.alt=item.alt;
  title.querySelector('span').textContent=item.first;
  title.querySelector('em').textContent=item.second;
  if(title.hasAttribute('aria-label'))title.setAttribute('aria-label',item.first+' '+item.second);
  find('.bh-desc').textContent=item.lead;
  const text=Array.from(direct.childNodes).find(node=>node.nodeType===Node.TEXT_NODE && node.textContent.trim());
  if(text)text.nodeValue=item.cta+' ';
  if(wa && item.whatsapp)wa.href=item.whatsapp;
  if(fees && item.price)fees.href=item.price;
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===current)));
  input.value='';
  filter(topic(item));
 }
 buttons.forEach((button,i)=>button.addEventListener('click',()=>switchTo(i)));
 chooser.addEventListener('keydown',event=>{
  const n={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:items.length-1}[event.key];
  if(typeof n==='number'){event.preventDefault();switchTo(n,true)}
 });
 hero.addEventListener('touchstart',event=>{
  touch=event.touches.length===1 && !event.target.closest('button,a') ? event.touches[0] : null;
 },{passive:true});
 hero.addEventListener('touchend',event=>{
  if(!touch)return;
  const dx=event.changedTouches[0].clientX-touch.clientX,dy=event.changedTouches[0].clientY-touch.clientY;
  touch=null;
  if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5)switchTo(current+(dx<0?1:-1));
 },{passive:true});
 hero.addEventListener('touchcancel',()=>touch=null);
 chooser.hidden=false;
 direct.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  selectTopic(topic(items[current]));
  q('h2').setAttribute('tabindex','-1');
  q('h2').focus({preventScroll:true});
 });
})();

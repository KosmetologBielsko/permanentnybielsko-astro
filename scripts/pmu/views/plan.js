(() => {
  const box=document.querySelector('.vp-finder');
  if(!box)return;
  const find=s=>box.querySelector(s);
  const city=find('#vp-city'),dialog=find('dialog'),route=find('[data-vp-route]');
  const trigger=find('.vp-route-link'),picked=find('.vp-picked'),trip=picked.querySelector('button');
  const params=new URLSearchParams(location.search);
  const from=[...city.options].find(o=>o.value===params.get('city'));
  if(from)from.selected=true;
  function refreshRoute(){
    const option=city.selectedOptions[0];
    const url=new URL(route.dataset.vpRoute);
    if(option.dataset.origin)url.searchParams.set('origin',option.dataset.origin);
    route.href=url.href;
    find('output').textContent=option.dataset.estimate;
    trip.textContent=option.dataset.origin?option.value+' → Bielsko-Biała · '+option.dataset.estimate:option.dataset.estimate;
  }
  city.addEventListener('change',refreshRoute);
  window.addEventListener('pageshow',refreshRoute);
  refreshRoute();
  if(typeof dialog.showModal==='function'){
    const open=document.createElement('button');
    open.type='button';
    open.className=trigger.className;
    open.append(...trigger.childNodes);
    open.setAttribute('aria-haspopup','dialog');
    open.setAttribute('aria-controls',dialog.id);
    trigger.replaceWith(open);
    for(const button of [open,trip])button.addEventListener('click',()=>dialog.showModal());
    find('.vp-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  }else trip.addEventListener('click',()=>trigger.click());

  const normalize=s=>s.toLowerCase().replaceAll('ł','l').normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const prices=document.querySelector('.pmu-price-catalog');
  const groups=new Map([...prices.querySelectorAll('.pmu-price-nav a')].map(a=>[a.hash,a.textContent.replace('↓','').trim()]));
  const rows=[...prices.querySelectorAll('.pmu-price-row')].map(el=>{
    const group=el.closest('.pmu-price-group'),href='#'+group.id;
    const label=groups.get(href)||group.querySelector('h3').textContent;
    const dt=el.querySelector('dt').cloneNode(true);
    const duration=dt.querySelector('.pmu-price-time');
    duration?.remove();
    const name=dt.textContent.trim().replace(/\*+$/,'').trim();
    const cost=el.querySelector('dd').textContent.trim();
    const key=normalize([name,cost,label,el.dataset.vpTerms,group.dataset.serviceKey,el.dataset.vpService,
      group.id==='price-group-2'?'oczy oczu oči':'',group.id==='price-group-4'?'odswiezanie':'',
      el.dataset.vpService?'pmu makijaż permanentny permanent makeup':''].join(' '));
    return {href,name,cost,key,id:el.dataset.vpService,info:[label,duration?.textContent].filter(Boolean).join(' · ')};
  });
  const results=find('#vp-results'),heading=find('#vp-count'),list=find('.vp-results-list'),query=find('#vp-query');
  const form=find('form');
  function show(items,selected=false){
    results.hidden=false;
    heading.textContent=selected?heading.dataset.choice:items.length?heading.dataset.count+' · '+items.length:heading.dataset.none;
    picked.hidden=!selected;
    find('.vp-no-results').hidden=!!items.length;
    const fragment=document.createDocumentFragment();
    for(const item of items){
      const a=document.createElement('a'),title=document.createElement('span'),sm=document.createElement('small');
      const price=document.createElement('b'),arrow=document.createElement('span');
      a.href=item.href;
      sm.textContent=item.info;
      title.append(sm,item.name);
      price.textContent=item.cost;
      arrow.textContent='↓';
      arrow.setAttribute('aria-hidden','true');
      a.append(title,price,arrow);
      fragment.append(a);
    }
    list.replaceChildren(fragment);
  }
  function search(){
    const text=normalize(query.value);
    if(!text){results.hidden=true;return}
    const parts=text.split(' ');
    show(rows.filter(row=>parts.every(word=>row.key.includes(word))));
  }
  query.addEventListener('input',search);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    search();
    const target=results.hidden?document.getElementById('cennik-skrot'):heading;
    query.blur();
    target.focus({preventScroll:true});
    target.scrollIntoView();
  });
  find('.vp-reset').addEventListener('click',()=>{
    query.value='';
    search();
    query.focus({preventScroll:true});
    form.scrollIntoView({block:'center'});
  });
  form.hidden=false;
  find('.vp-fallback').hidden=true;
  const selected=rows.find(row=>row.id&&row.id===params.get('service'));
  if(selected)show([selected],true);
  else if(query.value)search();
})();

(() => {
function fmt(m){return [m>=60?Math.floor(m/60)+' godz.':'',m%60?m%60+' min':''].filter(Boolean).join(' ')}
 const calc=document.querySelector('[data-visit]');
 if(!calc)return;
 const {services,trips,booksy}=JSON.parse(calc.dataset.visit);
 const q=sel=>document.querySelector(sel);
 const el=q('#zabieg'), start=q('#start-point');
 if(!el)return;
 function refresh(){
  const sv=services[el.value], booking=q('#booking');
  let mins=Number(q('.local-calc').dataset.start);
  if(start){
   const route=trips[Number(start.value)];
   mins=route.min;
   const group=start.selectedOptions[0].closest('optgroup');
   q('#from-name').textContent=(group?.label==='Katowice'?'Katowice · ':'')+route.name;
   q('#from-point').textContent=route.start;
   q('#from-dist').textContent='ok. '+route.km+' km · '+route.min+' min w jedną stronę';
   q('#roadtime').textContent=fmt(mins*2);
   q('#open-map').href=route.map;
   q('#osm-start').href=route.source;
  }
  q('#czas').textContent=fmt(sv.minutes);
  q('#cena').textContent=sv.price+' zł';
  q('#razem').textContent=fmt(mins*2+sv.minutes);
  q('#korekta').textContent=sv.note;
  q('#more').href=sv.url;
  booking.href=sv.booking?booksy:'/kontakt/';
  booking.textContent=sv.booking?'Sprawdź terminy w Booksy':'Zapytaj o konsultację';
 }
 refresh();el.onchange=refresh;
 if(start)start.onchange=refresh;
 document.querySelectorAll('#dlaczego a[data-plan]').forEach(link=>{
  link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   el.value=link.dataset.plan;
   el.dispatchEvent(new Event('change',{bubbles:true}));
  });
 });
 window.addEventListener('pageshow',refresh);
 document.querySelectorAll('.old-options details,.travel-notes details').forEach(d=>{
  d.addEventListener('toggle',()=>{
   if(d.open) d.parentElement.querySelectorAll('details').forEach(y=>{if(y!==d)y.open=false})
  });
 });
})();

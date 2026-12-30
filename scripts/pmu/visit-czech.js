(() => {
  const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const {towns,services:srv,sets,booksy,form,gallery:initialGallery}=JSON.parse(q('.local-calc').dataset.visit);
  const origin=q('#start-point'),service=q('#zabieg');
  const fmt=m=>[m>=60?Math.floor(m/60)+' h':'',m%60?m%60+' min':''].filter(Boolean).join(' ');
  const requested=new URLSearchParams(location.search).get('odkud');
  if(Object.hasOwn(towns,requested))origin.value=requested;
  // Keep the clean #dojazd target. Use only a same-site service path as a
  // starting example. Prefilling the dropdown is not a measured user choice.
  if(location.hash==='#dojazd' && document.referrer.startsWith(location.origin+'/cs/')){
   const from=new URL(document.referrer).pathname;
   const example=['cien','usta','rzesy'].find(key=>srv[key].url===from);
   if(example)service.value=example;
  }
  function refresh(){
   const [name,from,km,m,desc]=towns[origin.value],v=srv[service.value];
   q('#trasa-tytul').textContent=from+' do salonu';
   q('#from-name').textContent=name;
   q('#from-dist').textContent='cca '+km+' km · '+m+' min jedním směrem';
   q('#route-note').textContent=desc;
   const addr=new URL('https://www.google.com/maps/dir/');
   addr.search=new URLSearchParams({api:1,travelmode:'driving',origin:name+', Česko',destination:'Barlickiego 5/23, 43-300 Bielsko-Biała, Polska',destination_place_id:'ChIJ-RfkM9-hFkcRoDQeFLxwpFc'});
   q('#open-map').href=addr.href;
   q('#trip-link').href='https://www.rome2rio.com/s/'+encodeURIComponent(name.replace(' ','-'))+'/Bielsko-Bia%C5%82a';
   q('#roadtime').textContent=fmt(m*2);
   q('#czas').textContent=fmt(v.min);
   q('#cena').textContent=v.price;
   q('#koruny').textContent=v.czk;
   q('#razem').textContent=fmt(v.min+2*m);
   q('#pl-name').textContent=v.pl;
   const cta=q('#booking');
   cta.href=v.booking?booksy:form;
   if(v.booking)cta.target='_blank';
   else cta.removeAttribute('target');
   cta.textContent=v.booking?'Volné termíny na Booksy':'Zeptat se před rezervací';
   q('#more').href=v.url;
   q('#more').textContent=v.category==='talk'?'Napsat předem':'O zákroku';
   q('#korekta').textContent={
   new:'V ceně je i korekce po zahojení do 3 měsíců. Na korekci si naplánujte samostatnou cestu.',
   talk:'Jde o samostatnou konzultaci bez pigmentace. Můžete si přinést ukázku toho, jak se běžně líčíte.',
   remove:'Čas i cena se vztahují na jednu návštěvu. Další postup závisí na původní pigmentaci.',
   refresh:'Tato cena platí pro oživení PMU z mého salonu do dvou let. U práce odjinud cenu stanovím po konzultaci.'
   }[v.category];
  }
  origin.addEventListener('change',refresh);service.addEventListener('change',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
  const zoom=q('#cz-zoom'),zoomImg=zoom.querySelector('img');
  function gallery(i){
   const g=sets[i];
   all('[data-set]').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)));
   q('#cz-gallery-title').textContent=g.title;q('#cz-gallery-text').textContent=g.copy;
   q('#cz-choose').dataset.plan=g.key;
   all('[data-zoom]').forEach((b,n)=>{
    b.querySelector('img').src=g.images[n];b.querySelector('img').alt=g.name+' · ukázka práce Bogusławy Herdy '+(n+1);b.setAttribute('aria-label','Zvětšit fotografii · '+g.name+' '+(n+1));
   });
  }
  all('[data-set]').forEach((b,i)=>b.addEventListener('click',()=>gallery(i)));
  all('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{
   const img=b.querySelector('img');zoomImg.src=img.src;zoomImg.alt=img.alt;zoom.showModal();
  }));
  zoom.addEventListener('click',e=>{if(e.target!==zoomImg)zoom.close()});gallery(initialGallery);
  const selectedHero=()=>JSON.parse(q('[data-slide][aria-pressed="true"]').dataset.slide);
  q('.bh-effects').addEventListener('click',()=>{const slide=selectedHero();gallery(slide.area?sets.findIndex(g=>g.key===slide.service):initialGallery)});
  function choose(key){service.value=key;service.dispatchEvent(new Event('change',{bubbles:true}))}
  all('[data-plan]').forEach(a=>a.addEventListener('click',()=>choose(a.dataset.plan)));
  all('.bh-fees,.trip-quick').forEach(a=>a.addEventListener('click',()=>{const s=selectedHero();if(s.area)choose(s.service)}));
})();

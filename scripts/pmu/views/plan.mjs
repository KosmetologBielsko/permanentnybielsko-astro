// The catalogue is the source of all localized names, durations and prices.
// Keep the original service keys for incoming links from treatment pages.
export default function plan({main,t,url,esc,routes,booksy,get,set,first,tag,children,byClass,append,replace}) {
 const hero=byClass(main,'price-hero');
 const photo=byClass(hero,'price-hero-photo');
 const map='https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=Barlickiego+5%2F23%2C+Bielsko-Bia%C5%82a%2C+Polska&destination_place_id=ChIJ-RfkM9-hFkcRoDQeFLxwpFc';
 const serviceKeys={
   0:['konsultacja'],1:['cien','silky','mix'],2:['kreski','eyeliner','dolna','obie','obie-dekoracyjne'],3:['usta']
 };
 const aliases={
   cien:'ombre pudrowe puder shading brows stínované', silky:'silky hairstroke włoski włoskowe hair strokes vláskování',
   mix:'silky mieszana combination kombinace', usta:'usta usta permanentne lips rty',
   kreski:'linia rzęs lash line řas', eyeliner:'dekoracyjna oční linka', dolna:'dolna lower dolní',
   obie:'góra dół rzęsy upper lower', 'obie-dekoracyjne':'eyeliner górna dół upper lower', konsultacja:'consultation konzultace'
 };
 for (const [id,keys] of Object.entries(serviceKeys)) {
   const group=first(main,n=>get(n,'id')==='price-group-'+id);
   const rows=children(byClass(group,'pmu-price-list')).filter(n=>n.tagName==='div');
   keys.forEach((key,i)=>{
     set(rows[i],'data-vp-service',key);
     set(rows[i],'data-vp-terms',aliases[key]);
   });
 }
 const local='Bielsko-Biała';
 const towns=routes.map(({city,km,min})=>({
   city, origin:km?city+(['Olsztyn','Janów'].includes(city)?', powiat częstochowski':'')+', województwo śląskie, Polska':'',
   estimate:km?t('ok.','approx.','cca')+' '+km+' km · '+min+' min':t('Dojazd w Bielsku-Białej','Local trip in Bielsko-Biała','Místní cesta v Bielsko-Biała')
 }));
 const city=towns.find(r=>r.city==='Katowice')||towns[0];
 const search=t('Szukaj w cenniku','Search the price list','Hledat v ceníku');
 const trip=t('Zaplanuj dojazd','Plan your journey','Naplánovat cestu');
 const jump=[[1,t('Brwi','Brows','Obočí')],[3,t('Usta','Lips','Rty')],[2,t('Kreski','Eyeliner','Oční linky')],[0,t('Konsultacja','Consultation','Konzultace')]];
 const contact=esc(url('/kontakt/#przyjazd'));
 const ext='target="_blank" rel="noopener noreferrer"';
 replace(hero,`<div class="vp-finder">
   <div class="vp-cover">
    <div class="vp-content">
     <p>Bogusława Herda · Bielsko-Biała</p>
     <h1 id="cennik-tytul"><span>${t('Cennik','Prices','Ceník')}</span> ${t('makijażu permanentnego','for permanent makeup','permanentního make-upu')}</h1>
     <form role="search" aria-label="${search}" hidden>
      <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>
      <input id="vp-query" type="search" maxlength="96" enterkeyhint="search" autocomplete="off" aria-label="${search}" placeholder="${t('Wpisz np. brwi','Try brows','Zadejte např. obočí')}" aria-controls="vp-results">
      <button class="vp-btn" type="submit">${t('Szukaj','Search','Hledat')}</button>
     </form>
     <a class="vp-fallback" href="#cennik-pmu">${t('Pełny cennik','Full price list','Kompletní ceník')} ↓</a>
    </div>
   </div>
   <nav class="vp-jumps" id="plan-wizyty" aria-label="${t('Skróty w cenniku','Price list shortcuts','Rychlé odkazy v ceníku')}">
    ${jump.map(([id,text])=>`<a href="#price-group-${id}">${text}</a>`).join('')}
    <a class="vp-route-link" href="${contact}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>${trip}</a>
   </nav>
   <div id="vp-results" aria-labelledby="vp-count" hidden>
    <div class="vp-status">
     <h2 tabindex="-1" aria-live="polite" id="vp-count" data-count="${t('Wyniki','Results','Výsledky')}" data-none="${t('Brak wyników','No results','Bez výsledků')}" data-choice="${t('Twój wybór','Your selection','Váš výběr')}"></h2>
     <button type="button" class="vp-reset">${t('Wyczyść','Clear','Vymazat')}</button>
    </div>
    <div class="vp-results-list"></div>
    <p class="vp-no-results" hidden>${t('Spróbuj krótszej nazwy, np. „brwi”, „usta” lub „laser”.','Try a shorter name, like “brows”, “lips” or “laser”.','Zkuste kratší název, třeba „obočí“, „rty“ nebo „laser“.')}</p>
    <div class="vp-picked" hidden>
     <button type="button" aria-haspopup="dialog" aria-controls="vp-plan"></button>
     <a href="${esc(booksy)}" ${ext}>${t('Sprawdź terminy','Check availability','Zobrazit termíny')} ↗</a>
    </div>
   </div>
   <dialog id="vp-plan" aria-labelledby="vp-plan-title">
    <div class="vp-inside">
     <button type="button" aria-label="${t('Zamknij','Close','Zavřít')}" class="vp-close">×</button>
     <h2 id="vp-plan-title">${trip}</h2><p>ul. Barlickiego 5/23, ${local}</p>
     <label for="vp-city">${t('Miasto wyjazdu','Travelling from','Město odjezdu')}</label>
     <select id="vp-city">${towns.map(v=>`<option value="${esc(v.city)}" data-origin="${esc(v.origin)}" data-estimate="${esc(v.estimate)}"${city===v?' selected':''}>${esc(v.city)}</option>`).join('')}</select>
     <output for="vp-city">${esc(city.estimate)}</output>
     <p>${t('Przejazd autem w jedną stronę, bez korków i parkowania.','One-way drive, excluding traffic and parking.','Jízda autem jedním směrem bez kolon a parkování.')}</p>
     <a class="vp-btn" data-vp-route="${esc(map)}" href="${esc(map+'&origin='+encodeURIComponent(city.origin))}" ${ext}>${t('Otwórz trasę w Mapach','Get directions','Trasa v mapách')} ↗</a>
     <a class="vp-parking" href="${contact}">${t('Dane tras i parking','Route data and parking','Údaje o trase a parkování')} →</a>
    </div>
   </dialog>
  </div>`);
 set(photo,'class','vp-photo');
 set(tag(photo,'source'),'sizes','(max-width:760px) 100vw, 55vw');
 append(byClass(main,'vp-cover'),photo);
}

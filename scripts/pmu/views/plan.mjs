// Reuse the localized catalogue as the only source of prices, times and full names.
export default function plan({main,t,booksy,url,routes,esc,get,set,children,first,tag,byClass,flat,append,replace}) {
 const hero=byClass(main,'price-hero');
 const photo=byClass(hero,'price-hero-photo');
 const title=tag(hero,'h1');
 const source=tag(photo,'source');
 const author=get(byClass(hero,'pmu-price-author'),'href');
 const details=get(byClass(hero,'price-hero-scroll'),'href');
 const map='https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=Barlickiego+5%2F23%2C+Bielsko-Bia%C5%82a%2C+Polska&destination_place_id=ChIJ-RfkM9-hFkcRoDQeFLxwpFc';
 const imgRef=get(tag(byClass(hero,'pmu-price-author'),'img'),'src');
 const group=i=>first(main,n=>get(n,'id')==='price-group-'+i);
 const service=(id,groupId,index,short,img)=>{
  const rows=children(byClass(group(groupId),'pmu-price-list')).filter(x=>x.tagName==='div');
  const row=rows[index];
  const name=children(tag(row,'dt')).filter(n=>n.nodeName==='#text').map(flat).join('').replace(/\*$/,'').trim();
  const src=img?'/images/galeria-10/'+img+'-480.webp':imgRef;
  return {id,short,name,src,price:flat(tag(row,'dd')).trim(),time:flat(byClass(row,'pmu-price-time')).trim()};
 };
 const list=[
  service('silky',1,1,t('Brwi Silky','Silky brows','Obočí Silky'),'silky/silky-04'),
  service('cien',1,0,t('Brwi cieniem','Shaded brows','Stínované obočí'),'cien/cien-06'),
  service('mix',1,2,t('Włoski z cieniem','Strokes + shade','Vlásky a stín')),
  service('usta',3,0,t('Usta','Lips','Rty'),'usta/usta-07'),
  service('kreski',2,0,t('Linia rzęs','Lash enhancement','Linie řas'),'oczy/oczy-08'),
  service('eyeliner',2,1,t('Eyeliner','Eyeliner','Oční linka')),
  service('dolna',2,2,t('Kreska dolna','Lower liner','Dolní linka')),
  service('obie',2,3,t('Dół i góra','Lower + upper','Dolní + horní')),
  service('obie-dekoracyjne',2,4,t('Dół i eyeliner','Lower + eyeliner','Dolní + dekorativní')),
  service('konsultacja',0,0,t('Konsultacja','Consultation','Konzultace'))
 ];
 const start=list[0],local='Bielsko-Biała';
 const towns=routes.map(({city,km,min})=>({
  city,
  destination:km?city+' → '+local:t('Dojazd w Bielsku-Białej','Local trip in Bielsko-Biała','Místní cesta v Bielsko-Biała'),
  origin:km?city+(['Olsztyn','Janów'].includes(city)?', powiat częstochowski':'')+', województwo śląskie, Polska':'',
  estimate:km?t('ok.','approx.','cca')+' '+km+' km · '+min+' min':t('Sprawdź swój adres','Check your address','Zadejte svou adresu')
 }));
 const city=towns.find(r=>r.city==='Katowice') || towns[0];
 const next=t('Cena obejmuje zabieg i korektę do 3 miesięcy. Zaplanuj również drugi dojazd.','The price covers your first visit and a touch-up within 3 months. Allow for a second trip.','Cena zahrnuje zákrok a korekci do 3 měsíců. Počítejte i s druhou cestou.');
 const check=t('Na konsultacji omówimy Twoje oczekiwania i ocenimy wcześniejszą pigmentację.','We will discuss your goals and assess any existing pigmentation during the consultation.','Při konzultaci probereme vaše očekávání a posoudíme předchozí pigmentaci.');
 const auto=t('w gabinecie','at the studio','v salonu');
 const ext='target="_blank" rel="noopener noreferrer"';
 const row=`<strong data-vp-service>${esc(start.name)}</strong><span><span data-vp-time>${esc(start.time)}</span> ${auto}</span>`;
 const book=t('Rezerwacja','Book a visit','Rezervace');
 const link=t('Przejdź do Booksy','Open Booksy','Přejít na Booksy');
 replace(hero,`<div id="plan-wizyty" class="vp">
  <div class="vp-art"><a href="${esc(url('/kontakt/#przyjazd'))}" class="vp-address">Barlickiego 5/23 &nbsp;·&nbsp; Bielsko-Biała</a></div>
  <div class="vp-body">
   <h1 id="cennik-tytul"><span>${esc(flat(title))}</span>${t('Twoja wizyta','Your visit','Vaše návštěva')}</h1>
   <div class="vp-fields">
    <label>${t('Zabieg','Treatment','Zákrok')}<select id="vp-service" disabled>
     ${list.map(v=>`<option value="${v.id}" data-title="${esc(v.name)}" data-img="${esc(v.src)}" data-time="${esc(v.time)}" data-price="${esc(v.price)}">${esc(v.short)}</option>`).join('')}
    </select></label>
    <label>${t('Miasto wyjazdu','Travelling from','Město odjezdu')}<select id="vp-city" disabled>
     ${towns.map(v=>`<option value="${esc(v.city)}" data-origin="${esc(v.origin)}" data-destination="${esc(v.destination)}" data-estimate="${esc(v.estimate)}"${city===v?' selected':''}>${esc(v.city)}</option>`).join('')}
    </select></label>
   </div>
   <div role="status" aria-atomic="true">
    <div class="vp-row"><img src="${esc(start.src)}" alt="" width="96" height="96" decoding="async"><div>${row}</div><b data-vp-price>${esc(start.price)}</b></div>
    <p class="vp-terms" data-next="${esc(next)}" data-check="${esc(check)}">${next}</p>
    <div class="vp-trip"><span>${esc(city.destination)}</span><b>${esc(city.estimate)}</b></div>
   </div>
   <div class="vp-actions">
    <a class="vp-primary" data-vp-book href="${esc(booksy)}" ${ext}>${book} ↗</a>
    <a class="vp-link" data-vp-route="${esc(map)}" href="${esc(map+'&origin='+encodeURIComponent(city.origin))}" ${ext}>${t('Trasa w Mapach','Get directions','Trasa v mapách')} ↗</a>
   </div>
   <p class="vp-note">${t('Przejazd autem w jedną stronę, bez korków i parkowania.','One-way drive, excluding traffic and parking.','Jízda autem jedním směrem bez kolon a parkování.')} <a href="${esc(url('/kontakt/#przyjazd'))}">${t('Dane tras i parking','Route data and parking','Údaje o trase a parkování')} ↗</a></p>
   <a class="vp-link" href="#cennik-pmu">${t('Pełny cennik','Full price list','Kompletní ceník')} ↓</a>
   <a class="vp-overview" href="${esc(details)}">${t('Ceny w skrócie','Prices at a glance','Přehled cen')} ↓</a>
   <a class="vp-author" href="${esc(author)}">Bogusława Herda</a>
  </div>
  <dialog aria-labelledby="vp-book-title">
   <button type="button" aria-label="${t('Zamknij','Close','Zavřít')}" class="vp-close">×</button>
   <h2 id="vp-book-title">${t('Twój wybór','Your selection','Váš výběr')}</h2>
   <p>${row} · <b data-vp-price>${esc(start.price)}</b></p>
   <p>${t('Otworzysz profil gabinetu w Booksy. Odszukaj usługę i wybierz wolny termin. Nic nie zostało jeszcze zarezerwowane.','You will open the studio’s Booksy profile. Choose the service and a time there. Nothing has been booked yet.','Otevře se profil salonu na Booksy. Vyberte službu a volný termín. Zatím není nic rezervováno.')}</p>
   <div class="vp-actions"><a class="vp-primary" href="${esc(booksy)}" ${ext}>${link} ↗</a><a class="vp-link" href="tel:+48730900125">+48 730 900 125</a></div>
  </dialog>
 </div>`);
 set(photo,'class','vp-portrait');
 set(source,'sizes','(max-width: 760px) 100vw, 50vw');
 append(byClass(main,'vp-art'),photo);
}

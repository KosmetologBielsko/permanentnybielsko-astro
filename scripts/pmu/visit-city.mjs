import {readFileSync} from 'node:fs';
import {parse, serialize, serializeOuter} from 'parse5';
import {booksy} from './travel.mjs';
import {esc} from './article.mjs';
import {why, previous, directions} from './visit-katowice.mjs';

const data = file => JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
export const cities = data('visit-cities.json');
const trips = data('visit-routes.json');
const services = data('visit-services.json');
const workPhoto = data('photos.json').photos.gabinet26;
export const pathFor = c => '/makijaz-permanentny-'+c.slug+'/';
const duration = m => [m>=60 ? Math.floor(m/60)+' godz.' : '',m%60 ? m%60+' min' : ''].filter(Boolean).join(' ');
const capital = s => s[0].toUpperCase()+s.slice(1);
const external = 'target="_blank" rel="noopener noreferrer"';

export function cityLinks(){
  return `<details class="bh-fold bh-city-links"><summary>Zaplanuj wizytę w Bielsku-Białej. Wybierz miasto wyjazdu</summary>
    <div class="bh-links">${cities.map(c=>`<a href="${pathFor(c)}">${esc(c.city)} →</a>`).join(' ')}</div></details>`;
}

function gallery(c){
 const photos=c.photos.map(p=>`<a href="${esc(p.url)}" aria-label="Otwórz galerię. ${esc(p.alt)}"><img alt="${esc(p.alt)}" loading="lazy" decoding="async" width="800" height="1000" src="${p.src}"></a>`).join('');
 return `<section class="local-story" id="prace">
   <div class="story-photos">${photos}</div>
   <div class="story-copy"><p class="pmu-home-kicker">${c.slug==='katowice'?'Prace Bogusławy Herdy · Galeria brwi':'Z mojej galerii · '+esc(c.kicker.split('·').at(-1).trim())}</p>
   <h2>${esc(c.story)}</h2><p>${esc(c.copy)}</p><p>${esc(c.more)}</p>
   <div class="story-links"><a href="/poradnik/${c.guide}/">${esc(c.read)}</a><a href="/galeria/">Cała galeria</a></div></div></section>`;
}

function faq(c){
 const kat=c.slug==='katowice';
 return `<section id="pytania" class="local-faq"><div>
   <p class="pmu-home-kicker">Przed rezerwacją${kat?'':' · '+esc(c.city)}</p>
   <h2>${kat?'Pytania przed wyjazdem z Katowic':'O co warto zapytać?'}</h2>
   <div class="story-links"><a href="/poradnik/">Poradnik PMU</a>${c.related?`<a href="/poradnik/${c.related[0]}/">${esc(c.related[1])}</a>`:''}</div></div>
   <div>${c.questions.map(([q,a])=>`<details name="questions"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </section>`;
}

function comparison(c){
 const {label,headline,copy,extra,alternative}=c.comparison;
 const choices=[c.svc,alternative].map(key=>{
   const service=services[key];
   return `<a href="#dojazd" data-plan="${esc(key)}"><span>${esc(service.name)}</span><strong>${esc(service.price)} zł · ${service.minutes} min <span aria-hidden="true">→</span></strong></a>`;
 }).join('');
 return `<section class="local-story why" id="dlaczego">
   <div class="story-copy">
    <p class="pmu-home-kicker">Bogusława Herda · ${esc(label)}</p>
    <h2>${esc(headline)}</h2><p>${esc(copy)}</p><p>${esc(extra)}</p>
    <div class="compare"><b>Porównaj przed wizytą</b>${choices}</div>
    <div class="story-links"><a href="#prace">Zobacz moje prace</a><a href="#dojazd">Sprawdź cenę i czas wizyty</a></div>
   </div>
   <figure class="bh-work">
    <img src="${esc(workPhoto.src)}" width="800" height="1200" loading="lazy" decoding="async" alt="Bogusława Herda podczas pracy w gabinecie">
    <figcaption>Bogusława Herda<span>Bielsko-Biała · Barlickiego 5/23</span></figcaption>
   </figure>
  </section>`;
}

function mapFrom(origin){
 const map=new URL(trips[0].map);
 map.searchParams.set('origin',origin);
 return map.href;
}

function departures(c){
 if(c.slug==='katowice')return trips;
 if(!c.nearby)return [];
 return [
   {name:c.city,start:'Wyjazd z miejscowości',km:c.km,min:c.mins,map:mapFrom(c.city+', województwo śląskie, Polska'),source:c.source},
   ...c.nearby.map(({name,km,min,origin,source})=>({name,km,min,map:mapFrom(origin),source,start:'Orientacyjny punkt wyjazdu'}))
 ];
}

function getThere(c,routes){
 const osm='<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="https://project-osrm.org/">OSRM</a>';
 const geonames='<a href="https://www.geonames.org/">GeoNames</a> <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>';
 const title=`<h2 id="trasa-tytul">${esc(capital(c.origin))}<br>do Bielska-Białej</h2>`;
 if(routes.length){
   const kat=c.slug==='katowice';
   const points=(start,end)=>routes.slice(start,end).map((t,i)=>`<option value="${start+i}">${esc(t.name)} · ${t.min} min</option>`).join('');
   const t=routes[0];
   const description=kat?'To orientacyjny przejazd samochodem z wybranego punktu do okolicy gabinetu. Czas zaokrąglam w górę do 5 minut. Sprawdź bieżący ruch, podając w mapach swój adres.':'Czas i odległość są orientacyjne. Dla punktów w okolicy korzystam ze współrzędnych GeoNames i tras OSRM. Sprawdź bieżący ruch, podając w mapach swój adres. Uwzględnij parkowanie i dojście do gabinetu.';
   return `${kat?'<h2 id="trasa-tytul">Z Katowic do&nbsp;Bielska-Białej</h2>':title}
   <p class="street">Przyjmuję przy <strong>ul. Barlickiego 5/23</strong>, w pobliżu Galerii Sfera. Wybierz miejsce wyjazdu i zabieg, żeby obliczyć czas wizyty z podróżą w obie strony.</p>
   <label for="start-point">Skąd jedziesz samochodem?</label>
   <div class="select-frame"><select id="start-point">
    ${kat?`<optgroup label="Katowice">${points(0,7)}</optgroup><optgroup label="Okolice Katowic">${points(7)}</optgroup>`:points(0)}
   </select></div>
   <div class="journey" aria-live="polite">
    <div><i></i><div><strong id="from-name">${kat?'Katowice · ':''}${esc(t.name)}</strong><small id="from-point">${esc(t.start)}</small></div></div>
    <div><span class="time-line" id="from-dist">ok. ${t.km} km · ${t.min} min w jedną stronę</span></div>
    <div><i></i><div><strong>Bielsko-Biała · Gabinet</strong><small>ul. Barlickiego 5/23</small></div></div>
   </div>
   <a id="open-map" href="${esc(t.map)}" ${external}>Otwórz trasę w Mapach Google</a>
   <details class="trip-source"><summary>Jak wyliczam czas przejazdu?</summary>
   <p>${description}</p>
   <a href="${esc(t.source)}" id="osm-start">Punkt startowy</a> · ${osm}${kat?'':' · '+geonames}</details>`;
 }
 const malopolska=['kety','oswiecim'].includes(c.slug);
 const map=mapFrom(c.city+', województwo '+(malopolska?'małopolskie':'śląskie')+', Polska');
 const credit=malopolska?`<a href="https://www.verymap.net/distances/${c.slug==='kety'?'3096328-3103402/kety':'3089658-3103402/oswiecim'}/bielsko-biala/">Verymap</a>`:osm+' · '+geonames;
 return `${title}
   <p class="distance"><b>ok. ${c.km} km</b> <i></i> ${c.mins} min samochodem</p>
   <p class="street">ul. Barlickiego 5/23, Bielsko-Biała<br>Deptak w pobliżu Galerii Sfera</p>
   <p class="mapline"><a href="${esc(map)}" ${external}>Wyznacz trasę ${esc(c.origin)}</a> <a href="/kontakt/">Wejście i parking</a></p>
   <p class="rail">${esc(c.rail.text)}</p><a class="train" href="${esc(c.rail.url)}" ${external}>${esc(c.rail.label)}</a>
   <details class="trip-source"><summary>Jak liczę czas dojazdu?</summary><p>To orientacyjny przejazd autem między miejscowościami w jedną stronę. Nie obejmuje korków, parkowania ani dojścia do gabinetu. Sprawdź aktualną trasę ze swojego adresu.</p>${credit}</details>`;
}

function planner(c){
 const kat=c.slug==='katowice',v=services[c.svc];
 const routes=departures(c),expanded=routes.length>0;
 const options=keys=>keys.map(k=>`<option value="${k}"${k===c.svc?' selected':''}>${esc(services[k].name)}</option>`).join('');
 const basic=['silky','cien','hybryda','usta','rzesy','dekoracyjna','dolna'];
 const list=expanded?`<optgroup label="Makijaż permanentny">${options(basic)}</optgroup>
   <optgroup label="Konsultacja i odświeżenie">${options(['konsultacja','odswbrwi','odswusta','odswoczy'])}</optgroup>
   <optgroup label="Usuwanie">${options(['usuwanie','remover'])}</optgroup>`:options([...basic,'usuwanie']);
 const settings={services,trips:routes,booksy};
 const transit=kat?undefined:`<details><summary>Dojazd komunikacją publiczną</summary>
    <p>${esc(c.rail.text)}</p>
    <div class="story-links"><a class="train" href="${esc(c.rail.url)}" ${external}>${esc(c.rail.label)}</a></div></details>`;
 return `<section class="local-trip${kat?' plan-kat':expanded?' plan-city':''}" id="dojazd" aria-labelledby="trasa-tytul">
  <div class="trip-info"><p class="pmu-home-kicker">Dojazd do gabinetu</p>${getThere(c,routes)}</div>
  <div class="local-calc" data-start="${c.mins}" data-visit="${esc(JSON.stringify(settings))}">
   <p class="pmu-home-kicker">${expanded?'Zaplanuj wizytę':'Plan pierwszej wizyty'}</p><h3>Ile czasu zarezerwować?</h3>
   <label for="zabieg">Wybierz zabieg</label><div class="select-frame"><select id="zabieg">${list}</select></div>
   <dl aria-live="polite"><div><dt>Przejazd w obie strony</dt><dd id="roadtime">${duration(c.mins*2)}</dd></div>
   <div><dt>W gabinecie</dt><dd id="czas">${duration(v.minutes)}</dd></div><div><dt>Cena zabiegu</dt><dd id="cena">${v.price} zł</dd></div>
   <div class="sum"><dt>Łącznie ok.</dt><dd id="razem">${duration(c.mins*2+v.minutes)}</dd></div></dl>
   ${expanded?'<p class="buffer">Dolicz czas na korki, parking i dojście.</p>':''}<p id="korekta" aria-live="polite">${esc(v.note)}</p>
   <a class="lc-main" id="booking" href="${v.booking?booksy:'/kontakt/'}" ${external}>${v.booking?'Sprawdź terminy w Booksy':'Zapytaj o konsultację'}</a>
   <p class="lc-links"><a id="more" href="${v.url}">O zabiegu</a><a href="/cennik-makijaz-permanentny/">Pełny cennik</a></p>
  </div>${expanded?directions(transit):''}</section>`;
}

// Work from the current Polish home so asset hashes, shared navigation,
// tracking, consent, video and booking components stay in sync at each build.
export function cityPage(c,home,css,js,{base,tree,get,set,cls,children,first,tag,byClass,flat,inner,append,before,after,replace}){
 const doc=parse(home), head=tag(doc,'head'), main=tag(doc,'main');
 const byId=id=>first(main,n=>get(n,'id')===id);
 const all=(n,name)=>[...tree(n)].filter(el=>el.tagName===name);
 const canonical=base+pathFor(c);
 const kat=c.slug==='katowice';
 const title=tag(head,'title');
 inner(title,esc(c.title));
 for(const n of all(head,'meta')){
   const key=get(n,'name')||get(n,'property');
   if(['og:title','twitter:title'].includes(key))set(n,'content',c.title);
   if(['description','og:description','twitter:description'].includes(key))set(n,'content',c.description);
   if(key==='og:url')set(n,'content',canonical);
 }
 for(const n of all(head,'link')){
   if(get(n,'rel')==='canonical')set(n,'href',canonical);
   if(get(n,'hreflang'))replace(n,'');
 }
 const json=first(head,n=>get(n,'type')==='application/ld+json');
 const entities=JSON.parse(flat(json)).filter(v=>['WebSite','Person'].includes(v['@type'])||Array.isArray(v['@type']));
 entities.push({'@context':'https://schema.org','@type':'WebPage','@id':canonical+'#webpage',url:canonical,
   name:c.title,description:c.description,inLanguage:'pl-PL',isPartOf:{'@id':base+'/#website'},
   about:{'@id':base+'/#localbusiness'},author:{'@id':base+'/#person'}});
 if(c.comparison)entities.push({'@context':'https://schema.org','@type':'FAQPage','@id':canonical+'#pytania',
   isPartOf:{'@id':canonical+'#webpage'},inLanguage:'pl-PL',
   mainEntity:c.questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))});
 json.childNodes[0].value=JSON.stringify(entities).replaceAll('<','\\u003c');
 append(head,`<link rel="stylesheet" href="${css}"><script defer src="${js}"></script>`);
 const langs=byClass(doc,'bph-languages');
 set(first(langs,n=>get(n,'hreflang')==='pl'),'href',pathFor(c));
 const award=kat && first(main,n=>n.tagName==='img'&&get(n,'src')?.includes('wicemistrzostwo-2023')&&+get(n,'width')>=540);
 const shell=byClass(main,'pmu-home-shell');
 const keep=['opinie-home','powrot-do-natury','makijaz-permanentny','autorytet','kontakt'];
 shell.childNodes=children(shell).filter(n=>cls(n,'bh-cover')||keep.includes(get(n,'id')));
 const hero=byClass(main,'bh-cover'), heading=tag(hero,'h1');
 const suffix='dla klientek '+c.origin;
 set(heading,'aria-label','Makijaż permanentny '+suffix);
 append(heading,` <small class="for-town">${esc(suffix)}</small>`);
 inner(byClass(hero,'bh-desc'),esc(c.lead));
 const firstSlide=tag(byClass(hero,'bh-choose'),'button');
 set(firstSlide,'data-slide',JSON.stringify({...JSON.parse(get(firstSlide,'data-slide')),lead:c.lead}));
 after(byClass(hero,'bh-hero-cta'),`<a href="#dojazd" class="trip-quick"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" width="16" height="18" viewBox="0 0 24 24"><path d="M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/></svg>Ok. ${c.mins} min ${esc(c.origin)}<span> · </span> Zaplanuj dojazd</a>`);
 const reviews=byId('opinie-home');
 inner(tag(reviews,'h2'),'Prawie 1300 opinii<br>na Booksy');
 inner(all(reviews,'p').at(-1),'Przeczytaj, jak klientki opisują spotkania ze mną. Na wspólnym profilu znajdziesz opinie o makijażu permanentnym i kosmetologii.');
 const section=byId('makijaz-permanentny'), intro=byClass(section,'pmu-home-section-heading');
 inner(tag(intro,'p'),esc(c.kicker));
 inner(tag(intro,'h2'),esc(c.heading));
 inner(all(intro,'p').at(-1),esc(c.intro));
 const grid=byClass(section,'pmu-home-treatments');
 const featured=byId(Object.keys(c.cards)[0]);
 grid.childNodes=[featured,...children(grid).filter(n=>n!==featured)];
 for(const [id,card] of Object.entries(c.cards)){
   const box=byClass(byId(id),'pmu-home-treatment-copy');
   inner(all(box,'p').at(-1),esc(card.description));
   if(card.heading){
     inner(tag(box,'p'),esc(card.kicker));inner(tag(box,'h3'),esc(card.heading));
     inner(tag(box,'strong'),esc(card.price));inner(tag(box,'a'),esc(card.link));
   }
 }
 const old=byClass(section,'pmu-home-old-pmu');
 if(kat){
   if(!award)throw Error('Missing World PMU 2023 award image');
   set(award,'alt','Bogusława Herda z nagrodą za wicemistrzostwo świata PMU w Monachium w 2023 roku');
   before(section,why(serializeOuter(award)));
   replace(old,previous);
 }else if(c.comparison){
   before(section,comparison(c));
   replace(old,previous);
 }else inner(tag(old,'p'),'Jeśli widzisz jeszcze poprzedni pigment, porozmawiajmy o nim przed rezerwacją. Przyda się aktualne zdjęcie w świetle dziennym.');
 const expert=byId('autorytet'), exp=byId('home-doswiadczenie');
 before(expert,gallery(c)+planner(c));
 inner(tag(exp.parentNode,'p'),'Bogusława Herda · Linergistka i trenerka');
 inner(exp,'Poznajmy się przed wizytą');
 inner(children(exp.parentNode).filter(n=>n.tagName==='p')[1],'Od ponad dekady zajmuję się makijażem permanentnym. W Bielsku-Białej przyjmuję klientki i szkolę linergistki. Moją autorską technikę Silky prezentuję też na międzynarodowych warsztatach.');
 inner(tag(byClass(expert,'pmu-home-stance'),'p'),'Na spotkanie możesz przyjść z gotowym pomysłem albo z jednym pytaniem. Najpierw porozmawiamy o tym, co lubisz w swojej twarzy.');
 after(expert,faq(c));
 const booking=byClass(byId('kontakt'),'pmu-home-booking-copy');
 inner(byClass(booking,'pmu-booking-intro'),'Zapraszam Cię do centrum Bielska-Białej, przy ul. Barlickiego 5/23.');
 inner(all(booking,'p').filter(n=>cls(n,'pmu-desktop-only')).at(-1),'Planujesz przyjazd '+esc(c.origin)+'? Jeśli masz wątpliwości przy wyborze wizyty, zadzwoń do mnie przed rezerwacją.');
 return serialize(doc);
}

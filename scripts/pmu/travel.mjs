import fs from 'node:fs';
const read = f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url)));
export const towns=read('towns.json');
export const regional='/poradnik/makijaz-permanentny-slask/';
export const routes=read('roads.json').map(([city,m,s])=>({city,km:Math.round(m/1000),min:Math.ceil(s/300)*5}));
export const url=t=>'/poradnik/'+t.slug+'/';
export const booksy='https://booksy.com/pl-pl/104871_boguslawa-herda-permanentny-make-up_salon-kosmetyczny_12680_bielsko-biala';
export const locales=['pl','en','cs'];
export function wording(lang,cityPlans=[]) {
 const t=(...a)=>a[locales.indexOf(lang)];
 const hub=t('Makijaż permanentny na Śląsku','Permanent makeup in Silesia','Permanentní make-up ve Slezsku');
 const lead=t('Klientki przyjeżdżają do mnie z całej Polski. Jeśli rozważasz dojazd do Bielska-Białej, zacznij od zdjęć wygojonych prac. Zobacz, jak brwi, usta i kreski wyglądają z bliska i na tle całej twarzy.','Clients travel to my studio from all over Poland. If you’re considering a trip to Bielsko-Biała, start with healed results. Look at brows, lips and eyeliner both close up and in the context of the whole face.','Přijíždějí za mnou klientky z celého Polska. Pokud zvažujete cestu do města Bielsko-Biała, prohlédněte si nejdřív zahojené výsledky. Podívejte se na obočí, rty a oční linky zblízka i v kontextu celého obličeje.');
 const proof=t('O jakości pracy gabinetu mówią same klientki. Przeczytaj, jak wspominają konsultację, przebieg wizyty i efekt.','Clients describe the quality of our work in their own words. Read about their consultations, appointments and results.','O kvalitě práce studia nejlépe vypovídají samy klientky. Přečtěte si, jak hodnotí konzultaci, návštěvu i výsledek.');
 const why=t('Kiedy warto dojechać?','When is the trip worth it?','Kdy se vyplatí přijet?');
 const confidence=t('Warto pojechać dalej, jeśli odpowiada Ci styl wygojonych prac i masz pewność, że rozumiesz plan zabiegu. Przed wyjazdem ustal, co obejmuje cena i kiedy zaplanować korektę.','It’s worth travelling further if you like the healed results and feel confident about the treatment plan. Before you set off, check what the price includes and when to return for a touch-up.','Pokud se vám líbí zahojené výsledky a máte jasno v postupu, vyplatí se i delší cesta. Předem si ověřte, co zahrnuje cena a kdy počítat s korekcí.');
 const trust='<a data-booksy-reviews href="'+booksy+'">'+t('Prawie 1300 opinii na Booksy','Nearly 1,300 reviews on Booksy','Téměř 1 300 hodnocení na Booksy')+' ↗</a>';
 const go=t('Sprawdź dojazd','Plan your trip','Naplánovat cestu');
 const source=t('Dane tras','Route data','Údaje o trase');
 const contact=t('Kontakt z gabinetem','Contact the studio','Kontaktovat studio');
 const guide=t('Poradnik PMU','PMU guides','Průvodce PMU');
 const destination='Barlickiego 5/23, Bielsko-Biała';
 const label=t('Miasto wyjazdu','Departure city','Město odjezdu');
 const notes=t('Samochodem w jedną stronę, od punktu w wybranym mieście do okolicy gabinetu. Szacunek bez korków, postojów i parkowania. Dokładną trasę sprawdź ze swojego adresu.','One-way drive from a reference point in the city to the area around the studio. Excludes traffic, stops and parking. Check the route from your address.','Orientační cesta autem z výchozího bodu ve městě do okolí studia. Čas nezahrnuje dopravní zácpy, zastávky ani parkování. Přesnou trasu si ověřte ze své adresy.');
 const map='https://www.google.com/maps/dir/?api=1&amp;travelmode=driving&amp;destination='+encodeURIComponent(destination+', Polska')+'&amp;destination_place_id=ChIJ-RfkM9-hFkcRoDQeFLxwpFc';
 const mapLink=t('Wyznacz trasę','Get directions','Vyhledat trasu');
 const approx=t('ok.','approx.','cca');
 const local=t('Podaj adres startowy w mapach','Set your starting address in Maps','Zadejte výchozí adresu v mapách');
 const travel=r=>r.km?approx+' '+r.km+' km · '+r.min+' min':local;
 const items=towns.map((o,i)=>[o.city,url(o),[t('Brwi włoskowe Silky czy cień?','Silky hair strokes or shading?','Vláskování Silky, nebo stínování?'),t('Usta i plan dwóch wizyt','Lip colour and two visits','Rty a plán dvou návštěv'),t('Kreski i kształt oka','Eyeliner and eye shape','Oční linky a tvar oka')][i]]);
 function cards(){return '<div class="bh-cards">'+items.map(([name,href,copy])=>'<a href="'+href+'"><span>'+name+'</span><strong>'+copy+' →</strong></a>').join('')+'</div>'}
 const access='<p>'+t('Na ul. Barlickiego obowiązuje strefa płatnego parkowania. Zostaw sobie czas na znalezienie miejsca. Jeśli jedziesz koleją, sprawdź połączenie do stacji Bielsko-Biała Główna.','Barlickiego Street is in the paid parking zone. Allow time to find a space. For the train, look up connections to Bielsko-Biała Główna.','Ulice Barlickiego je v zóně placeného parkování. Nechte si čas na hledání místa. Pokud jedete vlakem, ověřte si spojení do stanice Bielsko-Biała Główna.')+'</p><div class="bh-links"><a href="https://mzd.bielsko.pl/obszar-strefy/">'+t('Strefa parkowania','Parking zone','Parkovací zóna')+' ↗</a><a href="https://www.kolejeslaskie.pl/liniowy-rozklad-jazdy-linie/?ksl_route=S5">'+t('Rozkład S5','S5 timetable','Jízdní řád S5')+' ↗</a></div>';
 function planner(city='Katowice'){
  // Keep the 75 Silesian routes used by the regional guide and price list intact.
  const extra=cityPlans.filter(c=>!routes.some(r=>r.city===c.city))
   .map(c=>({city:c.city,km:c.km,min:c.mins,province:['kety','oswiecim'].includes(c.slug)?'małopolskie':'śląskie'}));
  const options=extra.length?[...routes,...extra].sort((a,b)=>a.city.localeCompare(b.city,'pl')):routes;
  const selected=options.find(r=>r.city===city);
  const credits=extra.length?'<small>Kęty i Oświęcim · <a href="https://www.verymap.net/distances/3096328-3103402/kety/bielsko-biala/">Verymap – Kęty</a> · <a href="https://www.verymap.net/distances/3089658-3103402/oswiecim/bielsko-biala/">Verymap – Oświęcim</a></small>':'';
  return `<div class="bh-route">
    <label for="bh-origin">${label}</label>
    <select id="bh-origin" autocomplete="off">${options.map(r=>`<option value="${r.city}" data-estimate="${travel(r)}"${r.province?` data-province="${r.province}"`:''}${r===selected?' selected':''}>${r.city}</option>`).join('')}</select>
    <output for="bh-origin" aria-live="polite">${travel(selected)}</output>
    <p>${destination}</p>
    <a class="bh-button" data-map="${map}" href="${map}&amp;origin=${encodeURIComponent(city+', województwo śląskie, Polska')}">${mapLink} ↗</a>
    <small>${t('W jedną stronę, bez korków i parkowania.','One way, excluding traffic and parking.','Jedním směrem, bez kolon a parkování.')}</small>
    <details class="bh-sources"><summary>${t('Jak liczymy czas przejazdu?','How is travel time estimated?','Jak odhadujeme čas jízdy?')}</summary><small>${notes}</small><small>${source} · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · <a href="https://project-osrm.org/">OSRM</a> · <a href="https://www.geonames.org/">GeoNames</a> <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>${credits}</details>
  </div>`;
 }
 const beauty=`<aside class="bh-beauty"><div><span class="bh-label">Bogusława Herda</span><h2>${t('Poznaj też gabinet kosmetologii','Explore my skincare studio','Poznejte také mé kosmetické studio')}</h2><p>${t('O pielęgnacji twarzy i ciała piszę też na stronie gabinetu kosmetologii.','I also write about face and body care on my skincare website.','O péči o obličej a tělo píšu také na webu svého kosmetického studia.')}</p></div><a href="https://kosmetologiabielsko.com/" hreflang="pl">kosmetologiabielsko.com ↗</a></aside>`;
 const pin='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/></svg>';
 const book='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/></svg>';
 const reviews=`<div class="bh-proof"><span aria-hidden="true">★★★★★</span>${trust}</div>`;
 function panel(mode,city,rating=''){
  const home=mode==='home',intro=home||mode==='hub',region=mode==='region',contactPage=mode==='contact';
  const directory=cityPlans.length?`<div class="bh-city-plans"><strong>Wybierz miasto, by zobaczyć plan wizyty</strong><div>${cityPlans.map(c=>`<a data-city-link="list" data-origin="${c.origin}" href="${c.href}">${c.city}</a>`).join(' ')}</div></div>`:'';
  const toggle=home ? '<span class="pmu-event-toggle" aria-hidden="true">+</span>' : '';
  const reviewBlock=home && rating
    ? `<div class="bh-visit-reviews"><div class="pmu-mobile-rating">${rating}</div>${trust}</div>`
    : reviews;
  const faqRoutes=(city,open=false)=>`<details class="bh-fold bh-trip"${open?' open':''}><summary>${pin}${t('Sprawdź dojazd z Twojego miasta','Plan your journey','Naplánujte si cestu')}${toggle}</summary>${planner(city)}</details>`;
  const related=`<details class="bh-fold bh-more"><summary>${book}${t('Poradniki przed wizytą','Guides for your visit','Články před návštěvou')}${toggle}</summary><div class="bh-cards"><a href="${regional}"><span>${t('Śląsk','Silesia','Slezsko')}</span><strong>${t('Jak wybrać gabinet?','How to choose a studio','Jak si vybrat studio?')} →</strong></a></div>${cards()}</details>`;
  const compact=t('Do mojego gabinetu w Bielsku-Białej przyjeżdżają klientki z całej Polski. Przed podróżą wspólnie zaplanujemy zabieg i korektę.','Clients travel to my Bielsko-Biała studio from all over Poland. We can plan your treatment and touch-up together before you travel.','Do mého studia ve městě Bielsko-Biała přijíždějí klientky z celého Polska. Před cestou společně naplánujeme zákrok i korekci.');
  const photo=`<picture class="bh-visit-photo"><img loading="lazy" decoding="async" width="900" height="1125" src="/_astro/gabinet28.yezu6YMV_Z1F5oUO.webp" srcset="/_astro/gabinet28.yezu6YMV_Z2o8kar.webp 480w, /_astro/gabinet28.yezu6YMV_Z1F5oUO.webp 900w" sizes="(min-width:940px) 50vw, 100vw" alt="${t('Bogusława Herda przy pracy w gabinecie w Bielsku-Białej','Bogusława Herda working at her studio in Bielsko-Biała','Bogusława Herda při práci ve studiu ve městě Bielsko-Biała')}"></picture>`;
  const name=home?'pmu-slask':contactPage?'przyjazd':'dojazd-pmu';
  const start=`<section class="bh-block bh-${mode}" id="${name}" aria-labelledby="${name}-title">`;
  const heading=s=>`<h2 id="${name}-title">${s}</h2>`;
  if(intro)return `${start}${photo}<div class="bh-intro"><span class="bh-label">${t('Z wizytą w Bielsku-Białej','Visiting Bielsko-Biała','Návštěva v Bílsku-Bělé')}</span>${heading(hub)}<p>${compact}</p>${reviewBlock}${faqRoutes(city)}${related}${directory}</div></section>`;
  if(contactPage){
   const studio=`<picture class="bh-visit-photo"><img loading="lazy" decoding="async" width="540" height="675" src="/_astro/gabinet21.C6aqxMgW_19Uctb.webp" alt="${t('Bogusława Herda w gabinecie przy ul. Barlickiego','Bogusława Herda at her Barlickiego Street studio','Bogusława Herda ve studiu v ulici Barlickiego')}"></picture>`;
   const rail='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M12 3v8M9 18l-3 4m9-4 3 4M8 14.5h2m4 0h2"/></svg>';
   const calendar='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18M8 15l3 3 5-5"/></svg>';
   return `${start}${studio}<div class="bh-intro"><span class="bh-label">${destination}</span>${heading(t('Przyjeżdżasz z innego miasta?','Coming from out of town?','Přijíždíte z jiného města?'))}
    <p>${t('Wybierz miasto, żeby sprawdzić odległość i czas przejazdu do gabinetu.','Choose your departure city to see the distance and driving time to the studio.','Vyberte město, ze kterého pojedete, a zjistěte vzdálenost a dobu jízdy do studia.')}</p>
    ${faqRoutes(city)}
    <details class="bh-fold"><summary>${rail}${t('Parking i dojazd pociągiem','Parking and train connections','Parkování a cesta vlakem')}</summary>${access}</details>
    <details class="bh-fold" id="plan-wizyty"><summary>${calendar}${t('Jak zaplanować wizytę?','Planning your appointment','Jak naplánovat návštěvu?')}</summary><div class="bh-plan"></div></details>
    ${related}${directory}</div></section>`
  }
  if(region)return `${start}<div class="bh-grid"><div><span class="bh-label">${destination}</span>${heading(t('Samochodem lub pociągiem','By car or train','Autem nebo vlakem'))}${access}<div class="bh-links"><a href="/kontakt/#przyjazd">${contact} →</a></div></div><div>${faqRoutes(city,true)}</div></div>${cards()}</section>`;
  const invite=t('Przed rezerwacją obejrzyj zdjęcia moich prac i porównaj je z efektem, jaki chcesz uzyskać. Gdy już wybierzesz zabieg, ustalimy termin pierwszej wizyty i korekty.','Before booking, compare my portfolio with the result you have in mind. Once you choose a treatment, we can plan your first visit and touch-up.','Před rezervací porovnejte mé práce s výsledkem, který si přejete. Až si vyberete zákrok, domluvíme se na termínu první návštěvy i korekce.');
  return `${start}<div class="bh-grid"><div>${heading(t('Przyjeżdżasz do Bielska-Białej?','Travelling to Bielsko-Biała?','Jedete do města Bielsko-Biała?'))}<p>${mode==='town'?confidence:invite}</p>${mode==='town'?'':reviews}</div><div>${faqRoutes(city)}<div class="bh-links"><a href="${regional}">${hub} →</a><a href="/kontakt/#przyjazd">${contact} →</a></div></div></div></section>`
 }
 const allCities='<details class="bh-all"><summary>'+t('Porównaj dojazd z miast województwa śląskiego','Compare drives from cities in the Silesian Voivodeship','Porovnat cesty z měst ve Slezském vojvodství')+'</summary><p>'+notes+'</p><table><thead><tr><th>'+label+'</th><th>'+t('Dojazd do Bielska-Białej','Drive to Bielsko-Biała','Cesta do města Bielsko-Biała')+'</th></tr></thead><tbody>'+routes.filter(r=>r.km).map(r=>'<tr><th scope="row">'+r.city+'</th><td>'+travel(r)+'</td></tr>').join('')+'</tbody></table></details>';
 return {hub,lead,proof,why,confidence,trust,go,contact,guide,access,beauty,panel,allCities,cards,t};
}
export function booking(lang){
 const {t}=wording(lang);
 return `<aside class="bh-book"><div><span class="bh-label">Bogusława Herda · Bielsko-Biała</span><h2>${t('Porozmawiajmy o Twojej wizycie','Let’s plan your visit','Naplánujeme spolu vaši návštěvu')}</h2><p>${t('Obejrzyj moje prace i wybierz termin w Booksy. Jeśli masz już pigment lub planujesz dłuższą podróż, zadzwoń przed rezerwacją.','Browse my work and choose a time on Booksy. If you have existing pigment or will be travelling a long way, call before booking.','Prohlédněte si mé práce a vyberte si termín na Booksy. Pokud už máte pigmentaci nebo vás čeká delší cesta, před rezervací mi zavolejte.')}</p><div class="bh-links"><a href="/galeria/">${t('Galeria prac','Portfolio','Galerie prací')} →</a><a href="https://www.instagram.com/permanentnybielsko">Instagram ↗</a><a href="https://www.facebook.com/PermanentnyBielsko">Facebook ↗</a></div></div><div class="bh-actions"><a class="bh-button" href="${booksy}">${t('Umów wizytę w Booksy','Book on Booksy','Rezervovat na Booksy')} ↗</a><a class="bh-button bh-tel" href="tel:+48730900125">${t('Zadzwoń','Call','Volat')} ${lang==='pl'?'':'+48 '}730 900 125</a><a href="/makijaz-permanentny-bielsko/#kwalifikacja-pmu">${t('Zapytaj przed wizytą','Ask before booking','Napište před rezervací')} →</a></div></aside>`;
}

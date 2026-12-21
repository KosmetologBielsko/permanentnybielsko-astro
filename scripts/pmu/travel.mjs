import fs from 'node:fs';
const read = f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url)));
export const towns=read('towns.json');
export const regional='/poradnik/makijaz-permanentny-slask/';
export const routes=read('roads.json').map(([city,m,s])=>({city,km:Math.round(m/1000),min:Math.ceil(s/300)*5}));
export const url=t=>'/poradnik/'+t.slug+'/';
export const booksy='https://booksy.com/pl-pl/104871_boguslawa-herda-permanentny-make-up_salon-kosmetyczny_12680_bielsko-biala';
export const locales=['pl','en','cs'];
export function wording(lang) {
 const t=(...a)=>a[locales.indexOf(lang)];
 const hub=t('Makijaż permanentny na Śląsku','Permanent makeup in Silesia','Permanentní make-up ve Slezsku');
 const lead=t('Klientki przyjeżdżają do mnie z całej Polski. Jeśli rozważasz dojazd do Bielska-Białej, zacznij od zdjęć wygojonych prac. Zobacz, jak brwi, usta i kreski wyglądają z bliska i na tle całej twarzy.','Clients travel to my studio from all over Poland. If you’re considering a trip to Bielsko-Biała, start with healed results. Look at brows, lips and eyeliner both close up and in the context of the whole face.','Přijíždějí za mnou klientky z celého Polska. Pokud zvažujete cestu do města Bielsko-Biała, prohlédněte si nejdřív zahojené výsledky. Podívejte se na obočí, rty a oční linky zblízka i v kontextu celého obličeje.');
 const proof=t('O jakości pracy gabinetu mówią same klientki. Przeczytaj, jak wspominają konsultację, przebieg wizyty i efekt.','Clients describe the quality of our work in their own words. Read about their consultations, appointments and results.','O kvalitě práce studia nejlépe vypovídají samy klientky. Přečtěte si, jak hodnotí konzultaci, návštěvu i výsledek.');
 const why=t('Kiedy warto dojechać?','When is the trip worth it?','Kdy se vyplatí přijet?');
 const confidence=t('Warto pojechać dalej, jeśli odpowiada Ci styl wygojonych prac i masz pewność, że rozumiesz plan zabiegu. Przed wyjazdem ustal, co obejmuje cena i kiedy zaplanować korektę.','It’s worth travelling further if you like the healed results and feel confident about the treatment plan. Before you set off, check what the price includes and when to return for a touch-up.','Pokud se vám líbí zahojené výsledky a máte jasno v postupu, vyplatí se i delší cesta. Předem si ověřte, co zahrnuje cena a kdy počítat s korekcí.');
 const trust='<a href="'+booksy+'">'+t('Prawie 1300 opinii na Booksy','Nearly 1,300 reviews on Booksy','Téměř 1 300 hodnocení na Booksy')+' ↗</a>';
 const go=t('Sprawdź dojazd','Plan your trip','Naplánovat cestu');
 const source=t('Dane tras','Route data','Údaje o trase');
 const contact=t('Kontakt z gabinetem','Contact the studio','Kontaktovat studio');
 const guide=t('Poradnik PMU','PMU guides','Průvodce PMU');
 const routesTitle=t('Ile zajmie Ci dojazd?','How long is the drive?','Jak dlouho pojedete?');
 const destination='Barlickiego 5/23, Bielsko-Biała';
 const label=t('Miasto wyjazdu','Departure city','Město odjezdu');
 const choose=t('Wybierz miasto','Choose a city','Vyberte město');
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
 const selected=routes.find(r=>r.city===city);
 return `<div class="bh-route"><h3>${routesTitle}</h3><label for="bh-origin">${label}</label>
 <select id="bh-origin" autocomplete="off">${routes.map(r=>`<option value="${r.city}" data-estimate="${travel(r)}"${r===selected?' selected':''}>${r.city}</option>`).join('')}</select>
 <output for="bh-origin" aria-live="polite">${travel(selected)}</output>
 <p>${destination}</p><a class="bh-button" data-map="${map}" href="${map}&amp;origin=${encodeURIComponent(city+', województwo śląskie, Polska')}">${mapLink} ↗</a>
 <small>${notes}</small><small>${source} · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · <a href="https://project-osrm.org/">OSRM</a> · <a href="https://www.geonames.org/">GeoNames</a> <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></div>`;
 }
 const beauty=`<aside class="bh-beauty"><div><span class="bh-label">Bogusława Herda</span><h2>${t('Poznaj też gabinet kosmetologii','Explore my skincare studio','Poznejte také mé kosmetické studio')}</h2><p>${t('Jeśli interesuje Cię również pielęgnacja twarzy i ciała, na drugiej stronie znajdziesz opisy zabiegów, zdjęcia efektów i poradniki.','For face and body care, my other website features treatment descriptions, results and practical guides.','Pokud vás zajímá také péče o obličej a tělo, na druhém webu najdete popisy ošetření, fotografie výsledků a praktické rady.')}</p></div><a href="https://kosmetologiabielsko.com/" hreflang="pl">kosmetologiabielsko.com ↗</a></aside>`;
 function panel(mode,city){
 const full=['home','hub','region','contact'].includes(mode);
 const intro=mode==='home'||mode==='hub',region=mode==='region';
 return `<section class="bh-block bh-${mode}" id="${mode==='home'?'pmu-slask':mode==='contact'?'przyjazd':'dojazd-pmu'}"><div class="bh-grid"><div><span class="bh-label">Bielsko-Biała · PMU</span><h2>${intro?hub:region?t('Samochodem lub pociągiem','By car or train','Autem nebo vlakem'):why}</h2><p>${intro?lead:region?t('Gabinet mieści się przy ul. Barlickiego 5/23 w centrum Bielska-Białej. Sprawdź dojazd w jedną stronę i dolicz czas na powrót.','The studio is at Barlickiego 5/23 in central Bielsko-Biała. Check your one-way journey and allow time for the return.','Studio najdete na adrese Barlickiego 5/23 v centru města Bielsko-Biała. Ověřte si délku cesty jedním směrem a počítejte i s návratem.'):confidence}</p>${intro?'<p>'+proof+'</p>':''}<div class="bh-links">${trust}<a href="${region?'/kontakt/#przyjazd':regional}">${region?contact:intro?t('Jak wybrać gabinet?','How to choose a studio','Jak si vybrat studio')+' →':hub+' →'}</a></div>${mode==='contact'||region?access:''}${full?cards():'<div class="bh-links"><a href="/kontakt/#przyjazd">'+contact+' →</a></div>'}</div>${planner(city)}</div></section>`
 }
 const allCities='<details class="bh-all"><summary>'+t('Porównaj dojazd z miast województwa śląskiego','Compare drives from cities in the Silesian Voivodeship','Porovnat cesty z měst ve Slezském vojvodství')+'</summary><p>'+notes+'</p><table><thead><tr><th>'+label+'</th><th>'+t('Dojazd do Bielska-Białej','Drive to Bielsko-Biała','Cesta do města Bielsko-Biała')+'</th></tr></thead><tbody>'+routes.filter(r=>r.km).map(r=>'<tr><th scope="row">'+r.city+'</th><td>'+travel(r)+'</td></tr>').join('')+'</tbody></table></details>';
 return {hub,lead,proof,why,confidence,trust,go,contact,guide,access,beauty,panel,allCities,cards,t};
}
export function booking(lang){
 const {t}=wording(lang);
 return `<aside class="bh-book"><div><span class="bh-label">Bogusława Herda · Bielsko-Biała</span><h2>${t('Porozmawiajmy o Twojej wizycie','Let’s plan your visit','Naplánujeme spolu vaši návštěvu')}</h2><p>${t('Obejrzyj moje prace i wybierz termin w Booksy. Jeśli masz już pigment lub planujesz dłuższą podróż, zadzwoń przed rezerwacją.','Browse my work and choose a time on Booksy. If you have existing pigment or will be travelling a long way, call before booking.','Prohlédněte si mé práce a vyberte si termín na Booksy. Pokud už máte pigmentaci nebo vás čeká delší cesta, před rezervací mi zavolejte.')}</p><div class="bh-links"><a href="/galeria/">${t('Galeria prac','Portfolio','Galerie prací')} →</a><a href="https://www.instagram.com/permanentnybielsko">Instagram ↗</a><a href="https://www.facebook.com/PermanentnyBielsko">Facebook ↗</a></div></div><div class="bh-actions"><a class="bh-button" href="${booksy}">${t('Umów wizytę w Booksy','Book on Booksy','Rezervovat na Booksy')} ↗</a><a class="bh-button bh-tel" href="tel:+48730900125">${t('Zadzwoń','Call','Volat')} ${lang==='pl'?'':'+48 '}730 900 125</a><a href="/makijaz-permanentny-bielsko/#kwalifikacja-pmu">${t('Zapytaj przed wizytą','Ask before booking','Napište před rezervací')} →</a></div></aside>`;
}

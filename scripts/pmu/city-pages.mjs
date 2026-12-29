// Reuse the finished PL home, including Astro's responsive images, shared shell,
// mobile offer, reviews, brand film, consent and booking integrations.
import { parse, serialize } from 'parse5';
import { towns, routes, regional, url as guideUrl } from './travel.mjs';
import { esc } from './article.mjs';
import { createHash } from 'node:crypto';

const cities = [
  {
    city: 'Czechowice-Dziedzice', slug: 'czechowice-dziedzice', from: 'Czechowic-Dziedzic',
    focus: 'silky', heading: 'Włoski czy miękki cień?',
    intro: 'Jeśli rano dorysowujesz pojedyncze włoski, zacznij od zdjęć Silky. Jeśli najczęściej sięgasz po puder, porównaj je z cieniowaniem. Podczas wizyty w Bielsku-Białej obejrzymy rysunek obu brwi w lustrze, zanim zdecydujesz o ich kształcie.',
    detail: 'Porównaj brwi Silky i cieniowanie',
    train: 'Porównaj połączenia ze stacji Czechowice-Dziedzice, Czechowice-Dziedzice Przystanek i Czechowice-Dziedzice Południowe. Sprawdź, gdzie zatrzymuje się wybrany pociąg i ile czasu zajmie dotarcie na peron.',
    question: 'Co przygotować, jeśli brwi były już pigmentowane?',
    answer: 'Jeszcze przed wyjazdem prześlij zdjęcie obu brwi w świetle dziennym, bez makijażu i filtra. Napisz, kiedy wykonano ostatni zabieg. Ustalimy, czy zacząć od konsultacji, czy można od razu zarezerwować dłuższy termin.',
    second: 'Po wygojeniu przyjrzyj się początkom obu brwi i końcówkom łuków. Na korekcie porównamy symetrię oraz nasycenie koloru.',
    desc: 'Planujesz dojazd z Czechowic-Dziedzic do Bielska-Białej? Porównaj brwi Silky i cień, sprawdź ceny pigmentacji ust i kresek oraz czas obu przejazdów.'
  },
  {
    city: 'Tychy', slug: 'tychy', from: 'Tychów',
    focus: 'usta', heading: 'Jakiego koloru szukasz?',
    intro: 'Zabierz pomadkę, którą nosisz najczęściej, albo zdjęcie ust w dziennym świetle. W gabinecie w Bielsku-Białej porównamy kolor i nasycenie. Na rysunku sprawdzisz też, jak poprowadzić kontur przy łuku Kupidyna.',
    detail: 'Porównaj trzy odcienie ust',
    train: 'Sprawdź połączenia do stacji Bielsko-Biała Główna z dwóch stacji w Twoim mieście — Tychy i Tychy Żwaków. Jeśli wracasz pociągiem, uwzględnij czas na rozmowę po pigmentacji i spokojne dojście na dworzec.',
    question: 'Czy przed podróżą z Tychów muszę już znać odcień?',
    answer: 'Nie. Wybierz dwie prace z galerii. W jednej może podobać Ci się kolor, a w drugiej miękki kontur. To wystarczy, żebyśmy mogły porozmawiać o efekcie na Twoich ustach.',
    second: 'Gdy usta się wygoją, obejrzyj kolor przy oknie, bez pomadki. Na drugiej wizycie omówimy, czy chcesz dopracować odcień lub linię ust.',
    desc: 'Makijaż permanentny dla klientek z Tychów. Zobacz zdjęcia ust, brwi i kresek, porównaj ceny i zaplanuj dojazd na pigmentację oraz korektę w Bielsku-Białej.'
  },
  {
    city: 'Katowice', slug: 'katowice', from: 'Katowic',
    focus: 'kreski', heading: 'Jak wygląda kreska przy otwartym oku?',
    intro: 'Zacznij od zdjęcia całej twarzy. Dopiero potem przybliż linię rzęs. Jeśli na co dzień używasz tylko tuszu, porównaj subtelne zagęszczenie z kreską dekoracyjną. W gabinecie w Bielsku-Białej sprawdzimy rysunek, gdy patrzysz na wprost.',
    detail: 'Zobacz, jak porównywać kreski',
    train: 'Sprawdź połączenia z dworca w centrum Katowic albo ze stacji Katowice Ligota, Katowice Piotrowice lub Katowice Podlesie. Upewnij się, że wybrany pociąg do stacji Bielsko-Biała Główna zatrzymuje się na Twojej stacji.',
    question: 'Czy przed wyjazdem z Katowic mogę pokazać swój eyeliner?',
    answer: 'Tak. Zrób zdjęcie z otwartymi oczami i drugie z przymkniętymi powiekami. Pokaż, gdzie zwykle kończysz linię. Jeśli masz już kreskę permanentną, poinformuj mnie o tym przed rezerwacją.',
    second: 'Na kolejnej wizycie ocenimy wygojoną linię przy nasadzie rzęs i jej zakończenie. Przy planowaniu powrotu do Katowic zostaw czas na rozmowę po zabiegu.',
    desc: 'Z Katowic na makijaż permanentny do Bielska-Białej. Porównaj kreski, brwi i usta. Sprawdź ceny, czas zabiegu oraz dojazd samochodem i pociągiem.'
  }
];
const treatments = [
  ['silky','Brwi Silky','Brwi metodą włoskową','metody','Zobacz brwi Silky'],
  ['cien','Brwi cieniem','Brwi metodą cienia','home-brwi-cien','Zobacz brwi cieniowane'],
  ['usta','Usta','Makijaż permanentny ust','home-usta','Zobacz pigmentację ust'],
  ['kreski','Kreski','Kreska zagęszczająca','home-kreski','Porównaj rodzaje kresek']
];
const hrefFor = c => '/makijaz-permanentny-'+c.slug+'/';
const fees = '/cennik-makijaz-permanentny/';
const duration = n => [n >= 60 ? Math.floor(n/60)+' godz.' : '', n%60 ? (n%60)+' min' : ''].filter(Boolean).join(' ');
const tripLink = city => 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=Barlickiego+5%2F23%2C+Bielsko-Bia%C5%82a%2C+Polska&destination_place_id=ChIJ-RfkM9-hFkcRoDQeFLxwpFc&origin='+encodeURIComponent(city+', województwo śląskie, Polska');

export function cityPages({base,load,save,resource,get,set,has,cls,children,tree,first,tag,byClass,flat,inner,append,before,after,replace}) {
  const page = path => parse(load(path+'index.html'));
  const byId = (node,id) => first(node,n=>get(n,'id')===id);
  const links = node => [...tree(node)].filter(n=>n.tagName==='a');
  const required = (v,m) => {if(!v)throw new Error('Regional PMU: '+m);return v};
  const source = load('/index.html');
  const pricing = page(fees);
  const test = process.env.VERCEL_ENV !== 'production';
  const pageList = [];
  const asset = ext => {
    const data = resource('city-pages.'+ext);
    const uri = '/pmu/city-pages.'+createHash('sha256').update(data).digest('hex').slice(0,10)+'.'+ext;
    save(uri,data);
    return uri;
  };
  const css = asset('css'), script = asset('js');
  const details = (summary,body) => '<details><summary>'+esc(summary)+'</summary><p>'+esc(body)+'</p></details>';
  const catalogue = treatments.map(([key,label,name,id,cta])=>{
    const row = required(first(pricing,n=>get(n,'data-vp-service')===key),'missing service '+key);
    const time = parseInt(flat(byClass(row,'pmu-price-time')),10);
    const cost = flat(tag(row,'dd')).trim();
    required(time>0 && cost.includes('zł'),'invalid time or price for '+key);
    return {key,label,name,id,cta,time,cost};
  });
  const all = cities.map(c=>({
    ...c, ...required(routes.find(r=>r.city===c.city),'route '+c.city),
    guide:guideUrl(required(towns.find(t=>t.city===c.city),'guide '+c.city)),
    path:hrefFor(c)
  }));
  for (const c of all) {
    const {city,from,km,min,guide,path}=c;
    const canonical=base+path;
    const title='Makijaż permanentny dla klientek z '+from+' | Bogusława Herda';
    const doc=parse(source), main=tag(doc,'main'), head=tag(doc,'head');
    const pricingURL=(key='')=>fees+'?city='+encodeURIComponent(city)+(key?'&service='+key:'')+'#plan-wizyty';
    // The local page has one real address in Bielsko-Biała. Do not invent branches.
    inner(tag(head,'title'),esc(title));
    for (const n of [...tree(head)]) {
      if(n.tagName==='link' && get(n,'rel')==='canonical')set(n,'href',canonical);
      if(n.tagName==='link' && has(n,'hreflang'))replace(n,'');
      if(n.tagName!=='meta')continue;
      const key=get(n,'name')||get(n,'property');
      if(key==='og:url')set(n,'content',canonical);
      if(['og:title','twitter:title'].includes(key))set(n,'content',title);
      if(['description','og:description','twitter:description'].includes(key))set(n,'content',c.desc);
      if(test&&['robots','googlebot'].includes(key))set(n,'content','noindex, nofollow, noarchive');
    }
    const schema=first(head,n=>get(n,'type')==='application/ld+json');
    const entities=JSON.parse(flat(schema)).filter(e=>['WebSite','Person'].includes(e['@type'])||Array.isArray(e['@type']));
    const ctx={'@context':'https://schema.org'};
    entities.push({...ctx,'@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:title,description:c.desc,inLanguage:'pl-PL',isPartOf:{'@id':base+'/#website'},about:{'@id':base+'/#localbusiness'}},
      {...ctx,'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[['Strona główna',base+'/'],['Makijaż permanentny na Śląsku',base+regional],[city,canonical]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
    schema.childNodes[0].value=JSON.stringify(entities).replaceAll('<','\\u003c');
    // PL pilot only. Language controls lead to the relevant translated guide.
    for(const a of links(doc).filter(a=>has(a,'hreflang'))){
      const lang=get(a,'hreflang');
      set(a,'href',lang==='pl'?path:'/'+lang+guide);
      if(lang!=='pl')append(a,lang==='en'?' · Guide':' · Průvodce');
    }
    append(head,'<link rel="stylesheet" href="'+css+'"><script defer src="'+script+'"></script>');
    set(main,'data-city-page',city);
    const hero=required(byClass(main,'bh-cover'),'homepage cover');
    const lead='Dojazd z '+from+' · ok. '+min+' min';
    set(tag(hero,'h1'),'aria-label','Makijaż permanentny dla klientek z '+from+' w Bielsku-Białej');
    inner(byClass(hero,'bh-desc'),esc(lead));
    const action=byClass(hero,'bh-effects');
    set(action,'href','#plan-pmu'); inner(action,'Ceny i dojazd');
    set(byClass(hero,'bh-fees'),'href',pricingURL(c.focus));
    for(const n of tree(hero))if(has(n,'data-slide')){
      const data=JSON.parse(get(n,'data-slide'));
      if(!data.area)data.lead=lead;
      data.photos='#plan-pmu';
      data.price=pricingURL(data.area==='brwi'?'silky':data.area||c.focus);
      set(n,'data-slide',JSON.stringify(data));
    }
    const offer=byId(main,'makijaz-permanentny');
    const modes=catalogue.map(item=>{
      const original=required(byId(offer,item.id),'home treatment '+item.id);
      const img=tag(original,'img');
      set(img,'sizes','(max-width: 760px) 92vw, (max-width: 1240px) 46vw, 560px');
      return {...item,image:serialize(img.parentNode),href:get(tag(original,'a'),'href')};
    });
    const panels=modes.map(({key,label,name,cost,time,cta,href,image})=>`
      <div class="city-panel" id="city-${key}" data-option="${key}" ${key===c.focus?'':'hidden'}>
        <a class="city-picture" href="${esc(href)}" aria-label="${esc(cta)}">${image}</a>
        <div class="city-values">
          <h3>${esc(name)}</h3>
          <dl><div><dt>Zabieg z korektą</dt><dd>${esc(cost)}</dd></div>
          <div><dt>W gabinecie</dt><dd>${duration(time)}</dd></div>
          <div><dt>Droga w obie strony</dt><dd>ok. ${duration(2*min)}</dd></div>
          <div><dt>Łącznie</dt><dd>ok. ${duration(time+2*min)}</dd></div></dl>
          <p>To czas pierwszej wizyty z przejazdem samochodem. Dolicz czas na korki i parking.</p>
          <a href="${esc(href)}">${esc(cta)}</a>
        </div>
      </div>`).join('');
    const controls=modes.map(({key,label})=>`<button type="button" aria-controls="city-${key}" aria-pressed="${key===c.focus}" data-pick="${key}">${label}</button>`).join('');
    inner(offer,`<div class="city-wrap" id="plan-pmu">
      <p class="pmu-home-kicker">${esc(city)} · Bielsko-Biała</p>
      <h2 id="home-zabiegi">Ile czasu zajmie wizyta?</h2>
      <p class="city-intro">Wybierz zabieg, żeby sprawdzić cenę i czas podróży z ${esc(from)}.</p>
      <div class="city-switch" role="group" aria-label="Wybierz zabieg" hidden>${controls}</div>
      <div aria-live="polite" aria-atomic="true">${panels}</div>
      <div class="city-actions"><a class="pmu-home-primary" href="${esc(tripLink(city))}" target="_blank" rel="noopener">Wyznacz trasę</a>
      <a class="pmu-home-secondary" data-city-cost href="${esc(pricingURL(c.focus))}">Pełny cennik</a></div>
      <div class="city-visit">
        <div><p class="pmu-home-kicker">Barlickiego 5/23 · Bielsko-Biała</p>
        <h2>Z ${esc(from)} do gabinetu</h2>
        <p>Samochodem to około ${km} km i ${min} min w jedną stronę. Na ulicy Barlickiego obowiązuje strefa płatnego parkowania.</p>
        <a href="/kontakt/">Zobacz wejście do gabinetu</a></div>
        <div class="city-qa">
        ${details('Jak zaplanować podróż pociągiem?',c.train+' Przed wyjazdem sprawdź aktualny rozkład Kolei Śląskich.')}
        ${details(c.question,c.answer)}
        ${details('Kiedy zaplanować drugi przyjazd?',c.second+' Korekta wybranego zabiegu głównego jest w cenie po wygojeniu, do trzech miesięcy od pigmentacji. Czas drugiej wizyty ustalimy indywidualnie.')}
        </div>
      </div>
      <div class="city-story"><p class="pmu-home-kicker">Przed pierwszym spotkaniem</p>
        <h2>${esc(c.heading)}</h2><p>${esc(c.intro)}</p>
        <a href="${guide}">${esc(c.detail)}</a>
      </div>
      <p class="city-existing">Masz już makijaż permanentny z innego gabinetu? <a href="/makijaz-permanentny-bielsko/#kwalifikacja-pmu">Zapytaj o ocenę przed rezerwacją</a></p>
    </div>`);
    // Keep the original reviews, video, expert, gallery, booking and navigation.
    for(const key of ['pmu-home-nav','pmu-home-cosmetology','pmu-home-film','pmu-home-world','pmu-home-education','pmu-home-mission','pmu-home-explore','pmu-mobile-mission','pmu-mobile-guide','bh-home']){
      const block=byClass(main,key); if(block)replace(block,'');
    }
    for (const a of links(main))if(get(a,'href')===fees)set(a,'href',pricingURL());
    const booking=byClass(main,'pmu-home-booking');
    if(booking)before(booking,`<div class="city-return"><a href="${regional}">Dojazd z innych miast Śląska</a><a href="/">Strona główna gabinetu</a></div>`);
    const markup=serialize(doc);
    required([...tree(main)].filter(n=>n.tagName==='h1').length===1 && markup.includes(canonical) && markup.includes(guide),'invalid '+path);
    required(!test || markup.includes('noindex'),'preview must be noindex');
    save(path+'index.html',markup);
    pageList.push({href:path,title,kind:'Strona',keywords:city+' brwi usta kreski dojazd cena wizyta'});
  }
  // Existing menus stay unchanged. Preserve direct access to the existing articles.
  for(const path of ['/',regional,...all.map(c=>c.guide)]) {
    const doc=page(path), main=tag(doc,'main');
    const guide=all.find(c=>c.guide===path);
    if(guide){
      const link=`<aside class="city-guide-cta"><a href="${guide.path}">Wszystkie zabiegi i dojazd z ${esc(guide.from)}</a></aside>`;
      const close=byClass(main,'bh-book');
      if(close)before(close,link); else append(main,link);
      append(tag(doc,'head'),'<link rel="stylesheet" href="'+css+'">');
    }else{
      for(const a of links(main)){
        const c=all.find(o=>get(a,'href')===o.guide);
        if(c && cls(a.parentNode,'bh-cards')){
          set(a,'href',c.path);
          inner(a,'<span>'+esc(c.city)+'</span><strong>Zabiegi, ceny i dojazd</strong>');
        }
      }
    }
    save(path+'index.html',serialize(doc));
  }
  save('/szukaj.json',JSON.stringify([...JSON.parse(load('/szukaj.json')),...pageList]));
  if(test){
    const shortcuts=all.map(c=>`<a href="${c.path}">${c.city}</a>`).join('');
    const screens=all.map(c=>`<article><a href="${c.path}">${c.city}</a><iframe title="${c.city}" loading="lazy" src="${c.path}"></iframe></article>`).join('');
    save('/podglad-pmu/index.html',`<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Trzy miasta · Podgląd PMU</title><style>*{box-sizing:border-box}body{margin:0;background:#f3f5f4;color:#10241f;font:16px/1.4 system-ui}main{display:flex;justify-content:center;gap:2vw;padding:0 2vw}article{width:min(30vw,410px)}a{display:block;color:#126b65;font-size:18px;font-weight:650;padding:16px 0;text-align:center;text-underline-offset:5px}iframe{display:block;background:white;width:100%;height:min(89svh,880px);border:0;border-radius:20px;box-shadow:0 6px 20px #0001}nav{display:none}@media(max-width:890px){main{display:none}nav{display:block;max-width:520px;margin:9svh auto;padding:0 6vw}nav p{color:#45645b;font-size:16px;margin:0 0 32px}h1{font-size:clamp(28px,7vw,37px);line-height:1.13;letter-spacing:-.04em;margin:0 0 12px}a{display:flex;justify-content:space-between;align-items:center;padding:22px 0;border-top:1px solid #cddbd6;text-decoration:none;text-align:left}a:after{content:"→"}a:last-child{border-bottom:1px solid #cddbd6}}</style><nav aria-label="Wybór podstrony"><h1>Makijaż permanentny</h1><p>Wybierz miasto, żeby otworzyć podstronę na pełnym ekranie.</p>${shortcuts}</nav><main>${screens}</main></html>`);
  }
  console.log('PMU regional pages verified:',pageList.map(p=>p.href).join(', '));
  return pageList.map(p=>p.href);
}

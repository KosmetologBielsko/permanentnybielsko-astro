// Astro owns the search index, translations, filters, pagination and URL state.
// Build the guide from that same set of entries, using the current image URLs.
export default function find({main,t,url,esc,get,set,has,tree,children,tag,byClass,flat,inner,append,replace}) {
  const header = byClass(main,'hub-intro');
  const library = byClass(main,'hub-library');
  const topics = byClass(main,'hub-topics-section');
  if (!header || !library || !topics) return;
  const portrait = byClass(header,'hub-hero-photo') || byClass(header,'gf-portrait');
  const search = byClass(header,'hub-search');
  const entries = [...tree(library)].filter(n=>has(n,'data-hub-entry'));
  const filters = [...tree(library)].filter(n=>has(n,'data-hub-filter'));
  if (!portrait || !search || !entries.length || !filters.length) return;
  const articles = new Map(entries.map(row=>[get(row,'data-hub-entry'),row]));
  const labels = new Map(filters.map(f=>[get(f,'data-hub-filter'),get(f,'data-label')]));
  const icon = path => '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const down = icon('M12 3v17m-7-7 7 7 7-7');
  const arrow = icon('M3 12h17m-7-7 7 7-7 7');
  const choose = t('Wybierz temat','Choose a topic','Vyberte téma');
  const list = t('Artykuły','Articles','Články');
  const time = row => {
    const meta=byClass(row,'hub-entry-meta');
    const duration=meta && children(meta).find(n=>n.tagName==='span');
    return duration?flat(duration).trim():'';
  };

  set(portrait,'class','gf-portrait');
  const source = tag(portrait,'source');
  if (source) set(source,'sizes','(max-width: 650px) 100vw, 61vw');
  set(search,'id','gf-search');
  const field = byClass(search,'hub-search-field');
  const input = tag(search,'input');
  set(input,'placeholder',t('Wpisz temat lub słowo','Enter a topic or word','Zadejte téma či slovo'));
  set(input,'aria-controls','hub-entries');
  set(byClass(search,'hub-submit'),'data-gf-label',t('Szukaj','Search','Hledat'));
  if (!tag(field,'svg')) append(field,icon('M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 6 6'));
  const crumbs = byClass(header,'hub-breadcrumbs');
  const nav = byClass(header,'guide-section-nav');
  inner(header,`<div class="gf-hero">
    <div class="gf-wrap gf-intro">
      <p class="gf-kicker">Bogusława Herda &nbsp; / &nbsp; ${entries.length} ${t('artykułów','articles','článků')}</p>
      <h1 id="hub-finder-title"><span>${t('Poradnik','Your guide','Průvodce')}</span> ${t('makijażu permanentnego','to permanent makeup','permanentním make-upem')}</h1>
    </div>
    <a class="gf-author" href="${url('/o-mnie/')}">${t('Poznaj autorkę','Meet the author','O autorce')} ${arrow}</a>
  </div>
  <div class="gf-wrap gf-shortcuts">
    <a href="#tematy">${choose} ${down}</a>
    <a href="#biblioteka-pmu">${list} ${down}</a>
    <a href="${url('/cennik-makijaz-permanentny/')}">${t('Cennik','Prices','Ceník')} ${arrow}</a>
  </div>`);
  append(byClass(header,'gf-hero'),portrait);
  append(byClass(header,'gf-intro'),search);
  if (crumbs) append(header,crumbs);
  if (nav) append(header,nav);

  const items = [
    ['przed','makijaz-permanentny-bielsko-biala','kiedy-usuwac-stary-makijaz-permanentny',t('Na start','Start here','Začínáme'),
      t('Co warto wiedzieć przed pierwszą wizytą? Zobacz, jak porównać wygojone efekty, na czym polega rysunek wstępny i o co zapytać podczas konsultacji.',
        'What should you know before your first appointment? Compare healed results, see how the initial sketch works and find out what to ask at your consultation.',
        'Co vědět před první návštěvou? Podívejte se, jak porovnat zahojené výsledky, co obnáší předkreslení a na co se zeptat při konzultaci.')],
    ['brwi','metody-brwi-permanentnych-ombre-pudrowe-wloskowe',null,labels.get('brwi'),
      t('Czym różni się miękkie cieniowanie od rysunku pojedynczych włosków? Porównaj metody i sprawdź, jak dopasować efekt do skóry i naturalnych brwi.',
        'How does soft shading differ from individual hair strokes? Compare the techniques and see how to choose a look that suits your skin and natural brows.',
        'Čím se liší jemné stínování od kresby jednotlivých chloupků? Porovnejte techniky a zjistěte, jak vybrat efekt podle pleti a přirozeného obočí.')],
    ['usta','makijaz-permanentny-ust-jak-wybrac-kolor',null,labels.get('usta'),
      t('Zobacz, jak naturalny odcień ust wpływa na wybór pigmentu i dlaczego warto porównywać zdjęcia już po wygojeniu.',
        'Learn how your natural lip colour affects the choice of pigment and why it helps to compare photos taken after healing.',
        'Zjistěte, jak přirozená barva rtů ovlivňuje výběr pigmentu a proč je dobré porovnávat fotografie po zahojení.')],
    ['kreski','kreska-permanentna-jak-wybrac-rodzaj','makijaz-permanentny-oczu-bielsko-biala',labels.get('kreski'),
      t('Od delikatnego zagęszczenia linii rzęs po wyraźną kreskę. Sprawdź, jakie znaczenie przy wyborze ma budowa powieki.',
        'From subtle lash enhancement to a defined line, see how the shape of your eyelids can guide your choice.',
        'Od jemného zvýraznění linie řas až po výrazné oční linky. Zjistěte, jak výběr ovlivňuje tvar víčka.')],
    ['gojenie','brwi-permanentne-dzien-po-dniu',null,labels.get('gojenie'),
      t('Jak zmienia się kolor brwi po pigmentacji? Poznaj kolejne etapy gojenia, od pierwszej doby do oceny wygojonego efektu.',
        'How does brow colour change after pigmentation? Follow the healing process from day one to the final result.',
        'Jak se po pigmentaci mění barva obočí? Projděte si fáze hojení od prvního dne až po zhodnocení výsledku.')],
    ['ceny','makijaz-permanentny-bielsko-biala-cena','ile-trwa-zabieg-makijazu-permanentnego',labels.get('ceny'),
      t('Co obejmuje cena zabiegu i od czego zależy ostateczna kwota? Porównaj koszty pigmentacji brwi, ust i kresek.',
        'What does the price cover and what affects the final amount? Compare the cost of permanent brows, lips and eyeliner.',
        'Co zahrnuje cena ošetření a co ovlivňuje konečnou částku? Porovnejte ceny pigmentace obočí, rtů a očních linek.')],
    ['korekta','kiedy-usuwac-stary-makijaz-permanentny','laserowe-usuwanie-brwi-permanentnych',t('Stare PMU','Old PMU','Starší PMU'),
      t('Kiedy wystarczy korekta, a kiedy potrzebne jest rozjaśnienie pigmentu? Dowiedz się, co warto omówić z linergistką przed kolejnym zabiegiem.',
        'When is a correction enough and when might the pigment need lightening? See what to discuss with your artist before another treatment.',
        'Kdy stačí korekce a kdy je třeba pigment zesvětlit? Zjistěte, co před dalším zákrokem probrat se specialistkou.')]
  ];
  const choices = items.map(([group,slug,photo,label,description])=>{
    const row = articles.get(slug) || entries.find(x=>get(x,'data-groups')?.split(' ').includes(group));
    if (!row) return null;
    const image = tag(articles.get(photo) || row,'img');
    const srcset = get(image,'srcset');
    const src = get(image,'src');
    return {href:esc(get(tag(row,'a'),'href')),title:esc(flat(tag(row,'h3'))),duration:esc(time(row)),
      label:esc(label || labels.get(group)),description:esc(articles.has(slug)?description:flat(tag(row,'p'))),
      thumb:src?`<img alt="" loading="lazy" decoding="async" src="${esc(src)}"${srcset?` srcset="${esc(srcset)}" sizes="(max-width: 650px) 34vw, 172px"`:''}>`:''};
  }).filter(Boolean);
  if (choices.length) {
    const current=choices[0];
    const buttons=choices.map((item,i)=>`<a class="gf-topic" data-p="${i}" href="${item.href}"
      data-gf-title="${item.title}" data-gf-time="${item.duration}" data-gf-text="${item.description}">${item.thumb}<span>${item.label}</span></a>`).join('');
    replace(topics,`<section class="gf-explore" id="tematy" aria-labelledby="hub-topics-title">
      <div class="gf-wrap gf-inner">
        <h2 id="hub-topics-title">${choose}</h2>
        <div class="gf-orbit" role="group" aria-labelledby="hub-topics-title">${buttons}</div>
        <div class="gf-choice" id="gf-current" aria-live="polite" aria-atomic="true">
          <div class="gf-meta"><span>${current.label}</span><span>${current.duration}</span></div>
          <h3>${current.title}</h3>
          <p>${current.description}</p>
          <a href="${current.href}">${t('Czytaj artykuł','Read article','Přečíst článek')} ${arrow}</a>
        </div>
      </div>
    </section>`);
  }

  const options = filters.map(button=>{
    const key=get(button,'data-hub-filter');
    const count=tag(button,'span');
    const label=key==='all'?t('Wszystkie tematy','All topics','Všechna témata'):labels.get(key);
    return `<option value="${esc(key)}">${esc(label)}${key!=='all' && count?' ('+esc(flat(count))+')':''}</option>`;
  }).join('');
  const heading=byClass(library,'hub-section-heading');
  const back=byClass(heading,'hub-back-search');
  inner(heading,`<h2 id="hub-library-title" data-gf-label="${list}">${list}</h2>
    <div class="gf-select" hidden><select id="gf-filter" aria-controls="hub-entries" aria-label="${t('Filtruj artykuły według tematu','Filter articles by topic','Filtrovat články podle tématu')}">${options}</select>${icon('m5 9 7 7 7-7')}</div>`);
  if(back) append(byClass(library,'hub-results-line'),back);
  const topicLabels=new Map(items.map(([group,,,name])=>[group,name]));
  for(const row of entries){
    const category=byClass(row,'hub-entry-category');
    if(category) {
      // Local guides otherwise repeat the city or the full title above the link.
      const groups=(get(row,'data-groups') || '').split(' ');
      const group=groups[0]==='lokalne'?groups[1]:null;
      const name=topicLabels.get(group) || flat(category).trim();
      inner(category,esc(name)+' &nbsp;·&nbsp; '+esc(time(row)));
    }
    append(tag(row,'a'),arrow);
  }
}

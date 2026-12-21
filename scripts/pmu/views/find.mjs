// Use the original search form and guide list. Its existing module continues to
// handle matching, sorting, deep links, additional filters and pagination.
export default function find({main,t,url,esc,get,set,has,tree,first,tag,byClass,inner,append}) {
  const header = byClass(main,'hub-intro');
  const portrait = byClass(header,'hub-hero-photo');
  const search = byClass(header,'hub-search');
  const entries = [...tree(main)].filter(n=>has(n,'data-hub-entry'));
  if (!header || !portrait || !search || !entries.length) return;

  const prompt = t('O co chcesz zapytać?', 'What would you like to know?', 'Na co se chcete zeptat?');
  const subject = t('Poradnik PMU', 'Permanent makeup guides', 'Průvodce permanentním make-upem');
  const intro = t('artykułów','articles','článků');
  const count = t('Wyniki','Results','Výsledky');
  const more = t('Zobacz listę i wszystkie filtry', 'See the list and all filters', 'Zobrazit seznam a všechny filtry');
  const noHits = t('Brak wyników. Spróbuj krótszego hasła.', 'No results. Try a shorter search.', 'Žádné výsledky. Zkuste kratší výraz.');
  const reset = t('Wyczyść filtry','Clear filters','Zrušit filtry');
  const filters = ['all','brwi','usta','kreski','gojenie','ceny'].map(key=>{
    const button=first(main,n=>get(n,'data-hub-filter')===key);
    if (!button) return '';
    return `<button type="button" aria-controls="gf-hits hub-entries" data-gf-topic="${key}" aria-pressed="${key==='all'}">${esc(get(button,'data-label'))}</button>`;
  }).join('');

  set(portrait,'class','gf-portrait');
  const source=tag(portrait,'source');
  if (source) set(source,'sizes','(max-width: 899px) 100vw, 50vw');
  set(search,'id','gf-search');
  const input=tag(search,'input');
  set(input,'placeholder',t('Wpisz np. gojenie ust','Try lip healing','Zkuste třeba hojení rtů'));
  set(input,'aria-controls','gf-hits hub-entries');
  append(byClass(search,'hub-search-field'),'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>');

  const crumbs=byClass(header,'hub-breadcrumbs');
  const nav=byClass(header,'guide-section-nav');
  inner(header,`<div class="gf">
    <div class="gf-art"><a href="${url('/o-mnie/')}">Bogusława Herda</a></div>
    <div class="gf-panel">
      <h1 id="hub-finder-title"><span class="gf-kicker">${subject} &nbsp; / &nbsp; ${entries.length} ${intro}</span> ${prompt}</h1>
      <div class="gf-form"></div>
      <div class="gf-topics" role="group" aria-label="${t('Tematy poradników','Guide topics','Témata článků')}" hidden>${filters}</div>
      <div class="gf-kicker gf-total" hidden>${count} · <span></span></div>
      <div id="gf-hits" hidden></div>
      <div class="gf-empty" hidden>${noHits} <button type="button">${reset}</button></div>
      <button type="submit" class="gf-more" form="gf-search" hidden>${more} ↓</button>
      <a class="gf-fallback" href="#biblioteka-pmu">${more} ↓</a>
    </div>
  </div>`);
  append(byClass(header,'gf-art'),portrait);
  append(byClass(header,'gf-form'),search);
  if (crumbs) append(header,crumbs);
  if (nav) append(header,nav);
}

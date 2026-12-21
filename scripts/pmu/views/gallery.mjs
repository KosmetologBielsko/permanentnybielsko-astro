// The existing, complete gallery below this introduction remains the source
// of truth for the photographs, localized captions and accessible fallback.
export default function gallery({main,t,url,esc,byClass,replace}){
  const intro=byClass(main,'pmu-gallery-intro');
  if(!intro)return;
  const previous=t('Poprzednie zdjęcie','Previous photo','Předchozí fotografie');
  const next=t('Następne zdjęcie','Next photo','Další fotografie');
  const arrow='<svg aria-hidden="true" width="30" height="20" viewBox="0 0 30 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 10h27M20 2l8 8-8 8"/></svg>';
  const move=(step,label)=>`<button type="button" class="rg-arrow" data-step="${step}" aria-label="${label}">${arrow}</button>`;
  const filters=[
    ['all',t('Wszystkie','All','Vše')],['brwi',t('Brwi','Brows','Obočí')],
    ['usta',t('Usta','Lips','Rty')],['kreski',t('Kreski','Eyeliner','Linky')]
  ];
  const services=[
    ['silky','silky',t('Brwi Silky','Silky brows','Obočí Silky'),'1 400 zł · 130 min'],
    ['cien','cien',t('Cieniowanie','Powder brows','Stínované obočí'),'1 200 zł · 120 min'],
    ['usta','usta',t('Pigmentacja ust','Lip blush','Pigmentace rtů'),'1 400 zł · 120 min'],
    ['oczy','kreski',t('Kreski permanentne','Permanent eyeliner','Permanentní linky'),t('500–1 400 zł w zależności od rodzaju kreski','500–1,400 zł depending on the eyeliner technique','500–1 400 zł podle typu linek')]
  ];
  const heading=t('Piękno <span>w detalu</span>','Beauty <span>in the details</span>','Krása <span>v detailu</span>');
  const galleryLink=t('Przeglądaj galerię','Browse gallery','Prohlédnout galerii');
  const grid=t('Widok siatki','Grid view','Mřížka');
  replace(intro,`<section class="rg" aria-labelledby="galeria-tytul">
    <p class="rg-label">${t('Prace Bogusławy Herdy','Work by Bogusława Herda','Práce Bogusławy Herdy')}</p>
    <h1 id="galeria-tytul">${heading}</h1>
    <a class="rg-fallback" href="#galeria-skroty">${galleryLink} ↓</a>
    <div hidden class="rg-tools" role="group" aria-label="${t('Wybierz kategorię','Choose a category','Vyberte kategorii')}">
      ${filters.map(([id,text])=>`<button type="button" data-area="${id}">${text}</button>`).join('')}
    </div>
    <div hidden class="rg-stage"><div class="rg-photos" id="rg-photos"></div></div>
    <div hidden class="rg-bottom">${move(-1,previous)}
      <button type="button" aria-controls="rg-photos" data-grid="${grid}" data-round="${t('Widok w kołach','Circle view','Kruhy')}">${grid}</button>
      ${move(1,next)}
    </div>
    <dialog class="rg-modal" aria-labelledby="rg-title">
      <button type="button" class="rg-close" aria-label="${t('Zamknij','Close','Zavřít')}" autofocus>×</button>
      <div class="rg-view"><img class="rg-preview" alt="">
        <div class="rg-info">
          <div class="rg-label">Bogusława Herda · PMU</div>
          <div aria-live="polite" aria-atomic="true"><h2 id="rg-title"></h2><p class="rg-price"></p></div>
          ${services.map(([type,key,name,price])=>`<a hidden data-type="${type}" data-name="${name}" data-price="${price}" class="rg-link" href="${esc(url('/cennik-makijaz-permanentny/?service='+key+'#plan-wizyty'))}">${t('Sprawdź cenę i dojazd','Check price and directions','Cena a cesta do salonu')} →</a>`).join('')}
          <a hidden class="rg-detail" data-brows href="${esc(url('/makijaz-permanentny-brwi/'))}">${t('Porównaj techniki z lupą','Compare with the magnifier','Porovnat techniky lupou')} →</a>
          <a hidden class="rg-detail" data-lips href="${esc(url('/poradnik/makijaz-permanentny-ust-tychy-kolor-i-korekta/#odcienie'))}">${t('Porównaj odcienie','Compare shades','Porovnat odstíny')} →</a>
          <div class="rg-paging">${move(-1,previous)}<span aria-live="polite"></span>${move(1,next)}</div>
        </div>
      </div>
    </dialog>
  </section>`);
}

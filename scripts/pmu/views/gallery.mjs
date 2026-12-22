// The existing, complete gallery below this introduction remains the source
// of truth for the photographs, localized captions and accessible fallback.
export default function gallery({main,t,url,esc,byClass,replace}){
  const intro=byClass(main,'pmu-gallery-intro');
  if(!intro)return;
  const heart='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 21 3.6 12.6C-2 6.7 5.9-.5 12 5.9 18.1-.5 26 6.7 20.4 12.6Z"/></svg>';
  const favourite=t('Ulubione','Favourites','Oblíbené');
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
    <p class="rg-label">${t('Prace Bogusławy Herda','Work by Bogusława Herda','Práce Bogusławy Herda')}</p>
    <h1 id="galeria-tytul">${heading}</h1>
    <a class="rg-fallback" href="#galeria-skroty">${galleryLink} ↓</a>
    <div hidden class="rg-tools" role="group" aria-label="${t('Wybierz kategorię','Choose a category','Vyberte kategorii')}">
      ${filters.map(([id,text])=>`<button type="button" data-area="${id}">${text}</button>`).join('')}
      <button type="button" class="rg-saved" data-area="saved" aria-controls="rg-photos">
        ${heart}<span>${favourite}</span><b>0</b>
      </button>
    </div>
    <div hidden class="rg-stage">
      <div class="rg-photos" id="rg-photos"></div>
      <div class="rg-empty" hidden role="status">
        ${heart}<strong>${t('Tu zobaczysz swoje ulubione zdjęcia.','Your favourite photos will appear here.','Tady uvidíte své oblíbené fotografie.')}</strong>
        <span>${t('Otwórz zdjęcie i wybierz serce.','Open a photo and select the heart.','Otevřete fotografii a zvolte srdíčko.')}</span>
        <button type="button">${galleryLink}</button>
      </div>
    </div>
    <p class="rg-hint" hidden data-saved="${t('Pokaż ulubione prace na konsultacji. Zdjęcia są zapisane w tej przeglądarce.','Show your favourites at your consultation. Photos are saved in this browser.','Ukažte své oblíbené fotografie na konzultaci. Jsou uložené v tomto prohlížeči.')}">${t('Otwórz zdjęcie i dotknij serca, aby zapisać je w tej przeglądarce.','Open a photo and tap the heart to save it in this browser.','Otevřete fotografii a klepnutím na srdíčko ji uložte v tomto prohlížeči.')}</p>
    <p class="rg-warning" role="status" hidden>${t('Pamięć przeglądarki jest niedostępna. Wybór zostanie zachowany tylko do zamknięcia lub odświeżenia strony.','Browser storage is unavailable. Favourites last until you close or reload this page.','Úložiště prohlížeče není dostupné. Výběr zůstane jen do zavření nebo obnovení stránky.')}</p>
    <div hidden class="rg-bottom">${move(-1,previous)}
      <button type="button" class="rg-motion" data-pause="${t('Wstrzymaj ruch','Pause motion','Pozastavit pohyb')}" data-play="${t('Włącz ruch','Start motion','Spustit pohyb')}">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M7 4h3v16H7zm7 0h3v16h-3z"/><path d="M6 4v16l14-8z"/></svg>
      </button>
      <button type="button" aria-controls="rg-photos" data-grid="${grid}" data-round="${t('Widok w kołach','Circle view','Kruhy')}">${grid}</button>
      ${move(1,next)}
    </div>
    <dialog class="rg-modal" aria-labelledby="rg-title">
      <button type="button" class="rg-close" aria-label="${t('Zamknij','Close','Zavřít')}" autofocus>×</button>
      <div class="rg-view"><img class="rg-preview" alt="">
        <div class="rg-info">
          <div class="rg-label">Bogusława Herda · PMU</div>
          <div class="rg-heading">
            <h2 id="rg-title" aria-live="polite"></h2>
            <button type="button" class="rg-fav" data-add="${t('Dodaj do ulubionych','Add to favourites','Přidat k oblíbeným')}" data-remove="${t('Usuń z ulubionych','Remove from favourites','Odebrat z oblíbených')}">${heart}<span></span></button>
          </div>
          <p class="rg-price" aria-live="polite"></p>
          ${services.map(([type,key,name,price])=>`<a hidden data-type="${type}" data-name="${name}" data-price="${price}" class="rg-link" href="${esc(url('/cennik-makijaz-permanentny/?service='+key+'#plan-wizyty'))}">${t('Sprawdź cenę i dojazd','Check price and directions','Cena a cesta do salonu')} →</a>`).join('')}
          <a hidden class="rg-detail" data-brows href="${esc(url('/makijaz-permanentny-brwi/'))}">${t('Porównaj techniki z lupą','Compare with the magnifier','Porovnat techniky lupou')} →</a>
          <a hidden class="rg-detail" data-lips href="${esc(url('/poradnik/makijaz-permanentny-ust-tychy-kolor-i-korekta/#odcienie'))}">${t('Porównaj odcienie','Compare shades','Porovnat odstíny')} →</a>
          <div class="rg-paging">${move(-1,previous)}<span aria-live="polite"></span>${move(1,next)}</div>
        </div>
      </div>
    </dialog>
  </section>`);
}

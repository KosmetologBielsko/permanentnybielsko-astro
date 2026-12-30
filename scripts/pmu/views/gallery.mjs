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
  const whatsapp='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.1 17.4A9.6 9.6 0 1 1 7 20.25L2.3 21.6z"/><path fill="currentColor" stroke="none" d="M8.2 6.7c.5-.3 1.1-.2 1.3.2l1.1 2.5c.2.4-.2.8-.9 1.6-.2.2 0 .4.1.6a8.8 8.8 0 0 0 3.6 3.1c.3.1.4.1.6-.1l1-1.2c.2-.3.4-.3.7-.2l2.2 1.1c.3.2.3.4.3.8-.1 1.4-1.6 2.5-3 2.3-2.7-.4-5.7-2.4-7.5-5.4Z"/></svg>';
  const ask=t('Zapytaj Bogusię o podobny efekt','Ask Bogusia about a similar result','Zeptat se Bogusi na podobný výsledek');
  const askOne=t('Zapytaj Bogusię o ten efekt','Ask Bogusia about this result','Zeptat se Bogusi na tento výsledek');
  const one=t('Dzień dobry, bardzo podoba mi się efekt na tym zdjęciu. Czy u mnie można uzyskać podobny rezultat?',
    'Hello, I really like the result in this photo. Could I achieve a similar result?',
    'Dobrý den, moc se mi líbí výsledek na této fotografii. Bylo by možné dosáhnout podobného výsledku i u mě?');
  const invite=`<button hidden type="button" class="rg-invite" aria-haspopup="dialog" aria-controls="rg-share">${whatsapp}<span>${askOne}</span></button>`;
  const groupInvite=`<button hidden type="button" class="rg-invite rg-many" aria-haspopup="dialog" aria-controls="rg-share">
    <span class="rg-stack" aria-hidden="true"></span>${whatsapp}<span>${ask}</span><span class="rg-compact">${t('Zapytaj o efekt','Ask about this look','Zeptat se na výsledek')}</span></button>`;
  const iconGrid='<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="12" y="2" width="6" height="6" rx="1"/><rect x="2" y="12" width="6" height="6" rx="1"/><rect x="12" y="12" width="6" height="6" rx="1"/></svg>';
  const message=t('Dzień dobry, przeglądałam Pani realizacje i bardzo podobają mi się te efekty. Czy mogłabym uzyskać podobny rezultat?',
    'Hello, I really like these examples of your work. Could I achieve a similar result?',
    'Dobrý den, prohlížela jsem si Vaše práce a tyto výsledky se mi moc líbí. Mohla bych dosáhnout podobného efektu?');
  const share=`<dialog class="rg-share" id="rg-share" aria-labelledby="rg-share-title">
    <div class="rg-sheet">
      <button type="button" class="rg-exit" aria-label="${t('Zamknij','Close','Zavřít')}" autofocus>×</button>
      <p class="rg-contact">${whatsapp} WhatsApp · Bogusława Herda</p>
      <h2 id="rg-share-title" tabindex="-1" data-one="${t('Twoja inspiracja','Your inspiration','Vaše inspirace')}" data-many="${t('Twoje inspiracje','Your inspiration','Vaše inspirace')}" data-choose="${t('Wybierz zdjęcia','Choose photos','Vybrat fotografie')}">${t('Twoje inspiracje','Your inspiration','Vaše inspirace')}</h2>
      <div class="rg-chooser" hidden>
        <p>${t('Wybierz od 1 do 3 zdjęć do wiadomości. Wszystkie pozostaną w ulubionych.','Choose 1 to 3 photos for your message. All your favourites will stay saved.','Vyberte 1 až 3 fotografie do zprávy. Všechny zůstanou v oblíbených.')}</p>
        <div class="rg-options" role="group" aria-labelledby="rg-share-title"></div>
        <div class="rg-progress" role="status" data-limit="${t('Odznacz zdjęcie, żeby wybrać inne.','Deselect a photo to choose another.','Pro změnu výběru zrušte označení fotografie.')}"></div>
        <button type="button" class="rg-confirm">${t('Zobacz wiadomość','Preview message','Náhled zprávy')}</button>
      </div>
      <div class="rg-draft" hidden>
        <div class="rg-selected"></div>
        <button type="button" class="rg-repick" hidden>${t('Zmień wybór','Change selection','Změnit výběr')}</button>
        <div class="rg-bubble">
          <h3>${t('Twoja wiadomość','Your message','Vaše zpráva')}</h3>
          <p class="rg-message" data-one="${one}" data-many="${message}">${message}</p>
          <div class="rg-examples" data-caption="${t('Realizacja nr','Work no.','Ukázka č.')}"></div>
        </div>
        <a class="rg-send" data-wa-placement="gallery" target="_blank" rel="noopener noreferrer">${whatsapp}${t('Otwórz WhatsApp','Open WhatsApp','Otevřít WhatsApp')}</a>
        <p class="rg-footnote">${t('W WhatsAppie możesz zmienić wiadomość przed wysłaniem.','You can edit your message in WhatsApp before sending it.','Zprávu můžete před odesláním upravit ve WhatsAppu.')}</p>
      </div>
      <button type="button" class="rg-return">${t('Wróć do galerii','Back to the gallery','Zpět do galerie')}</button>
    </div>
  </dialog>`;
  replace(intro,`<section class="rg" aria-labelledby="galeria-tytul">
    <p class="rg-label">${t('Prace Bogusławy Herda','Work by Bogusława Herda','Práce Bogusławy Herda')}</p>
    <h1 id="galeria-tytul">${heading}</h1>
    <a class="rg-fallback" href="#galeria-skroty">${galleryLink} ↓</a>
    <p class="rg-hint" hidden data-saved="${t('Zapytaj Bogusię o jeden efekt lub wybierz kilka zdjęć.','Open a photo or ask about several looks at once.','Otevřete fotografii nebo se zeptejte na více výsledků najednou.')}">${t('Otwórz zdjęcie i zapytaj o efekt. Kliknij serce, by dodać je do ulubionych.','Open a photo to ask about the result. Tap the heart to save it.','Otevřete fotografii a zeptejte se na výsledek. Srdíčkem ji uložíte mezi oblíbené.')}</p>
    <div hidden class="rg-tools" role="group" aria-label="${t('Wybierz kategorię','Choose a category','Vyberte kategorii')}">
      ${filters.map(([id,text])=>`<button type="button" data-area="${id}">${text}</button>`).join('')}
      <button type="button" aria-controls="rg-photos" data-grid="${grid}" data-round="${t('Widok w kołach','Circle view','Kruhy')}">${iconGrid}<span>${grid}</span></button>
      <button type="button" class="rg-saved" data-area="saved" aria-controls="rg-photos">
        ${heart}<span>${favourite}</span><b>0</b>
      </button>
    </div>
    <div hidden class="rg-stage">
      <div class="rg-photos" id="rg-photos"></div>
      <div class="rg-empty" hidden role="status">
        ${heart}<strong>${t('Tu zobaczysz swoje ulubione zdjęcia.','Your favourite photos will appear here.','Tady uvidíte své oblíbené fotografie.')}</strong>
        <span>${t('Wybierz serce przy zdjęciu, żeby je tu zapisać.','Open a photo and select the heart.','Otevřete fotografii a zvolte srdíčko.')}</span>
        <button type="button">${galleryLink}</button>
      </div>
    </div>
    <span role="status" class="rg-live" data-saved="${t('Dodano do ulubionych','Added to favourites','Přidáno do oblíbených')}" data-removed="${t('Usunięto z ulubionych','Removed from favourites','Odebráno z oblíbených')}"></span>
    <p class="rg-warning" role="status" hidden>${t('Pamięć przeglądarki jest niedostępna. Wybór zostanie zachowany tylko do zamknięcia lub odświeżenia strony.','Browser storage is unavailable. Favourites last until you close or reload this page.','Úložiště prohlížeče není dostupné. Výběr zůstane jen do zavření nebo obnovení stránky.')}</p>
    <div class="rg-dock">
    <div hidden class="rg-bottom">${move(-1,previous)}
      <button type="button" class="rg-motion" data-pause="${t('Wstrzymaj ruch','Pause motion','Pozastavit pohyb')}" data-play="${t('Włącz ruch','Start motion','Spustit pohyb')}">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M7 4h3v16H7zm7 0h3v16h-3z"/><path d="M6 4v16l14-8z"/></svg>
      </button>
      ${move(1,next)}
    </div>
      ${groupInvite}
    </div>
    <dialog class="rg-modal" aria-labelledby="rg-title">
      <button type="button" class="rg-close" aria-label="${t('Zamknij','Close','Zavřít')}" autofocus>×</button>
      <div class="rg-view">
        <div class="rg-photo"><img class="rg-preview" alt=""><div class="rg-paging">${move(-1,previous)}<span aria-live="polite"></span>${move(1,next)}</div></div>
        <div class="rg-info">
          <div class="rg-label">Bogusława Herda <span class="rg-number"></span></div>
          <div class="rg-heading">
            <h2 id="rg-title" aria-live="polite"></h2>
          </div>
          <p class="rg-price" aria-live="polite"></p>
          <div class="rg-actions">
            ${invite}
            <button type="button" class="rg-fav" data-add="${t('Dodaj do ulubionych','Add to favourites','Přidat k oblíbeným')}" data-remove="${t('Usuń z ulubionych','Remove from favourites','Odebrat z oblíbených')}">${heart}<span></span></button>
          </div>
          <div class="rg-more">
          ${services.map(([type,key,name,price])=>`<a hidden data-type="${type}" data-name="${name}" data-price="${price}" class="rg-link" href="${esc(url('/cennik-makijaz-permanentny/?service='+key+'#plan-wizyty'))}">${t('Cena i dojazd','Check price and directions','Cena a cesta do salonu')} →</a>`).join('')}
          <a hidden class="rg-detail" data-brows href="${esc(url('/makijaz-permanentny-brwi/'))}">${t('Porównaj techniki z lupą','Compare with the magnifier','Porovnat techniky lupou')} →</a>
          <a hidden class="rg-detail" data-lips href="${esc(url('/poradnik/makijaz-permanentny-ust-tychy-kolor-i-korekta/#odcienie'))}">${t('Porównaj odcienie','Compare shades','Porovnat odstíny')} →</a>
          </div>
        </div>
      </div>
    </dialog>
    ${share}
  </section>`);
}

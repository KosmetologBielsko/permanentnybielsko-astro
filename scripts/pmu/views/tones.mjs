// The palette precedes the complete regional article. Its title and deep links remain intact.
export default function tones({main,t,url,esc,tag,byClass,before,set}){
  const story=byClass(main,'bh-story');
  const cover=tag(byClass(story,'bh-head'),'img');
  set(story,'id','wizyty-tychy');
  set(story,'tabindex','-1');
  set(cover,'fetchpriority','auto');
  set(cover,'loading','lazy');

  const shades=[
    ['13','#c74c47',t('Ciepły koral','Warm coral','Teplá korálová'),
      t('Zwróć uwagę na wyraźny kontur i ciepły ton czerwieni.','Notice the defined outline and warm red tone.','Všimněte si výrazné kontury a teplého odstínu červené.')],
    ['07','#944257',t('Zgaszony róż','Muted pink','Tlumená růžová'),
      t('Przyjrzyj się miękkiemu przejściu między kolorem ust a skórą.','Look at the soft transition from the colour of the lips to the skin.','Podívejte se na jemný přechod mezi barvou rtů a okolní pokožkou.')],
    ['09','#c32354',t('Malinowy róż','Raspberry pink','Malinová růžová'),
      t('Jak intensywny kolor chciałabyś widzieć bez pomadki?','How much colour would you like to see without lipstick?','Jak výraznou barvu byste si přála i bez rtěnky?')]
  ];
  const imageLabel=t('Makijaż permanentny ust','Permanent lip makeup','Permanentní make-up rtů');
  const number=i=>String(i+1).padStart(2,'0');
  const swatches=shades.map(([id,color,name],i)=>`
    <label style="--tone:${color}"><input type="radio" name="bh-tone" value="${id}"${i===2?' checked':''}>
    <span>${esc(name)}</span></label>`).join('');
  const pictures=shades.map(([id,,name],i)=>{
    const prefix='/images/galeria-10/usta/usta-'+id;
    return `<figure data-shade="${id}">
      <img src="${prefix}-800.webp" srcset="${prefix}-480.webp 480w, ${prefix}-800.webp 800w"
        sizes="(max-width:760px) 100vw, 50vw" width="800" height="1000" alt="${esc(imageLabel+' · '+name)}"
        ${i===2?'fetchpriority="high"':'loading="lazy"'} decoding="async">
      <figcaption>${number(i)} / 03 &nbsp; — &nbsp; ${esc(name)}</figcaption></figure>`;
  }).join('');
  const tips=shades.map(([id,,name,tip])=>`<div data-shade="${id}"><strong>${esc(name)}</strong><p>${esc(tip)}</p></div>`).join('');

  before(story,`<section id="odcienie" class="bh-tones" aria-labelledby="bh-tones-title">
    <div class="bh-tones-art">${pictures}</div>
    <div class="bh-tones-copy">
      <a class="bh-tones-back" href="${url('/poradnik/')}">← &nbsp; ${t('Poradnik PMU','PMU guide','Průvodce PMU')}</a>
      <p class="bh-tones-title" id="bh-tones-title">${t('Jaki róż <span>masz na myśli?</span>','Which pink <span>do you have in mind?</span>','Jakou růžovou <span>máte na mysli?</span>')}</p>
      <p>${t('Wybierz odcień i obejrzyj inną pracę Bogusławy Herda.','Choose a shade to see another example of Bogusława Herda’s work.','Vyberte odstín a prohlédněte si další práci Bogusławy Herda.')}</p>
      <div class="bh-tones-options" role="radiogroup" aria-label="${t('Odcień ust','Lip shade','Odstín rtů')}">${swatches}</div>
      <div class="bh-tones-tip" aria-live="polite" aria-atomic="true">${tips}</div>
      <p class="bh-tones-note">${t('To zdjęcia różnych realizacji. Odcień na ekranie jest orientacyjny.','The photos show different clients. Colours on screen are approximate.','Fotografie zachycují různé klientky. Odstín na obrazovce je orientační.')}</p>
      <div class="bh-tones-links">
        <a href="#wizyty-tychy">${t('Dwie wizyty z Tychów','Two visits from Tychy','Dvě cesty z města Tychy')} ↓</a>
        <a href="${esc(url('/cennik-makijaz-permanentny/?service=usta&city=Tychy#plan-wizyty'))}">${t('Cena i dojazd','Price and travel','Cena a cesta')}</a>
      </div>
    </div>
  </section>`);
}

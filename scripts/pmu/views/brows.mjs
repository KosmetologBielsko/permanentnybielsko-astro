// Use the same two photographs in the loupe and in the original technique stories.
export default function brows({main,t,url,booksy,esc,get,set,cls,tree,tag,byClass,inner,replace}) {
  const hero=byClass(main,'pmu-brows-hero');
  const covers=[...tree(main)].filter(n=>cls(n,'brows-story-cover')).map(n=>tag(n,'img'));
  if(!hero || covers.length!==2) return;
  for(const image of covers){
    const src=get(image,'src').replace(/-480\.webp$/,'.webp');
    set(image,'srcset',get(image,'srcset')+', '+src+' '+get(image,'width')+'w');
    set(image,'sizes','(max-width:1024px) 100vw, 60vw');
  }
  const intro=byClass(main,'brows-methods-intro');
  if(intro)inner(tag(intro,'h2'),t('Zobacz obie techniki z bliska','See both techniques up close','Prohlédněte si obě techniky zblízka'));
  const techniques=[
    ['silky',t('Silky · włoski','Silky · hair strokes','Silky · vláskování'),1400,130,
      t('Cienkie kreski układają się wzdłuż naturalnych włosków. Przyjrzyj się ich kierunkowi na początku łuku.',
        'Fine strokes follow the natural brow hairs. Look at the direction of the strokes at the start of the brow.',
        'Jemné tahy kopírují přirozené chloupky. Všimněte si jejich směru na začátku obočí.')],
    ['cien',t('Cieniowanie','Shading','Stínování'),1200,120,
      t('Miękki cień podkreśla linię brwi. Zobacz, jak kolor stopniowo rozjaśnia się ku górnej krawędzi.',
        'Soft shading defines the brow. Notice how the colour fades towards the upper edge.',
        'Jemné stínování zvýrazňuje tvar obočí. Všimněte si, jak barva směrem k hornímu okraji postupně zesvětluje.')]
  ];
  const imageURL=i=>get(covers[i],'src').replace(/-480\.webp$/,'.webp');
  const title=t('Brwi permanentne · Bielsko-Biała','Permanent brows · Bielsko-Biała','Permanentní obočí · Bielsko-Biała');
  const hint=t('Przesuń lupę po zdjęciu','Move the lens over the photo','Posuňte lupu po fotografii');
  const choices=techniques.map(([id,label],i)=>`<button type="button" aria-pressed="${!i}" aria-controls="bh-method-${id}" data-method="${id}" data-photo="${imageURL(i)}" data-alt="${esc(get(covers[i],'alt'))}">${label}</button>`).join('');
  const details=techniques.map(([id,label,price,mins,description],i)=>`<div id="bh-method-${id}" ${i?'hidden':''}>
    <p class="bh-optic-reason">${description}</p>
    <div class="bh-optic-price"><strong>${price} zł</strong> ${mins} min</div>
    <p class="bh-optic-note">${t('W cenie korekta do 3 miesięcy od zabiegu','Includes a touch-up within 3 months','V ceně je korekce do 3 měsíců od zákroku')}</p>
    <div class="bh-optic-actions">
      <a href="${esc(booksy)}" target="_blank" rel="noopener noreferrer">${t('Umów wizytę','Book now','Objednat se')} <span aria-hidden="true">↗</span></a>
      <a href="${esc(url('/cennik-makijaz-permanentny/?service='+id+'#plan-wizyty'))}">${t('Cena i dojazd','Price and travel','Cena a cesta')} <span aria-hidden="true">→</span></a>
    </div>
  </div>`).join('');
  replace(hero,`<section id="lupa" class="bh-optic" aria-labelledby="brwi-tytul">
    <div class="bh-optic-photo" role="group" aria-label="${hint}. ${t('Użyj strzałek na klawiaturze','Use the arrow keys','Použijte šipky na klávesnici')}">
      <img src="${imageURL(0)}" alt="${esc(get(covers[0],'alt'))}" width="1122" height="1402" fetchpriority="high">
      <div class="bh-optic-cut" aria-hidden="true"><img src="${imageURL(0)}" alt="" width="1122" height="1402"></div>
      <span class="bh-optic-ring" aria-hidden="true"><b>2×</b></span>
      <span class="bh-optic-hint" aria-hidden="true">${hint}</span>
    </div>
    <div class="bh-optic-text">
      <h1 id="brwi-tytul"><span class="bh-optic-label">${title}</span> ${t('Włoski <span>czy cień?</span>','Hair strokes <span>or shading?</span>','Vlásky <span>nebo stín?</span>')}</h1>
      <div class="bh-optic-switch" role="group" aria-label="${t('Technika brwi','Brow technique','Technika obočí')}" hidden>${choices}</div>
      <noscript><a href="#metody-brwi">${t('Poznaj obie techniki','Explore both techniques','Poznejte obě techniky')} ↓</a></noscript>
      <div aria-live="polite" aria-atomic="true">${details}</div>
    </div>
  </section>`);
}

// Preserve the portrait srcset. Each treatment thumbnail uses the smallest gallery file.
export default function start({main, byClass, tag, get, set, replace, esc, url, t, booksy}) {
  const old=byClass(main,'pmu-home-hero');
  const portrait=tag(byClass(old,'pmu-home-hero-photo'),'img');
  const slides=[
    ['','', t('Portret','Portrait','Portrét'), t('Makijaż','Permanent','Permanentní'), t('permanentny','makeup','make-up'),
      t('Powrót do natury','Back to nature','Návrat k přírodě'),get(portrait,'alt')],
    ['brwi','silky/silky-01', t('Brwi','Brows','Obočí'),t('Brwi','Silky','Obočí'),t('Silky','brows','Silky'),
      t('Włoski wpisane w naturalny łuk','Fine strokes that follow your natural arch','Jemné tahy podle přirozeného oblouku obočí'),
      t('Brwi wykonane metodą włoskową Silky','Brows with Silky hair strokes','Obočí vytvořené metodou Silky')],
    ['usta','usta/usta-07', t('Usta','Lips','Rty'),t('Kolor','Your lip','Barva'),t('Twoich ust','colour','vašich rtů'),
      t('Zgaszony róż i miękki kontur','Soft definition in dusty rose','Tlumená růžová a jemná kontura'),
      t('Makijaż permanentny ust w odcieniu zgaszonego różu','Permanent lip colour in dusty rose','Permanentní make-up rtů v tlumené růžové')],
    ['kreski','oczy/oczy-08',t('Kreski','Eyeliner','Linky'),t('Kreska','Permanent','Oční'),t('na powiece','eyeliner','linky'),
      t('Linia dopasowana do kształtu oka','A line that follows the shape of your eye','Linka podle tvaru oka'),
      t('Górna kreska przy linii rzęs','Upper lash line enhancement','Zvýraznění horní linie řas')]
  ];
  const photos=slides.map(([area,key,label,first,second,lead,alt],index)=>{
    const prefix='/images/galeria-10/'+key;
    const src=index?prefix+'-800.webp':get(portrait,'src');
    const srcset=index?[480,800,1122].map(w=>prefix+(w===1122?'':'-'+w)+'.webp '+w+'w').join(', '):get(portrait,'srcset');
    const photos=url('/galeria/'+(area?'?area='+area:''));
    const price=url('/cennik-makijaz-permanentny/'+(area?'?service='+(area==='brwi'?'silky':area):'')+'#plan-wizyty');
    return {area,label,first,second,lead,alt,src,srcset,photos,price};
  });
  const a=photos[0];
  const buttons=photos.map((slide,i)=>{
    const thumb=i?slide.src.replace('-800.webp','-480.webp'):slide.src;
    const sizes=i?'':` srcset="${esc(slide.srcset)}" sizes="44px"`;
    return `<button type="button" aria-pressed="${!i}" aria-controls="bh-scene" data-slide="${esc(JSON.stringify(slide))}">
      <img class="bh-thumb" src="${esc(thumb)}"${sizes} alt="" width="44" height="44" loading="lazy" decoding="async" fetchpriority="low">
      <span>${esc(slide.label)}</span>
    </button>`;
  }).join('');
  const title=t('Makijaż permanentny w Bielsku-Białej','Permanent makeup in Bielsko-Biała','Permanentní make-up v Bílsku-Bělé');
  const html=`<section class="bh-cover" data-area="" aria-labelledby="home-tytul">
    <div class="bh-art"><img alt="${esc(a.alt)}" src="${esc(a.src)}" srcset="${esc(a.srcset)}" sizes="(max-width: 760px) 100vw, 70vw" width="1122" height="1402" fetchpriority="high" decoding="async"></div>
    <div class="bh-copy" id="bh-scene">
      <p class="bh-place">Bogusława Herda &nbsp; / &nbsp; Bielsko-Biała</p>
      <div aria-live="polite" aria-atomic="true">
        <h1 id="home-tytul" aria-label="${title}"><span>${a.first}</span> <em>${a.second}</em></h1>
        <p class="bh-desc">${a.lead}</p>
      </div>
      <div class="bh-hero-cta">
        <a class="bh-direct" href="${booksy}" target="_blank" rel="noopener noreferrer">${t('Rezerwuj w Booksy','Book on Booksy','Rezervovat v Booksy')} <span aria-hidden="true">↗</span></a>
        <a class="bh-effects" href="${a.photos}">${t('Zobacz efekty','See results','Prohlédnout práce')} <span aria-hidden="true">→</span></a>
        <a class="bh-fees" href="${a.price}">${t('Ceny i wizyta','Prices and visits','Ceny a návštěva')} <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <div class="bh-choose" role="group" aria-label="${t('Wybierz zdjęcie','Choose a photo','Vyberte fotografii')}" hidden>${buttons}<span class="bh-position" aria-hidden="true">01 &nbsp; / &nbsp; 04</span></div>
  </section>`;
  replace(old,html);
}


// Reuse the source photos and translated descriptions from the full biography.
export default function story({main,t,url,esc,get,tag,first,byClass,replace,append}) {
 const hero=byClass(main,'bphm-hero');
 const portrait=tag(byClass(hero,'bphm-hero-photo'),'img');
 const events=[
  [2017,'licencja-long-time-liner-2017','Bielsko-Biała',
   t('Własny gabinet','My own studio','Vlastní studio'),
   t('Otworzyłam gabinet w Bielsku-Białej i zdobyłam pierwszą licencję Long-Time-Liner®.',
     'I opened my studio in Bielsko-Biała and earned my first Long-Time-Liner® licence.',
     'Otevřela jsem si studio v Bílsku-Bělé a získala první licenci Long-Time-Liner®.')],
  [2019,'mistrzostwo-polski-2019',t('Polska','Poland','Polsko'),
   t('Mistrzostwo Polski','Polish champion','Mistryně Polska'),
   t('Zdobyłam tytuł mistrzyni Polski w Elitarnych Mistrzostwach Long-Time-Liner.',
     'I won the national title at the Long-Time-Liner Elite Championships in Poland.',
     'Na elitním mistrovství Long-Time-Liner jsem získala titul mistryně Polska.')],
  [2023,'wicemistrzostwo-2023',t('Monachium','Munich','Mnichov'),
   t('Wicemistrzostwo świata','World runner-up','Vicemistryně světa'),
   t('Zajęłam drugie miejsce na World PMU Industry Convention w Monachium.',
     'I took second place at the World PMU Industry Convention in Munich.',
     'Na World PMU Industry Convention v Mnichově jsem obsadila druhé místo.')],
  [2026,'jurorka-1280',t('Dżakarta','Jakarta','Jakarta'),
   t('W gronie jury','On the jury','V porotě'),
   t('W Dżakarcie oceniałam prace uczestniczek i uczestników PMU Indonesia Festival.',
     'I judged the work of artists competing at the PMU Indonesia Festival in Jakarta.',
     'V Jakartě jsem jako porotkyně hodnotila práce soutěžících na PMU Indonesia Festival.')]
 ];
 const labels=t('Etapy mojej kariery','Career milestones','Milníky mé kariéry');
 const active=2023;
 const buttons=events.map(([year])=>`<button type="button" role="tab" id="career-year-${year}" aria-controls="career-event-${year}" aria-selected="${year===active}" tabindex="${year===active?0:-1}">${year}</button>`).join('');
 const panels=events.map(([year,key,place,title,description])=>{
  const img=first(main,x=>x.tagName==='img'&&get(x,'src')?.includes(key));
  const src=get(img,'srcset')?.split(',').map(p=>p.trim().split(/\s+/)).find(([,w])=>parseInt(w,10)>=480)?.[0]||get(img,'src');
  if(!src)throw new Error('Missing career photo for '+year);
  const target=year===2026?url('/poradnik/boguslawa-herda-pmu-indonesia-jakarta-2026/'):'#droga';
  const action=year===2026?t('Relacja z Dżakarty','Jakarta report','Reportáž z Jakarty'):t('Cała historia','My full story','Celý příběh');
  return `<div class="bh-career-event" id="career-event-${year}" role="tabpanel" aria-labelledby="career-year-${year}" ${year===active?'':'hidden'}>
    <img alt="${esc(get(img,'alt')||'')}" src="${esc(src)}" loading="${year===active?'eager':'lazy'}" decoding="async" width="${get(img,'width')}" height="${get(img,'height')}">
    <div><span class="bh-career-label">${place}</span><h2>${title}</h2><p>${description}</p>
    <a href="${target}">${action} <span aria-hidden="true">${year===2026?'→':'↓'}</span></a></div>
  </div>`;
 }).join('');
 replace(hero,`<section class="bh-career-cover" aria-labelledby="bphm-title">
  <div class="bh-career-portrait"></div>
  <div class="bh-career-copy"><span class="bh-career-label">${t('Linergistka i trenerka','PMU artist and trainer','Specialistka a školitelka PMU')} · Bielsko-Biała</span>
   <h1 id="bphm-title">Bogusława <span>Herda</span></h1>
   <p>${t('Od własnego gabinetu po międzynarodowe jury','From my own studio to an international jury','Od vlastního studia až do mezinárodní poroty')}</p>
   <div role="tablist" aria-label="${labels}" hidden>${buttons}</div>
   <div class="bh-career-events">${panels}</div>
  </div>
 </section>`);
 append(byClass(main,'bh-career-portrait'),portrait);
}

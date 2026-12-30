import {parse, serialize} from 'parse5';

export const answers = {
 href:'/bogusia-odpowiada/',
 title:'Bogusia odpowiada – 80 pytań o makijaż permanentny',
 kind:'Poradnik',
 keywords:'biblioteka odpowiedzi pytania klientek FAQ makijaż permanentny PMU brwi usta kreski przygotowanie gojenie odświeżenie korekta dojazd Bogusława Herda'
};
const description='80 pytań i odpowiedzi o makijażu permanentnym brwi, ust i oczu. Porównaj techniki, sprawdź etapy gojenia i zaplanuj odświeżenie w Bielsku-Białej.';
const slides=[
 ['Wszystkie','Bogusia','odpowiada','O makijażu permanentnym, od pierwszej wizyty po odświeżenie.','Przejrzyj pytania'],
 ['Brwi','Brwi','permanentne','Włoski, cień czy połączenie obu technik?','Pytania o brwi'],
 ['Usta','Kolor','Twoich ust','Jak zmienia się odcień od zabiegu do wygojenia?','Pytania o usta'],
 ['Kreski','Kreska','na powiece','Od delikatnego zagęszczenia rzęs po cieniowaną linię.','Pytania o kreski']
];

// Reuse the production header, responsive pictures, footer and consent controls.
// This Polish-only page is generated separately from the multilingual route list.
export function answersPage(html,{base,tree,get,set,cls,children,first,tag,byClass,flat,inner,append,replace,resource,guideAsset,waIcon}) {
 const doc=parse(html);
 const pageURL=base+answers.href;
 const head=tag(doc,'head');
 const main=tag(doc,'main');
 const hero=byClass(main,'bh-cover');
 const messages=JSON.parse(get(byClass(hero,'bh-whatsapp'),'data-areas'));
 const drop=node=>replace(node,'');
 for(const el of [...children(head)]){
  if(el.tagName==='link' && get(el,'rel')==='alternate')drop(el);
  if(el.tagName==='script' && (get(el,'src')||'').startsWith('/pmu/start.'))drop(el);
  if(el.tagName==='link' && get(el,'rel')==='canonical')set(el,'href',pageURL);
  if(el.tagName==='meta'){
   const key=get(el,'property')||get(el,'name');
   if(['description','og:description','twitter:description'].includes(key))set(el,'content',description);
   if(['og:title','twitter:title'].includes(key))set(el,'content',answers.title);
   if(key==='og:url')set(el,'content',pageURL);
   if(['og:image','twitter:image'].includes(key))set(el,'content',base+get(tag(byClass(hero,'bh-art'),'img'),'src'));
   if(key==='og:image:alt')set(el,'content','Bogusława Herda w kapeluszu');
  }
 }
 inner(tag(head,'title'),answers.title);
 append(head,'<link rel="stylesheet" href="'+guideAsset('answers.css')+'"><script defer src="'+guideAsset('answers.js')+'"></script>');
 const skip=byClass(doc,'pmu-home-skip');
 set(skip,'href','#pytania');
 inner(skip,'Przejdź do pytań i odpowiedzi');
 const direct=byClass(hero,'bh-direct');
 set(direct,'href','#pytania');
 direct.attrs=direct.attrs.filter(a=>!['target','rel'].includes(a.name));
 inner(direct,'Przejrzyj pytania <span aria-hidden="true">↓</span>');
 drop(byClass(hero,'bh-whatsapp'));
 replace(byClass(hero,'bh-effects'),'<a class="bh-effects bh-whatsapp" href="'+messages.default+'" target="_blank" rel="noopener noreferrer" aria-label="Zadaj pytanie na WhatsApp (otwiera się w nowej karcie)" title="Zadaj pytanie na WhatsApp">'+waIcon+' Zadaj pytanie</a>');
 inner(byClass(hero,'bh-place'),'Makijaż permanentny &nbsp; / &nbsp; Bielsko-Biała');
 const title=tag(hero,'h1');
 title.attrs=title.attrs.filter(a=>a.name!=='aria-label');
 inner(title,'<span>Bogusia</span> <em>odpowiada</em>');
 inner(byClass(hero,'bh-desc'),slides[0][3]);
 set(byClass(hero,'bh-choose'),'aria-label','Wybierz temat');
 const buttons=[...tree(hero)].filter(el=>get(el,'data-slide'));
 if(buttons.length!==slides.length)throw Error('Unexpected answer slide count');
 buttons.forEach((button,i)=>{
  const slide=JSON.parse(get(button,'data-slide'));
  const [label,first,second,lead,cta]=slides[i];
  const whatsapp=messages[slide.area||'default'];
  if(!whatsapp)throw Error('Unknown answer topic');
  set(button,'data-slide',JSON.stringify({...slide,label,first,second,lead,cta,whatsapp}));
  inner(tag(button,'span'),label);
 });

 main.attrs=[{name:'data-pagefind-body',value:''}];
 inner(main,'<div class="pmu-home"><div class="pmu-home-shell"></div></div>');
 append(byClass(main,'pmu-home-shell'),hero);
 append(main,resource('answers.html'));
 const section=first(main,n=>get(n,'id')==='pytania');
 const cards=[...tree(section)].filter(n=>cls(n,'faqentry'));
 const ids=new Set(cards.map(n=>get(n,'id')));
 if(cards.length!==80 || ids.size!==cards.length || ids.has(undefined))throw Error('Invalid answer library');
 const updated=get(tag(section,'time'),'datetime');
 const schema=first(head,n=>get(n,'type')==='application/ld+json');
 const original=JSON.parse(flat(schema));
 const data=original.filter(o=>['WebSite','Person'].includes(o['@type'])||Array.isArray(o['@type']));
 const ctx={'@context':'https://schema.org'};
 const business={'@id':base+'/#localbusiness'};
 const reviewer={'@id':base+'/#person'};
 data.push({...ctx,'@type':'FAQPage','@id':pageURL+'#webpage',name:answers.title,url:pageURL,description,inLanguage:'pl-PL',
  datePublished:'2026-12-30',dateModified:updated,lastReviewed:updated,reviewedBy:reviewer,publisher:business,
  isPartOf:{'@id':base+'/#website'},breadcrumb:{'@id':pageURL+'#breadcrumb'},
  mainEntity:cards.map(card=>{
   const name=flat(children(tag(card,'summary')).find(el=>el.tagName==='span'&&!cls(el,'idnum'))).trim();
   const text=flat(tag(byClass(card,'response'),'p')).trim();
   if(!name||!text)throw Error('Empty library question or answer');
   return {'@type':'Question',url:pageURL+'#'+get(card,'id'),name,acceptedAnswer:{'@type':'Answer',text}};
  })});
 data.push({...ctx,'@type':'BreadcrumbList','@id':pageURL+'#breadcrumb',itemListElement:[
  ['Strona główna',base+'/'],['Poradnik',base+'/poradnik/'],['Bogusia odpowiada',pageURL]
 ].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
 schema.childNodes[0].value=JSON.stringify(data).replaceAll('<','\\u003c');
 return serialize(doc);
}

export function linkAnswers({readPage,save,first,byClass,tag,cls,get,append}) {
 const link=(text,section='',css='')=>'<a data-answers-link href="'+answers.href+section+'" style="color:inherit;text-decoration:underline;text-underline-offset:.2em;font-weight:650;'+css+'">'+text+' →</a>';
 for(const path of ['/','/kontakt/','/poradnik/','/raport-makijaz-permanentny-2027/']){
  const doc=parse(readPage(path));
  const main=tag(doc,'main');
  if(path==='/'){
   const article=first(byClass(main,'pmu-home-explore-grid'),n=>n.tagName==='article' && !!tag(n,'ul'));
   append(tag(article,'ul'),'<li>'+link('Bogusia odpowiada na 80 pytań')+'</li>');
   append(byClass(main,'pmu-mobile-guide-links'),'<a data-answers-link href="'+answers.href+'"><span><small>80 pytań</small><strong>Bogusia odpowiada</strong></span><span aria-hidden="true">→</span></a>');
  }else if(path==='/poradnik/'){
   append(byClass(main,'gf-intro'),link('Bogusia odpowiada na 80 pytań','', 'margin-top:16px;display:inline-block;font-size:.95rem'));
  }else if(path==='/kontakt/'){
   append(byClass(main,'pmu-contact-faq'),link('Zobacz 80 odpowiedzi Bogusi','', 'display:inline-block;margin-top:24px'));
  }else{
   const block=first(main,n=>get(n,'id')==='wybor');
   const p=first(byClass(block,'pk-heading'),n=>n.tagName==='p'&&!cls(n,'bh-kicker'));
   append(p,' '+link('Pytania o dojazd i powroty','#kat-dojazd-i-powroty'));
  }
  save(path+'index.html',serialize(doc));
 }
}

import fs from 'node:fs';
import {parse,parseFragment,serialize,serializeOuter} from 'parse5';
import {booksy} from './travel.mjs';
import {cityCopy} from './visit-czech-cities.mjs';
import {esc} from './article.mjs';

const read=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8');
const {towns,sets,labels}=JSON.parse(read('visit-czech.json'));
const catalogue=JSON.parse(read('visit-services.json'));
export const czechEntries=Object.entries(cityCopy).map(([id,copy])=>{
 const [name,from,km,min,note]=towns[id];
 const origin='pro klientky '+from.replace(/^Z /,'z ');
 const title='Permanentní make-up '+origin;
 const entry={href:'/cs/permanentni-make-up-'+copy.slug+'/',title,kind:'Stránka',
  keywords:[name,copy.keywords,copy.description].join(' ')};
 return {id,name,from,origin,km,min,note,copy,entry};
});
function townLinks(panel){
 return czechEntries.map(({id,name,entry})=>{
  const attrs=panel?'data-cz-plan="'+id+'"':'class="cz-go"';
  return '<a '+attrs+' data-analytics-cta="cs_'+id+'_plan" href="'+entry.href+(panel?'':'#dojazd')+'"><span>'+esc(name)+'</span></a>';
 }).join(' ');
}
const duration=m=>[m>=60?Math.floor(m/60)+' h':'',m%60?m%60+' min':''].filter(Boolean).join(' ');
const form='/cs/makijaz-permanentny-bielsko/#kwalifikacja-pmu';
const rateUrl='https://www.cnb.cz/cs/financni-trhy/devizovy-trh/kurzy-devizoveho-trhu/kurzy-devizoveho-trhu/denni_kurz.txt?date=29.12.2026';
// Fixed, dated ČNB reference, never a quote for payment in CZK.
const rate=5.536;
const czk=price=>price.split('–').map(x=>String(Math.round(Number(x)*rate)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')).join('–')+'\u00a0Kč';
const services={};
const groups=[
 ['Nový permanentní make-up',['cien','silky','hybryda','usta','rzesy','dekoracyjna','dolna']],
 ['Konzultace a oživení',['konsultacja','odswbrwi','odswusta','odswoczy']],
 ['Odstranění PMU',['usuwanie','remover']]
];
for(const key of groups.flatMap(([,keys])=>keys)){
 const v=catalogue[key];
 if(!labels[key]||!v||!Number.isFinite(v.minutes)||!/^\d+(?:–\d+)?$/.test(v.price))throw Error('Missing PMU service '+key);
 const category=key==='konsultacja'?'talk':key.startsWith('odsw')?'refresh':v.booking?'new':'remove';
 services[key]={pl:v.name,price:v.price+'\u00a0zł',czk:czk(v.price),min:v.minutes,category,url:'/cs'+v.url,booking:v.booking};
}
const options=selected=>groups.map(([group,keys])=>'<optgroup label="'+group+'">'+keys.map(key=>{
 return '<option value="'+key+'"'+(key===selected?' selected':'')+'>'+esc(labels[key])+'</option>';
}).join('')+'</optgroup>').join('');


// Keep the city directory in the Czech travel panels outside the main menu.
export function addCzechTravel(main,{first,byClass,get,tag,after,insert,append}){
 const field=first(main,n=>get(n,'id')==='bh-origin');
 if(!field)throw Error('Missing Czech departure field');
 const intro=byClass(main,'bh-intro');
 const choices=Object.entries(towns).map(([id,[name,,km,min]])=>
  '<option data-cz-origin="'+id+'" data-estimate="cca '+km+' km · '+min+' min" value="'+esc(name)+'">'+esc(name)+'</option>').join('');
 insert(field,0,'<optgroup label="Česko">'+choices+'</optgroup>');
 after(tag(intro,'p'),'<div class="bh-links"><strong>Ceny v Kč a cesta do salonu</strong> '+townLinks(true)+'</div>');
 const credits=byClass(intro,'bh-sources');
 append(credits,'<small>Česko · Orientační časy jízdy mezi městy podle Rome2Rio. Odkaz na trasu najdete v plánu návštěvy pro své město.</small>');
}

const visitLinks = new Map([
 ['/cennik-makijaz-permanentny/', ['pmu-price-catalog-note','Ceny v Kč a cesta do salonu']],
 ['/galeria/', ['pmu-gallery-decision','Odkud k nám pojedete?']],
 ['/makijaz-permanentny-brwi/', ['visit-link','Obočí · cena v Kč a doba návštěvy']],
 ['/makijaz-permanentny-ust/', ['visit-link','Rty · cena v Kč a doba návštěvy']],
 ['/makijaz-permanentny-oczu/', ['visit-link','Oční linky · cena v Kč a doba návštěvy']],
]);

export function addCzechVisitLink(main,page,{byClass,tree,get,set,before,after,replace,append}){
 const entry=visitLinks.get(page);
 if(!entry)return false;
 const [marker,intro]=entry;
 const anchor=byClass(main,marker);
 if(!anchor)throw Error('Missing local travel link position in '+page);
 const block=parseFragment(`<aside class="cz-route" aria-label="Cesta z Česka">
  <div class="cz-copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></svg><span>${esc(intro)}</span></div>
  ${townLinks(false)}
 </aside>`).childNodes[0];
 if(marker==='visit-link'){
  const guide=[...tree(anchor)].find(n=>n.tagName==='a'&&get(n,'href')==='/cs/poradnik/makijaz-permanentny-slask/');
  if(!guide)throw Error('Missing Czech guide link in '+page);
  set(guide,'class','cz-more');
  append(block,guide);
  replace(anchor,block);
 }else if(marker==='pmu-price-catalog-note') after(anchor,block);
 else before(anchor,block);
 return true;
}

export function czechPage(city,home,offer,assets,{base,tree,get,set,cls,children,first,tag,byClass,flat,inner,append,before,after,replace}){
 const {id,entry:{href:path,title},origin,name,from,km,min,note,copy}=city;
 const {lead,description,service}=copy;
 const doc=parse(home),head=tag(doc,'head'),main=tag(doc,'main');
 const byId=id=>first(main,n=>get(n,'id')===id);
 const all=(n,name)=>[...tree(n)].filter(el=>el.tagName===name);
 const canonical=base+path,seoTitle=title+' | Bogusława Herda';
 inner(tag(head,'title'),seoTitle);
 for(const n of all(head,'meta')){
  const key=get(n,'name')||get(n,'property');
  if(['og:title','twitter:title'].includes(key))set(n,'content',seoTitle);
  if(['description','og:description','twitter:description'].includes(key))set(n,'content',description);
  if(key==='og:url')set(n,'content',canonical);
 }
 for(const n of all(head,'link')){
  if(get(n,'rel')==='canonical')set(n,'href',canonical);
  // There are no Polish or English equivalents for this Czech-only page.
  if(get(n,'hreflang'))replace(n,'');
 }
 append(head,'<link rel="stylesheet" href="'+assets.common+'"><link rel="stylesheet" href="'+assets.css+'"><script defer src="'+assets.js+'"></script>');
 const award=first(main,n=>n.tagName==='img'&&get(n,'src')?.includes('wicemistrzostwo-2023')&&+get(n,'width')>=540);
 if(!award)throw Error('Missing World PMU 2023 award image');
 set(award,'alt','Bogusława Herda s oceněním z mistrovství světa v permanentním make-upu v Mnichově');
 const shell=byClass(main,'pmu-home-shell');
 const keep=['opinie-home','powrot-do-natury','makijaz-permanentny','autorytet','kontakt'];
 shell.childNodes=children(shell).filter(n=>cls(n,'bh-cover')||keep.includes(get(n,'id')));
 const hero=byClass(main,'bh-cover'),heading=tag(hero,'h1');
 set(heading,'aria-label',title);
 append(heading,' <small class="for-town">'+esc(origin)+'</small>');
 inner(byClass(hero,'bh-place'),'Bogusława Herda &nbsp;/&nbsp; Bielsko-Biała · Polsko');
 inner(byClass(hero,'bh-desc'),esc(lead));
 for(const button of all(byClass(hero,'bh-choose'),'button')){
  const slide=JSON.parse(get(button,'data-slide'));
  if(!slide.area)slide.lead=lead;
  slide.photos='#prace';
  slide.price='#dojazd';
  slide.service=({brwi:'silky',usta:'usta',kreski:'rzesy'})[slide.area]||'cien';
  set(button,'data-slide',JSON.stringify(slide));
 }
 inner(byClass(hero,'bh-direct'),'Rezervovat na Booksy');
 for(const [name,target,text] of [['bh-effects','#prace','Moje práce'],['bh-fees','#dojazd','Ceník a cesta']]){
  const el=byClass(hero,name);
  set(el,'href',target);inner(el,text);
 }
 after(byClass(hero,'bh-hero-cta'),'<a class="trip-quick" href="#dojazd"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" width="16" height="18" viewBox="0 0 24 24"><path d="M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/></svg>Cca '+min+' min autem <span>·</span> Naplánovat návštěvu</a>');
 const reviews=byId('opinie-home'),film=byId('powrot-do-natury');
 inner(tag(reviews,'h2'),'Jak návštěvu hodnotí klientky?');
 inner(tag(reviews,'strong'),flat(tag(reviews,'strong')).replace('.',','));
 inner(all(reviews,'p').at(-1),'Na společném profilu najdete zkušenosti klientek s permanentním make-upem i s kosmetickým ošetřením.');
 inner(tag(reviews,'a'),'Přečíst recenze na Booksy');
 const opener=parseFragment('<div class="cz-opener"></div>').childNodes[0];
 replace(reviews,opener);replace(film,'');append(opener,reviews);append(opener,film);
 const treatment=byId('makijaz-permanentny'),intro=byClass(treatment,'pmu-home-section-heading');
 inner(tag(intro,'p'),'Obočí, rty a oči');
 inner(byClass(intro,'pmu-desktop-only'),esc(copy.intro));
 for(const [id,key] of [['home-brwi-cien','cien'],['metody','silky'],['home-usta','usta'],['home-kreski','dolna']]){
  const box=byClass(byId(id),'pmu-home-treatment-copy'),v=services[key];
  const prefix=key==='dolna'?'od ':'';
  if(key==='silky')inner(all(box,'p').at(-1),'Jednotlivé chloupky dokresluji ve směru růstu vašeho obočí. Jejich hustotu upravím podle toho, kde vám chybí.');
  inner(tag(box,'strong'),prefix+v.price+' <small>'+(prefix?'přibližně od ':'cca ')+v.czk+'</small>');
  append(box,'<a href="#dojazd" class="cz-link" data-plan="'+key+'">Cena a délka návštěvy</a>');
 }
 inner(byClass(treatment,'pmu-home-price-note'),'U těchto čtyř zákroků je v ceně i korekce po zahojení do 3 měsíců. Částky v korunách jsou orientační. <a href="'+rateUrl+'">Kurz ČNB z 29. 12. 2026</a> je 5,536 Kč za 1 PLN.');
 // All details are rendered in HTML as well as in the interactive calculator.
 const initial=services[service], gallery=sets.findIndex(g=>g.key===copy.gallery);
 const current=sets[gallery];
 const localForm=copy.contact?'#dotaz':form;
 const settings={services,towns,sets,booksy,form:localForm,gallery};
 const map=new URL('https://www.google.com/maps/dir/');
 map.search=new URLSearchParams({api:1,travelmode:'driving',origin:name+', Česko',destination:'Barlickiego 5/23, 43-300 Bielsko-Biała, Polska',destination_place_id:'ChIJ-RfkM9-hFkcRoDQeFLxwpFc'});
 const tokens={
  AWARD:serializeOuter(award),SERVICES:options(service),SETTINGS:esc(JSON.stringify(settings)),
  TOWNS:Object.entries(towns).map(([key,[label]])=>'<option value="'+key+'"'+(key===id?' selected':'')+'>'+esc(label)+'</option>').join(''),
  ORIGIN:esc(from),TOWN:esc(name),KM:km,MIN:min,NOTE:esc(note),MAP:esc(map.href),
  SOURCE:'https://www.rome2rio.com/s/'+encodeURIComponent(name.replace(' ','-'))+'/Bielsko-Bia%C5%82a',
  ROAD:duration(min*2),TIME:duration(initial.min),TOTAL:duration(min*2+initial.min),
  PRICE:initial.price,CROWNS:initial.czk,DETAILS:initial.url,NAME:esc(initial.pl),
  BOOKSY:esc(booksy),PLN:services.cien.price,CZK:services.cien.czk,LIPS:services.usta.price,LIPSCZ:services.usta.czk,
  SHADOWTOTAL:duration(min*2+services.cien.min),SHADOWNAME:esc(services.cien.pl),
  CONSULT:services.konsultacja.price,TALK:duration(services.konsultacja.min),TALKTOTAL:duration(min*2+services.konsultacja.min),
  FORM:localForm
 };
 function fill(template){
  return template.replace(/\{\{([A-Z]+)\}\}/g,(_,key)=>{
   if(!Object.hasOwn(tokens,key))throw Error('Unknown template key '+key);
   return tokens[key];
  });
 }
 const parts=parseFragment(fill(read('visit-czech.html')));
 const part=id=>first(parts,n=>get(n,'id')===id);
 const works=part('prace');
 for(const [i,button] of all(byClass(works,'cz-tabs'),'button').entries())set(button,'aria-pressed',String(i===gallery));
 inner(part('cz-gallery-title'),esc(current.title));
 inner(part('cz-gallery-text'),esc(current.copy));
 set(part('cz-choose'),'data-plan',current.key);
 for(const [i,img] of all(byClass(works,'story-photos'),'img').entries()){
  set(img,'src',current.images[i]);
  set(img,'alt',current.name+' · ukázka práce Bogusławy Herdy '+(i+1));
 }
 if(copy.faq){
  const story=byClass(part('dlaczego'),'story-copy');
  inner(tag(story,'h2'),esc(copy.heading));
  const paragraphs=all(story,'p');
  [copy.kicker,...copy.paragraphs].forEach((value,i)=>inner(paragraphs[i],esc(value)));
  const choices=copy.compare.map(key=>{
   const svc=services[key];
   return '<a href="#dojazd" data-plan="'+key+'"><span>'+esc(labels[key])+'</span><strong>'+duration(svc.min+min*2)+' ↘</strong></a>';
  });
  before(byClass(story,'story-links'),'<div class="compare"><b>První návštěva včetně cesty tam i zpět</b>'+choices.join('')+'</div>');
  const faq=part('pytania');
  inner(tag(faq,'h2'),esc(copy.faqHeading));
  inner(tag(faq,'details').parentNode,copy.faq.map(([q,a])=>
   '<details name="czfaq"><summary>'+esc(q)+'</summary><p>'+fill(a)+'</p></details>').join(''));
 }
 const expert=byId('autorytet');
 before(treatment,part('dlaczego'));before(expert,part('prace'));before(expert,part('dojazd'));after(expert,part('pytania'));
 // Reuse the localized form and its submit handler, including consent and analytics.
 if(copy.contact){
  const source=parse(offer);
  const leadForm=byClass(source,'pmu-lead-form');
  const handler=all(source,'script').find(n=>flat(n).includes('[data-pmu-lead-form]') && flat(n).includes('pa:form-submit'));
  if(!leadForm||!handler)throw Error('Missing localized PMU contact form or its script');
  set(first(leadForm,n=>get(n,'name')==='page'),'value',canonical);
  set(tag(leadForm,'textarea'),'placeholder',copy.hint);
  const section=parseFragment('<section id="dotaz" class="local-story cz-contact" aria-labelledby="cz-question"><div class="story-copy"><p class="pmu-home-kicker">Dotaz před cestou</p><h2 id="cz-question">'+esc(copy.contact)+'</h2><p>'+esc(copy.note)+'</p><p>Pro zpětné volání do Česka prosím uveďte telefon s předvolbou +420.</p></div></section>').childNodes[0];
  append(section,leadForm);
  append(section,handler);
  after(byId('pytania'),section);
 }
 const contact=byId('kontakt'),bookingCopy=byClass(contact,'pmu-home-booking-copy');
 inner(byClass(tag(bookingCopy,'h2'),'pmu-desktop-only'),'Máte před cestou otázku?');
 inner(all(bookingCopy,'p').filter(n=>cls(n,'pmu-desktop-only')).at(-1),'Napište mi, odkud pojedete a co byste si přála změnit. Pokud už máte starší pigmentaci, uveďte i to, kdy jste na ní byla.');
 for(const a of all(contact,'a'))if(get(a,'href')==='/cs/kontakt/')set(a,'href','#dojazd');
 for(const a of all(doc,'a').filter(a=>get(a,'href')?.startsWith('tel:'))){
  for(const n of tree(a))if(n.nodeName==='#text')n.value=n.value.replace(/(?<!48 )730 900 125/g,'+48 730 900 125');
 }
 const json=first(head,n=>get(n,'type')==='application/ld+json');
 const entities=JSON.parse(flat(json)).filter(v=>['WebSite','Person'].includes(v['@type'])||Array.isArray(v['@type']));
 entities.push({'@context':'https://schema.org','@type':'WebPage','@id':canonical+'#webpage',url:canonical,
  name:title,description,inLanguage:'cs-CZ',isPartOf:{'@id':base+'/#website'},
  about:{'@id':base+'/#localbusiness'},author:{'@id':base+'/#person'}});
 const text=node=>flat(node).replace(/\s+/g,' ').replace(/ +([,.])/g,'$1').trim();
 entities.push({'@context':'https://schema.org','@type':'FAQPage','@id':canonical+'#pytania',
  isPartOf:{'@id':canonical+'#webpage'},inLanguage:'cs-CZ',
  mainEntity:all(byId('pytania'),'details').map(q=>({'@type':'Question',name:text(tag(q,'summary')),acceptedAnswer:{'@type':'Answer',text:text(tag(q,'p'))}}))});
 json.childNodes[0].value=JSON.stringify(entities).replaceAll('<','\\u003c');
 return serialize(doc);
}

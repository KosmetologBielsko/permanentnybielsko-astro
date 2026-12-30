import fs from 'node:fs';
import {parse,parseFragment,serialize,serializeOuter} from 'parse5';
import {booksy} from './travel.mjs';
import {esc} from './article.mjs';

const read=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8');
const {towns,sets,labels}=JSON.parse(read('visit-czech.json'));
const catalogue=JSON.parse(read('visit-services.json'));
const path='/cs/permanentni-make-up-cesky-tesin/';
const title='Permanentní make-up pro klientky z Českého Těšína';
const description='Obočí, rty a oční linky u Bogusławy Herdy v polském městě Bielsko-Biała. Ceny v PLN a orientačně v Kč, plán cesty z Českého Těšína, Třince i Karviné.';
export const czechEntry={href:path,title,kind:'Stránka',keywords:'Český Těšín Třinec Karviná Czeski Cieszyn Trinec Karvina '+description};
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
const options=groups.map(([group,keys])=>'<optgroup label="'+group+'">'+keys.map(key=>{
 const v=catalogue[key];
 if(!labels[key]||!v||!Number.isFinite(v.minutes)||!/^\d+(?:–\d+)?$/.test(v.price))throw Error('Missing PMU service '+key);
 const category=key==='konsultacja'?'talk':key.startsWith('odsw')?'refresh':v.booking?'new':'remove';
 services[key]={pl:v.name,price:v.price+'\u00a0zł',czk:czk(v.price),min:v.minutes,category,url:'/cs'+v.url,booking:v.booking};
 return '<option value="'+key+'"'+(key==='cien'?' selected':'')+'>'+esc(labels[key])+'</option>';
}).join('')+'</optgroup>').join('');
const settings={services,towns,sets,booksy,form};

// A contextual link and local departure options on the two Czech travel panels only.
export function addCzechTravel(main,{first,byClass,get,tag,after,insert,append}){
 const field=first(main,n=>get(n,'id')==='bh-origin');
 if(!field)throw Error('Missing Czech departure field');
 const intro=byClass(main,'bh-intro');
 const choices=Object.entries(towns).map(([id,[name,,km,min]])=>
  '<option data-cz-origin="'+id+'" data-estimate="cca '+km+' km · '+min+' min" value="'+esc(name)+'">'+esc(name)+'</option>').join('');
 insert(field,0,'<optgroup label="Česko">'+choices+'</optgroup>');
 after(tag(intro,'p'),'<div class="bh-links"><a data-cz-plan data-analytics-cta="cs_tesin_plan" href="'+path+'">Ceny a cesta z Českého Těšína, Třince a Karviné</a></div>');
 const credits=byClass(intro,'bh-sources');
 append(credits,'<small>Česko · <a data-analytics-cta="cs_tesin_plan" href="'+path+'#dojazd">Orientační časy jízdy mezi městy podle Rome2Rio</a></small>');
}

// A single link in the page content, never in the shared navigation.
const visitLinks = new Map([
 ['/cennik-makijaz-permanentny/', ['pmu-price-catalog-note','Přijedete z Česka?', 'Ceny v Kč a cesta z Českého Těšína']],
 ['/galeria/', ['pmu-gallery-decision','Za permanentním make-upem do Polska', 'Naplánovat cestu z Českého Těšína']],
 ['/makijaz-permanentny-brwi/', ['visit-link','Přijedete na obočí z Česka?', 'Cena pigmentace v Kč a cesta do salonu']],
 ['/makijaz-permanentny-ust/', ['visit-link','Plánujete pigmentaci rtů v Polsku?', 'Cesta z Českého Těšína a cena v Kč']],
 ['/makijaz-permanentny-oczu/', ['visit-link','Na oční linky z Česka', 'Jak dlouho potrvá návštěva včetně cesty?']],
]);

export function addCzechVisitLink(main,page,{byClass,tree,get,set,before,after,replace,append}){
 const entry=visitLinks.get(page);
 if(!entry)return false;
 const [marker,intro,cta]=entry;
 const anchor=byClass(main,marker);
 if(!anchor)throw Error('Missing local travel link position in '+page);
 const block=parseFragment(`<aside class="cz-route" aria-label="Cesta z Česka">
  <div class="cz-copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></svg><span>${esc(intro)}</span></div>
  <a class="cz-go" data-analytics-cta="cs_tesin_plan" href="${path}#dojazd"><span>${esc(cta)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg></a>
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

export function czechPage(home,assets,{base,tree,get,set,cls,children,first,tag,byClass,flat,inner,append,before,after,replace}){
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
 append(heading,' <small class="for-town">pro klientky z Českého Těšína</small>');
 inner(byClass(hero,'bh-place'),'Bogusława Herda &nbsp;/&nbsp; Bielsko-Biała · Polsko');
 const lead='Obočí, rty a oční linky v mém salonu v centru města Bielsko-Biała.';
 inner(byClass(hero,'bh-desc'),lead);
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
 after(byClass(hero,'bh-hero-cta'),'<a class="trip-quick" href="#dojazd"><svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" width="16" height="18" viewBox="0 0 24 24"><path d="M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/></svg>Cca 30 min autem <span>·</span> Naplánovat návštěvu</a>');
 const reviews=byId('opinie-home'),film=byId('powrot-do-natury');
 inner(tag(reviews,'h2'),'Jak návštěvu hodnotí klientky?');
 inner(tag(reviews,'strong'),flat(tag(reviews,'strong')).replace('.',','));
 inner(all(reviews,'p').at(-1),'Na společném profilu najdete zkušenosti klientek s permanentním make-upem i s kosmetickým ošetřením.');
 inner(tag(reviews,'a'),'Přečíst recenze na Booksy');
 const opener=parseFragment('<div class="cz-opener"></div>').childNodes[0];
 replace(reviews,opener);replace(film,'');append(opener,reviews);append(opener,film);
 const treatment=byId('makijaz-permanentny'),intro=byClass(treatment,'pmu-home-section-heading');
 inner(tag(intro,'p'),'Obočí, rty a oči');
 inner(byClass(intro,'pmu-desktop-only'),'Co si obvykle líčíte, když máte ráno jen pár minut? Podívejte se, jak lze doplnit obočí, oživit barvu rtů nebo zvýraznit linii řas.');
 for(const [id,key] of [['home-brwi-cien','cien'],['metody','silky'],['home-usta','usta'],['home-kreski','dolna']]){
  const box=byClass(byId(id),'pmu-home-treatment-copy'),v=services[key];
  const prefix=key==='dolna'?'od ':'';
  if(key==='silky')inner(all(box,'p').at(-1),'Jednotlivé chloupky dokresluji ve směru růstu vašeho obočí. Jejich hustotu upravím podle toho, kde vám chybí.');
  inner(tag(box,'strong'),prefix+v.price+' <small>'+(prefix?'přibližně od ':'cca ')+v.czk+'</small>');
  append(box,'<a href="#dojazd" class="cz-link" data-plan="'+key+'">Cena a délka návštěvy</a>');
 }
 inner(byClass(treatment,'pmu-home-price-note'),'U těchto čtyř zákroků je v ceně i korekce po zahojení do 3 měsíců. Částky v korunách jsou orientační. <a href="'+rateUrl+'">Kurz ČNB z 29. 12. 2026</a> je 5,536 Kč za 1 PLN.');
 const tokens={AWARD:serializeOuter(award),SERVICES:options,SETTINGS:esc(JSON.stringify(settings)),
  TOWNS:Object.entries(towns).map(([id,[name]])=>'<option value="'+id+'">'+esc(name)+'</option>').join(''),
  BOOKSY:esc(booksy),NAME:esc(services.cien.pl),PLN:services.cien.price,CZK:services.cien.czk,LIPS:services.usta.price,LIPSCZ:services.usta.czk};
 const parts=parseFragment(read('visit-czech.html').replace(/\{\{([A-Z]+)\}\}/g,(_,key)=>{
  if(!Object.hasOwn(tokens,key))throw Error('Unknown template key '+key);
  return tokens[key];
 }));
 const part=id=>first(parts,n=>get(n,'id')===id);
 const expert=byId('autorytet');
 before(treatment,part('dlaczego'));before(expert,part('prace'));before(expert,part('dojazd'));after(expert,part('pytania'));
 const contact=byId('kontakt'),copy=byClass(contact,'pmu-home-booking-copy');
 inner(byClass(tag(copy,'h2'),'pmu-desktop-only'),'Máte před cestou otázku?');
 inner(all(copy,'p').filter(n=>cls(n,'pmu-desktop-only')).at(-1),'Napište mi, odkud pojedete a co byste si přála změnit. Pokud už máte starší pigmentaci, uveďte i to, kdy jste na ní byla.');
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

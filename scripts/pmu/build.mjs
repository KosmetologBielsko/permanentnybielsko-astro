// Astro emits all original pages first. Render localised HTML, links and search data
// from that exact snapshot, keeping forms, server routes and asset URLs intact.
import {parse,parseFragment,serialize} from 'parse5';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {cities,cityPage,cityLinks,pathFor} from './visit-city.mjs';
import {czechEntries,czechPage,addCzechTravel,addCzechVisitLink} from './visit-czech.mjs';
import {answers,answersPage,linkAnswers} from './answers.mjs';
import {makeViews} from './views/views.mjs';
import {booksy,locales,wording,booking,regional,routes} from './travel.mjs';
import {guides} from './region.mjs';
import {esc,title,hubCard,story} from './article.mjs';
import {edits} from './corrections.mjs';
const lib=dirname(fileURLToPath(import.meta.url));
const root=process.argv[2]||'.vercel/output/static';
const base='https://www.permanentnybielsko.com';
// The report is published in Polish only. Add it after building the translated index.
const report2027 = {
 href: '/raport-makijaz-permanentny-2027/',
 title: 'Raport PMU 2027 – Linergistka na lata',
 kind: 'Poradnik',
 keywords: 'makijaż permanentny w liczbach statystyki odświeżenia brwi usta kreski usuwanie pigmentu 2025 2026 2027'
};
const read=p=>fs.readFileSync(p,'utf8');
const resource=name=>read(join(lib,name));
const save=(name,body)=>{const file=join(root,name);fs.mkdirSync(dirname(file),{recursive:true});fs.writeFileSync(file,body)};
const words=new Map(fs.readdirSync(lib).filter(s=>/^copy-\d+.json$/.test(s)).flatMap(k=>Object.entries(JSON.parse(resource(k)))));
const search=JSON.parse(read(join(root,'szukaj.json')));
const pages=new Map(search.map(({href})=>[href,read(join(root,href,'index.html'))]));
if(pages.get('/').includes('bh-global-'))throw new Error('Already localised, rebuild from a clean Astro output');
const alternatives=locales.map(lang=>guides(lang));
const paths=[...pages.keys(),...alternatives[0].map(g=>g.path)];
const addr=(path,lang)=>lang==='pl'?path:'/'+lang+path;
const normalize=str=>str.replace(/\s+/gu,' ').trim();
const get=(n,key)=>n?.attrs?.find(a=>a.name===key)?.value;
const has=(n,key)=>get(n,key)!==undefined;
const set=(n,key,value)=>{const a=n.attrs.find(a=>a.name===key);if(a)a.value=String(value);else n.attrs.push({name:key,value:String(value)})};
const cls=(n,name)=>(get(n,'class')||'').split(' ').includes(name);
const children=n=>(n.content||n).childNodes||[];
function* tree(n){yield n;for(const c of children(n))yield* tree(c)}
function first(n,fn){for(const x of tree(n))if(fn(x))return x}
const tag=(n,k)=>first(n,x=>x.tagName===k);
const byClass=(n,k)=>first(n,x=>cls(x,k));
const flat=n=>n.nodeName==='#text'?n.value:children(n).map(flat).join('');
const inner=(n,s)=>{n.childNodes=[];append(n,s)};
function insert(n,i,html,size=0){
 const nodes=typeof html==='string'?parseFragment(html).childNodes:[html];
 for(const c of nodes)c.parentNode=n;
 n.childNodes.splice(i,size,...nodes);
}
const append=(n,html)=>insert(n,n.childNodes.length,html);
const before=(n,html)=>insert(n.parentNode,n.parentNode.childNodes.indexOf(n),html);
const after=(n,html)=>insert(n.parentNode,n.parentNode.childNodes.indexOf(n)+1,html);
const replace=(n,html)=>insert(n.parentNode,n.parentNode.childNodes.indexOf(n),html,1);
const urlPath=s=>s.startsWith(base+'/')?s.slice(base.length):s;
const urlFor=(s,lang)=>{
 if(s==='/szkolenia/')s='/szkolenie-makijaz-permanentny/';
 const path=urlPath(s),p=path.split(/[?#]/)[0];
 if(!p.startsWith('/'))return s;
 const key=p.endsWith('/')?p:p+'/';
 return paths.includes(key)?(s!==path?base:'')+addr(key,lang)+path.slice(p.length):s
};
function localizer(lang,path) {
 const idx=locales.indexOf(lang);
 const edited=edits.map(row=>[row[0],row[idx+1]]);
 return raw=>{
  const orig=normalize(raw);
  if(!orig)return raw;
  if(lang==='en'&&/^5,0(\s|$)/.test(orig))return raw.replace('5,0','5.0');
  const update=edited.find(r=>orig.startsWith(r[0]));
  let result=update?.[1]||(idx?words.get(orig)?.[idx-1]:null)||orig;
  if(orig==='Najważniejsze bez powtarzania.')return '';
  if(path==='/poradnik/')result=result.replace(/\b61\b/g,String(paths.filter(x=>x.startsWith('/poradnik/')&&x!=='/poradnik/'&&x!=='/poradnik/wydarzenia/').length));
  if(lang==='pl')result=result.replace(/Ponad 1200 opinii|1200\+ opinii/g,'Prawie 1300 opinii');
  if(result===orig)return raw;
  if(orig.startsWith(', ')&&/^\p{L}/u.test(result))result=' '+result;
  if(result.startsWith('<'))result=result.replace(/href="(\/[^"]*)"/g,(_,v)=>'href="'+urlFor(v,lang)+'"');
  return raw.slice(0,raw.length-raw.trimStart().length)+result+raw.slice(raw.trimEnd().length)
 }
}
function translate(n,tr,heading=false){
 if(['style','script','svg'].includes(n.tagName))return;
 if(n.nodeName==='#text'){
  n.value=tr(n.value);
  if(heading)n.value=n.value.replace(/\.(?=\s*$)/u,'').replace(/([a-ząćęłńóśźżěščřžýáíéůďťň])\.\s+(?=[A-ZĄĆŁŚŻŹČŘŠŽĚÚ])/gu,'$1 — ');
  return
 }
 if(n.tagName==='option'&&!has(n,'value'))set(n,'value',flat(n).trim());
 const kind=get(n,'name')||get(n,'property');
 for(const a of n.attrs||[]){
  if(['alt','aria-label','title','placeholder','aria-description','aria-valuetext','data-title','data-caption','data-hub-preset','data-label','data-media-alt','data-media-caption','data-service-label'].includes(a.name)||
  (n.tagName==='meta'&&a.name==='content'&&['description','og:description','og:title','og:image:alt','twitter:title','twitter:description'].includes(kind)))a.value=tr(a.value)
 }
 const isHeading=get(n,'id')!=='opinie-home-title' && (heading||/^h[1-6]$/.test(n.tagName)||cls(n,'bphm-motto')||cls(n,'bh-slogan'));
 for(const c of children(n))translate(c,tr,isHeading)
}
const date='2026-12-21';
function schema(doc,path,lang,tr,a,canonical,headline,description){
 const js=first(doc,n=>get(n,'type')==='application/ld+json');
 if(!js)return;
 let raw=JSON.parse(flat(js));
 const person={'@id':base+'/#person'};
 const {t,guide}=wording(lang);
 if(a){
  raw=raw.filter(v=>['WebSite','Person'].includes(v['@type'])||Array.isArray(v['@type']));
  const ctx={'@context':'https://schema.org'};
  raw.push({...ctx,'@type':'Article','@id':canonical+'#article',url:canonical,headline,description,author:person,publisher:{'@id':base+'/#localbusiness'},image:[base+a.image],datePublished:date,dateModified:lang==='pl'?'2026-12-22':date,inLanguage:lang,mainEntityOfPage:canonical});
  raw.push({...ctx,'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[[t('Strona główna','Home','Domů'),base+'/'],[guide,base+'/poradnik/'],[headline,canonical]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
  if(a.faq.length)raw.push({...ctx,'@type':'FAQPage','@id':canonical+'#faq',mainEntity:a.faq.map(row=>({'@type':'Question',name:row.q,acceptedAnswer:{'@type':'Answer',text:row.a}}))});
 }
 const langtag={pl:'pl-PL',en:'en',cs:'cs-CZ'}[lang];
 const localText=v=>tr(v).trim();
 function walk(v,k=''){
  if(Array.isArray(v))return v.map(x=>walk(x,k));
  if(v&&typeof v==='object'){
   const type=v['@type'];
   if(type==='Person'&&v.name==='Bogusława Herda')v.jobTitle=t('Linergistka, trenerka Long-Time-Liner® i ekspertka makijażu permanentnego','Permanent makeup artist and Long-Time-Liner® trainer','Specialistka na permanentní make-up a školitelka Long-Time-Liner®');
   if(type==='Article'||type==='BlogPosting'){
    v.author=person;v.headline=headline;v.description=description;
    const modified=first(doc,n=>n.tagName==='time'&&has(n,'data-guide-updated'));
    const updated=get(modified||first(doc,n=>n.tagName==='time'&&has(n,'datetime')),'datetime');
    if(!a&&/^\d{4}-\d{2}-\d{2}$/.test(updated||'')&&updated>=v.datePublished)v.dateModified=updated;
   }
   if(type==='WebPage'||type==='CollectionPage'){v.name=headline;v.description=description}
   const obj=Object.fromEntries(Object.entries(v).map(([key,x])=>[key,walk(x,key)]));
   if(type==='WebSite')obj.inLanguage=['pl','en','cs'];
   if(type==='ItemList'&&path==='/poradnik/'){
    obj.itemListElement=[...tree(doc)].filter(n=>has(n,'data-hub-entry')).map((n,i)=>({'@type':'ListItem',position:i+1,name:get(n,'data-title').trim(),url:base+addr(get(tag(n,'a'),'href'),lang)}));
    obj.name=guide;obj.numberOfItems=obj.itemListElement.length;
   }
   if(type==='CollectionPage'&&path==='/poradnik/')obj.dateModified=date;
   
   return obj
  }
  if(typeof v!=='string')return v;
  if(k==='inLanguage')return langtag;
  if(v.startsWith(base+'/')&&!/^https:\/\/www\.permanentnybielsko\.com\/#/.test(v)&&k!=='sameAs')return urlFor(v,lang);
  if(['name','text','headline','description','articleSection','caption','alternateName','serviceType'].includes(k))return localText(v);
  return v
 }
 const out=walk(raw);
 js.childNodes[0].value=JSON.stringify(Array.isArray(out)?out.filter(Boolean):out).replaceAll('<','\\u003c')
}
function article(main,path,lang){
 const {t}=wording(lang);
 const h1=tag(main,'h1');
 const toc=byClass(main,'guide-toc');
 const focus=path.includes('brwi')?0:path.includes('-ust-')||path.includes('/usta-')?1:path.includes('kresk')||path.includes('oczu')?2:-1;
 const companion=[
   ['makijaz-permanentny-brwi-bielsko-biala','naturalny-makijaz-permanentny-brwi-bielsko-biala',t('Jak ocenić naturalny efekt brwi?','How to assess natural-looking brows','Jak posoudit přirozený vzhled obočí?')],
   ['makijaz-permanentny-brwi-cena','makijaz-permanentny-bielsko-biala-cena',t('Koszt innych zabiegów PMU','Other PMU prices','Ceny dalších zákroků PMU')],
   ['makijaz-permanentny-ust-cena','tani-makijaz-permanentny-bielsko-biala',t('Jak porównać oferty gabinetów?','How to compare quotes','Jak porovnat nabídky studií?')],
   ['brwi-permanentne-po-latach','nieudany-makijaz-permanentny-bielsko-biala',t('Co zrobić, jeśli efekt Ci nie odpowiada?','Unhappy with your results?','Co když s výsledkem nejste spokojená?')],
   ['jak-goja-sie-brwi-permanentne','skutki-uboczne-makijazu-permanentnego-brwi',t('Skutki uboczne po pigmentacji brwi','Side effects after brow PMU','Nežádoucí účinky po pigmentaci obočí')],
   ['makijaz-permanentny-ust-gojenie-dzien-po-dniu','czy-mozna-cwiczyc-po-makijazu-permanentnym',t('Powrót do ćwiczeń po zabiegu','Returning to exercise','Návrat ke sportu po zákroku')]
  ].find(r=>path==='/poradnik/'+r[0]+'/');
 if(focus>=0){
  const widget=byClass(main,'guide-social')||byClass(main,'guide-help');
  if(widget){
   const city=alternatives[locales.indexOf(lang)][focus+1];
   const category=['brwi','usta','kreski'][focus];
   const pricing=['makijaz-permanentny-brwi-cena','makijaz-permanentny-ust-cena','kreska-permanentna-cena'][focus];
   const cost=path.endsWith('/'+pricing+'/')?'/cennik-makijaz-permanentny/':'/poradnik/'+pricing+'/';
   const cross='<nav class="bh-reading"><span>'+t('Przed wizytą','Before your visit','Před návštěvou')+'</span><a href="'+city.path+'">'+esc(title(city.h1))+' →</a><div><a href="/galeria/#galeria-'+category+'">'+t('Zobacz efekty','See results','Prohlédnout výsledky')+' ↗</a><a href="'+cost+'">'+t('Sprawdź ceny','Check prices','Zobrazit ceny')+' →</a>'+(companion?'<a href="/poradnik/'+companion[1]+'/">'+companion[2]+' →</a>':'')+'</div></nav>';
   if(cls(widget,'guide-social')&&!has(widget,'id'))replace(widget,cross);else before(widget,cross)
  }
 }
 const firstLinks=toc?[...tree(toc)].filter(n=>n.tagName==='a'&&get(n,'href')?.startsWith('#')).slice(0,2):[];
 let amount='';
 if(path.endsWith('/makijaz-permanentny-brwi-cena/'))amount=t('Cieniowanie 1200 zł · Włoski 1400 zł','Shading PLN 1,200 · Hair strokes PLN 1,400','Stínování 1 200 PLN · Vláskování 1 400 PLN');
 if(path.endsWith('/kreska-permanentna-cena/'))amount=t('Kreski 500–1400 zł','Eyeliner PLN 500–1,400','Oční linky 500–1 400 PLN');
 if(path.endsWith('/makijaz-permanentny-ust-cena/'))amount=t('Pigmentacja ust 1400 zł','Lip blush PLN 1,400','Pigmentace rtů 1 400 PLN');
 if(path.endsWith('/odswiezenie-makijazu-permanentnego-cena/'))amount=t('Odświeżenie własnych prac do 2 lat · 350–700 zł','Our own work within 2 years · PLN 350–700','Naše práce do 2 let · 350–700 PLN');
 const quick=firstLinks.map(link=>'<a href="'+esc(get(link,'href'))+'">'+esc(normalize(flat(link)))+' ↓</a>');
 quick.push('<a href="#dojazd-pmu">'+t('Dojazd','Travel','Doprava')+' ↓</a>');
 after(h1,(amount?'<p class="bh-rate">'+amount+'</p>':'')+'<nav class="bh-jump" aria-label="'+t('Na skróty','Shortcuts','Rychlé odkazy')+'">'+quick.join('')+'</nav>');
 for(const n of [...tree(main)]){
  if(n.tagName==='h2'&&!normalize(flat(n)))replace(n,'');
  if(n.tagName==='a'&&/\/(jak-wybrac-szkolenie-pmu|kurs-makijazu-permanentnego-cena)\//.test(path)&&get(n,'href')?.includes('#kwalifikacja-pmu')){
   set(n,'href','/szkolenie-makijaz-permanentny/#ceny-szkolen');inner(n,t('Ceny i programy szkoleń','Training options and fees','Kurzy a ceny')+' →')
  }
 }
 const cover=byClass(main,'guide-media-cover');
 if(cover&&byClass(main,'reader-cover')){
  const block=cls(cover.parentNode,'guide-series-cover')?cover.parentNode:cover;
  const target=children(main).find(x=>x.tagName==='section'&&get(x,'id'));
  if(target&&block.parentNode===main&&children(main).indexOf(block)<children(main).indexOf(target)){replace(block,'');after(target,block)}
 }
}
const gallery=JSON.parse(resource('photos.json'));
function illustrate(main,path,lang){
 const groups=gallery.articles[path.split('/')[2]];
 if(!groups)return;
 const {t}=wording(lang),locale=locales.indexOf(lang);
 const sections=[...tree(main)].filter(n=>n.tagName==='section'&&has(n,'id')&&
   (n.parentNode===main||cls(n.parentNode,'guide-shell'))&&
   !/^(?:faq|zrodla|powiazane|region|dojazd-pmu|kontakt|spis-tresci|praktyka)/.test(get(n,'id')));
 const enlarge=t('Powiększ zdjęcie','Enlarge photo','Zvětšit fotografii');
 const credit=t('Z galerii gabinetu','From the studio','Ze studia');
 const more=t('Cała galeria','Full gallery','Celá galerie');
 function figure(key){
  const shot=gallery.photos[key],alt=esc(shot.alt[locale]);
  const large=shot.src.replace(/-480\.webp$/,'-800.webp');
  const sizes=large===shot.src?'':`srcset="${shot.src} 480w, ${large} 800w" sizes="(max-width: 930px) 49vw, 450px"`;
  return `<figure><a href="${large}" data-bh-photo aria-label="${enlarge} — ${alt}"><img loading="lazy" decoding="async" src="${shot.src}" ${sizes} style="object-position:${shot.position}" alt="${alt}"><svg width="27" height="27" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill="white" fill-opacity=".92"/><path d="M8 14h12M14 8v12" fill="none" stroke="#173d37" stroke-width="1.7"/></svg></a><figcaption>${esc(shot.caption[locale])}</figcaption></figure>`;
 }
 for(const [index,group] of groups.entries()){
  const middle=group.after==='middle';
  const anchor=middle?sections[Math.floor((sections.length-1)/2)]:first(main,x=>get(x,'id')==='s'+group.after);
  if(!anchor)throw new Error('Photo section missing on '+path);
  const title=index===0?`<div class="bh-photo-title"><span>${credit}</span><a href="/galeria/">${more} →</a></div>`:'';
  after(anchor,`<div class="bh-photos">${title}<div class="bh-pair">${group.photos.map(figure).join('')}</div></div>`);
 }
}
const views=await makeViews(save);
function guideAsset(file) {
 const source=resource(file);
 const digest=createHash('sha256').update(source).digest('hex').slice(0,10);
 const path='/pmu/'+file.replace('.', '.'+digest+'.');
 save(path,source);
 return path;
}
const visitCSS=guideAsset('visit-options.css');
const czLinkCSS=guideAsset('visit-czech-links.css');
const pigmentJS=guideAsset('previous-pigment.js');
save('/images/pmu/boguslawa-herda-doswiadczenie.webp',fs.readFileSync(join(lib,'../../src/assets/pmu-12/boguslawa-herda-doswiadczenie.webp')));
// Final page content includes translated links and the page-specific views.
// Change only trailing navigation glyphs, never destinations or media controls.
function linkDirections(main){
 const order=new Map(), targets=new Map();
 for(const n of tree(main)){
  if(!n.tagName)continue;
  if(has(n,'id'))targets.set(get(n,'id'),order.size);
  order.set(n,order.size);
 }
 for(const [a,index] of order){
  if(a.tagName!=='a')continue;
  const href=get(a,'href')||'';
  if(!/[↗→]/u.test(flat(a)))continue;
  let arrow;
  if(href.startsWith('#')){
   const target=targets.get(href.slice(1));
   if(target===undefined)continue;
   arrow=target<index?'↑':'↓';
  }else if(/^(?:https?:\/\/|\/)/i.test(href)){
   const url=new URL(href,base);
   if(url.origin===base && !url.pathname.endsWith('/'))continue;
   arrow=url.origin===base?'→':'↗';
  }else continue;
  for(const node of tree(a)){
   if(node.nodeName==='#text')node.value=node.value.replace(/[↗→](?=\s*$)/u,arrow);
  }
 }
}

// Only the Polish home and contact pages feature the city directory.
const cityPlans=cities.map(c=>({...c,href:pathFor(c)})).sort((a,b)=>a.city.localeCompare(b.city,'pl'));
function render(path,lang,a){
 const showPlans=lang==='pl' && (path==='/' || path==='/kontakt/');
 const {t,panel,beauty,hub}=wording(lang,showPlans?cityPlans:[]);
 const doc=parse(pages.get(a?'/poradnik/metoda-piorkowa-brwi/':path));
 const main=tag(doc,'main'),head=tag(doc,'head'),body=tag(doc,'body');
 const tr=localizer(lang,path);
 const canonical=base+addr(path,lang);
 const titleNode=tag(head,'title');
 const meta=k=>first(head,n=>n.tagName==='meta'&&[get(n,'name'),get(n,'property')].includes(k));
 const put=(key,text)=>{const n=meta(key);if(n)set(n,'content',text)};
 set(tag(doc,'html'),'lang',lang);
 const guide=!a&&cls(main,'guide-reader');
 if(guide)for(const n of [...tree(main)])if(n.tagName==='a'&&get(n,'href')==='/poradnik/'&&flat(n).includes('Przy objawach medycznych')){n.tagName=n.nodeName='span';n.attrs=n.attrs.filter(x=>x.name!=='href')}
 if(a){main.attrs=[{name:'class',value:'bh-new'}];inner(main,'')}
 translate(doc,tr);
 for(const stamp of tree(main)){
  if(stamp.tagName!=='time'||!has(stamp,'data-guide-updated'))continue;
  const iso=get(stamp,'datetime');
  const locale={pl:'pl-PL',en:'en-GB',cs:'cs-CZ'}[lang];
  const format=get(stamp,'data-guide-updated')==='long'?{dateStyle:'long'}:{};
  inner(stamp,new Date(iso).toLocaleDateString(locale,{...format,timeZone:'UTC'}));
 }
 if(path==='/o-mnie/'&&lang!=='pl'){
  const caption=first(main,x=>cls(x,'bphm-new-heading')&&flat(x).includes('Jakarta'));
  if(caption)inner(caption,t('','Jakarta<br>On the other side<br>of the world','Jakarta<br>Na druhé straně<br>světa'));
 }
 if(a){
  inner(main,story(a,lang));
  titleNode.childNodes[0].value=title(a.title);
  for(const key of ['og:title','twitter:title'])put(key,title(a.title));
  for(const key of ['og:description','twitter:description','description'])put(key,a.description);
  for(const key of ['og:image','twitter:image'])put(key,base+a.image);
  put('og:image:alt',title(a.h1));
 }else if(guide){
  article(main,path,lang);
  const old=flat(titleNode);
  if(old.length>100&&old.includes(' | ')&&old.split(' | ')[0].length>=35){
   titleNode.childNodes[0].value=old.split(' | ')[0];
  }
  // Preserve service-specific advice, merge repeated booking controls into one invitation.
  const final=byClass(main,'expert-final-card')||byClass(main,'final-card');
  const course=/\/(jak-wybrac-szkolenie-pmu|kurs-makijazu-permanentnego-cena)\//.test(path);
  const cta=course?'<aside class="bh-book"><div><h2>'+t('Porozmawiajmy o szkoleniu','Let’s discuss your training','Probereme spolu váš kurz')+'</h2><p>'+t('Powiedz, jakie masz doświadczenie i czego chcesz się nauczyć. Ustalimy zakres praktyki i terminy.','Tell me about your experience and what you want to learn. We can discuss practice time and dates.','Napište mi, jaké máte zkušenosti a co se chcete naučit. Domluvíme se na praxi i termínech.')+'</p><div class="bh-links"><a href="/galeria/">'+t('Galeria','Gallery','Galerie')+' →</a><a href="https://www.instagram.com/permanentnybielsko">Instagram ↗</a><a href="https://www.facebook.com/PermanentnyBielsko">Facebook ↗</a></div></div><div class="bh-actions"><a class="bh-button" href="/szkolenie-makijaz-permanentny/#ceny-szkolen">'+t('Programy i ceny szkoleń','Courses and fees','Programy a ceny kurzů')+' →</a><a class="bh-button bh-tel" href="tel:+48730900125">+48 730 900 125</a><a href="'+booksy+'">'+t('Rezerwacja zabiegu w Booksy','Book a treatment on Booksy','Rezervace zákroku na Booksy')+' ↗</a></div></aside>':'';
  if(final&&final.parentNode.tagName==='section'&&!has(final.parentNode,'id')){
    const prior=tag(final,'h2'),details=children(final).filter(n=>n.tagName==='p'&&!cls(n,'signature')).at(-1);
    const info=course?'':booking(lang);
    const action=course?cta:info;
    const element=final.parentNode;
    inner(element,action);
    element.attrs=[{name:'class',value:'bh-closing'}];
    if(!course&&prior&&details){
      const book=byClass(element,'bh-book');
      replace(tag(book,'h2'),prior);replace(tag(book,'p'),details);
    }
    const locations=byClass(final,'guide-locations');
    if(locations&&!course)append(element,locations);
    before(element,panel('guide'));
  }else append(main,panel('guide')+(course?cta:booking(lang)));
  append(main,beauty);
 }else if(path==='/'){
  const oldRegion=byClass(main,'regional-visit');
  if(oldRegion)replace(oldRegion,'');
  const mission=byClass(main,'pmu-mobile-mission');
  // Reuse the translated score and stars from HomeMobileReviews.
  const rating=byClass(main,'pmu-mobile-rating');
  const visit=panel('home',undefined,rating ? serialize(rating) : '');
  if(mission)after(mission,visit);
  else before(byClass(main,'pmu-home-booking'),visit);
  const desc=t('Bogusława Herda, Bielsko-Biała. Makijaż permanentny brwi Silky, ust i oczu. Zobacz efekty, ceny i zaplanuj dojazd z całego Śląska.','Permanent makeup in Bielsko-Biała by Bogusława Herda. Explore Silky brows, lips and eyeliner, see prices and plan your trip from across Silesia.','Bogusława Herda, Bielsko-Biała. Permanentní make-up obočí Silky, rtů a očních linek. Prohlédněte si výsledky, ceny a cestu ze Slezska.');
  for(const key of ['og:description','twitter:description','description'])put(key,desc);
 }else if(path==='/kontakt/'){
  const plan=byClass(main,'visit-planning');
  replace(plan,'');
  append(byClass(main,'pmu-contact-shell'),panel('contact'));
  const detail=byClass(main,'bh-plan');
  for(const entry of children(byClass(plan,'visit-planning__steps')).filter(n=>n.tagName==='li')){
   append(detail,tag(entry,'div'));
  }
  const link=tag(byClass(plan,'contact-visit-brief'),'a');
  append(detail,link);
 }else if(path==='/poradnik/'){
  const entries=byClass(main,'hub-entries');
  const current=children(entries).filter(n=>has(n,'data-hub-entry'));
  for(const n of current)if(lang!=='pl')set(n,'data-search',normalize(flat(n))+' '+get(n,'data-title'));
  after(current[0],alternatives[locales.indexOf(lang)].map(o=>hubCard(o,lang)).join(''));
  for(const n of tree(main))if(has(n,'data-hub-filter')){
    const name=children(n).filter(c=>c.nodeName==='#text').map(flat).join('').trim();
    if(name)set(n,'data-label',name);
    const group=get(n,'data-hub-filter');
    const count=children(entries).filter(x=>has(x,'data-hub-entry')&&(group==='all'||get(x,'data-groups')?.split(' ').includes(group))).length;
    if(tag(n,'span'))inner(tag(n,'span'),String(count));
  }
  before(byClass(main,'hub-expert'),panel('hub'));
  append(byClass(main,'hub-shell'),booking(lang)+beauty);
 }else if(path==='/poradnik/wydarzenia/')append(main,beauty);
 else if(byClass(main,'visit-link'))append(byClass(main,'visit-link'),'<a href="'+regional+'">'+hub+' →</a>');
 if(a||guide)illustrate(main,path,lang);
 if(path===regional && lang==='pl'){
   const route=byClass(main,'bh-route');
   if(route)after(cls(route.parentNode,'bh-trip') ? route.parentNode : route,cityLinks());
   else append(main,cityLinks());
 }
 if(lang==='pl' && a?.city){
   const plan=cityPlans.find(c=>c.city===a.city);
   const trip=byClass(main,'bh-town');
   if(plan && trip)after(tag(trip,'p'),`<div class="bh-links"><a data-city-link="guide" href="${plan.href}#dojazd">Zaplanuj dojazd ${esc(plan.origin)} →</a></div>`);
 }
 const headline=a?title(a.h1):guide?normalize(flat(tag(main,'h1'))):flat(titleNode);
 schema(doc,path,lang,tr,a,canonical,headline,get(meta('description'),'content'));
 put('og:locale',{pl:'pl_PL',en:'en_GB',cs:'cs_CZ'}[lang]);
 put('og:url',canonical);
 put('og:site_name',t('Bogusława Herda Makijaż Permanentny','Bogusława Herda Permanent Makeup','Bogusława Herda Permanentní make-up'));
 for(const n of tree(doc)){
  if(n.tagName==='link'&&get(n,'rel')==='canonical')set(n,'href',canonical);
  else if(['a','area'].includes(n.tagName)&&has(n,'href'))set(n,'href',urlFor(get(n,'href'),lang));
  if(has(n,'data-service-href'))set(n,'data-service-href',urlFor(get(n,'data-service-href'),lang));
 }
 const versions=[...locales,'x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+base+addr(path,l==='x-default'?'pl':l)+'">').join('');
 append(head,versions+'<link rel="stylesheet" href="/bh-global-2.css">');
 append(body,'<script defer src="/bh-global-2.js"></script>');
 if(a && lang==='pl'){
  append(head,`<link rel="stylesheet" href="${visitCSS}">`);
  if(path===regional)append(body,`<script defer src="${pigmentJS}"></script>`);
 }
 let marker=resource('switch.html').replaceAll('{{LANG}}',lang);
 for(const l of locales)marker=marker.replaceAll('{{'+l.toUpperCase()+'}}',addr(path,l));
 before(byClass(body,'pmu-search-open'),marker);
 views[path]?.({doc,main,path,lang,t,booksy,url:p=>addr(p,lang),routes,esc,
   get,set,has,cls,children,tree,first,tag,byClass,flat,inner,append,before,after,replace});
 if(lang==='cs' && (path==='/'||path==='/kontakt/')){
  addCzechTravel(main,{first,byClass,get,tag,after,insert,append});
 }
 if(lang==='cs' && addCzechVisitLink(main,path,{byClass,tree,get,set,before,after,replace,append})){
  append(head,`<link rel="stylesheet" href="${czLinkCSS}">`);
 }
 linkDirections(main);
 save(addr(path,lang)+'index.html',serialize(doc));
}
for(const [i,lang] of locales.entries()){
 const {t}=wording(lang);
 const extra=alternatives[i];
 for(const path of paths)render(path,lang,extra.find(x=>x.path===path));
 const idx=search.map(o=>{const tr=localizer(lang,o.href);return {...o,title:tr(o.title),keywords:tr(o.keywords),kind:o.kind==='Strona'?t('Strona','Page','Stránka'):t('Poradnik','Guide','Článek'),href:addr(o.href,lang)}});
 for(const a of extra)idx.push({title:title(a.h1),href:addr(a.path,lang),kind:t('Poradnik','Guide','Článek'),keywords:a.description+' '+(a.city||'')});
 if(lang==='pl')for(const c of cities)idx.push({title:c.title,href:pathFor(c),kind:'Strona',keywords:c.city+' '+c.description});
 if(lang==='cs')idx.push(...czechEntries.map(city=>city.entry));
 if(lang==='pl')idx.push(report2027,answers);
 save(addr('/szukaj.json',lang),JSON.stringify(idx));
}
const locations=locales.flatMap(l=>paths.map(p=>base+addr(p,l)));
// The ten city pages are Polish-only and use the fully rendered home components.
const home=read(join(root,'index.html'));
const cityCSS=guideAsset('visit-city.css'), cityJS=guideAsset('visit-city.js');
for(const c of cities){
 const path=pathFor(c);
 if(locations.includes(base+path))throw new Error('Duplicate URL '+path);
 const html=cityPage(c,home,cityCSS,cityJS,{base,tree,get,set,cls,children,first,tag,byClass,flat,inner,append,before,after,replace});
 save(path+'index.html',html);
 locations.push(base+path);
}
// Render each departure city from the same localized home and form components.
const czAssets={common:cityCSS,css:guideAsset('visit-czech.css'),js:guideAsset('visit-czech.js')};
const czHome=read(join(root,'cs/index.html'));
const czOffer=read(join(root,'cs/makijaz-permanentny-bielsko/index.html'));
for(const city of czechEntries){
 const path=city.entry.href;
 if(locations.includes(base+path))throw new Error('Duplicate URL '+path);
 const html=czechPage(city,czHome,czOffer,czAssets,
  {base,tree,get,set,cls,children,first,tag,byClass,flat,inner,append,before,after,replace});
 save(path+'index.html',html);
 locations.push(base+path);
}
// Home pages also act as templates for regional pages. Add WhatsApp only
// to the three home and three contact pages after finishing those copies.
const whatsappCSS=guideAsset('whatsapp.css');
const waIcon='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.1 17.4A9.6 9.6 0 1 1 7 20.25L2.3 21.6z"/><path fill="currentColor" stroke="none" d="M8.2 6.7c.5-.3 1.1-.2 1.3.2l1.1 2.5c.2.4-.2.8-.9 1.6-.2.2 0 .4.1.6a8.8 8.8 0 0 0 3.6 3.1c.3.1.4.1.6-.1l1-1.2c.2-.3.4-.3.7-.2l2.2 1.1c.3.2.3.4.3.8-.1 1.4-1.6 2.5-3 2.3-2.7-.4-5.7-2.4-7.5-5.3-1.4-2.1-1.1-4.1.5-5.4Z"/></svg>';
function whatsapp(lang){
 const {t}=wording(lang);
 const label=t('Zadaj pytanie na WhatsApp','Ask on WhatsApp','Zeptat se přes WhatsApp');
 const text=t(
  ['Dzień dobry, mam pytanie o makijaż permanentny','brwi','ust','oczu'],
  ['Hello, I have a question about permanent makeup','permanent eyebrows','permanent lip makeup','permanent eyeliner'],
  ['Dobrý den, mám dotaz na permanentní make-up','obočí','rtů','očí']
 );
 const link=message=>'https://wa.me/48730900125?text='+encodeURIComponent(message+'.');
 const chat=area=>{
  const message=!area ? text[0] : lang==='en' ? 'Hello, I have a question about '+text[area] : text[0]+' '+text[area];
  return link(message);
 };
 const areas={default:chat(0),brwi:chat(1),usta:chat(2),kreski:chat(3)};
 const services={
  'makijaz-permanentny-brwi':areas.brwi,
  'makijaz-permanentny-ust':areas.usta,
  'makijaz-permanentny-oczu':areas.kreski,
  'usuwanie-makijazu-permanentnego':link(t('Dzień dobry, mam pytanie o usuwanie makijażu permanentnego','Hello, I have a question about permanent makeup removal','Dobrý den, mám dotaz na odstranění permanentního make-upu')),
  'szkolenie-makijaz-permanentny':link(t('Dzień dobry, mam pytanie o szkolenie z makijażu permanentnego','Hello, I have a question about permanent makeup training','Dobrý den, mám dotaz na kurz permanentního make-upu'))
 };
 return {t,label,areas,services};
}
const whatsappByLang=new Map(locales.map(lang=>[lang,whatsapp(lang)]));
for(const [lang,{t,label,areas}] of whatsappByLang){
 for(const path of ['/','/kontakt/']){
  const file=addr(path,lang)+'index.html';
  const doc=parse(read(join(root,file)));
  const homePage=path==='/';
  const group=byClass(doc,homePage?'bh-hero-cta':'contact-hero-actions');
  if(!group)throw new Error('Missing WhatsApp location '+file);
  const topics=homePage?' data-areas="'+esc(JSON.stringify(areas))+'"':'';
  const variant=homePage?'':' pmu-contact-secondary';
  const link='<a class="bh-whatsapp'+variant+'" href="'+areas.default+'" target="_blank" rel="noopener noreferrer"'+topics+'>'+waIcon+'<span>'+label+'</span></a>';
  if(homePage)after(group,link);
  else {
   const lead=byClass(doc,'contact-hero-lead');
   if(lead)inner(lead,t('Wybierz termin w Booksy, zadzwoń lub napisz. Pomogę Ci wybrać pierwszy krok.','Book on Booksy, call or send a message. I can help you choose the first step.','Vyberte si termín na Booksy, zavolejte nebo napište. Pomohu vám s prvním krokem.'));
   before(byClass(group,'contact-hero-address'),link);
  }
  append(tag(doc,'head'),'<link rel="stylesheet" href="'+whatsappCSS+'">');
  save(file,serialize(doc));
 }
}
// The home page also serves as a template for cities. Add these editorial links
// only after generating the regional pages, keeping them out of the navigation.
if (!fs.existsSync(join(root,report2027.href,'index.html')) || locations.includes(base+report2027.href)) {
 throw new Error('Missing or duplicate PMU report');
}
// Apply the same Polish heading and label rules as the home page to the shared footer.
const reportFile = report2027.href+'index.html';
const reportDoc = parse(read(join(root,reportFile)));
translate(byClass(reportDoc,'bph-footer'),localizer('pl',report2027.href));
save(reportFile,serialize(reportDoc));
locations.push(base+report2027.href);
for (const [path, section, label] of [
 ['/', 'pmu-slask', 'Raport PMU 2027. Jak wybrać linergistkę na lata?'],
 ['/poradnik/', 'dojazd-pmu', 'Raport PMU 2027. Które zabiegi rezerwowano najczęściej?'],
 ['/poradnik/odswiezenie-makijazu-permanentnego-cena/', 'kiedy-warto', 'Od 143 do 181 odświeżeń. Zobacz dane z lat 2025 i 2026'],
 ['/poradnik/brwi-permanentne-po-latach/', 'po-latach', 'Odświeżenia i usuwanie pigmentu w liczbach. Raport PMU 2027'],
 ['/poradnik/makijaz-permanentny-slask/', 's3', 'Wybór linergistki i planowanie powrotu. Raport PMU 2027']
]) {
 const file = path+'index.html';
 const doc = parse(read(join(root,file)));
 const part = first(doc,n=>get(n,'id')===section);
 const block = byClass(part,'bh-intro') || byClass(part,'expert-legacy-copy') || byClass(part,'expert-article-heading') || part;
 const paragraph = first(block,n=>n.tagName==='p' && !cls(n,'section-kicker') && !cls(n,'old-brows-kicker'));
 if (!paragraph) throw new Error('Missing context for report link on '+path);
 append(paragraph, ' <a href="'+report2027.href+'" data-report-link="2027" style="color:inherit;text-decoration:underline;text-underline-offset:.2em;font-weight:650">'+esc(label)+'</a>');
 save(file,serialize(doc));
}
// Standalone answer library and in-context links. Keep it out of global navigation.
const readPage=path=>read(join(root,path,'index.html'));
if(fs.existsSync(join(root,answers.href,'index.html'))||locations.includes(base+answers.href))throw Error('Duplicate answers URL');
save(answers.href+'index.html',answersPage(readPage('/'),{
 base,tree,get,set,cls,children,first,tag,byClass,flat,inner,append,replace,resource,guideAsset,waIcon
}));
locations.push(base+answers.href);
linkAnswers({readPage,save,first,byClass,tag,cls,get,append});

// Run after localisation and page generation. Include the legacy routes and
// the error page without adding either to search or rewriting verification files.
const floatCSS=guideAsset('whatsapp-float.css'),floatJS=guideAsset('whatsapp-float.js');
for(const filename of fs.readdirSync(root,{recursive:true})){
 const file=filename.replaceAll('\\','/');
 if(file!=='404.html' && file!=='index.html' && !file.endsWith('/index.html'))continue;
 const doc=parse(read(join(root,file)));
 const locale=get(tag(doc,'html'),'lang').split('-')[0];
 const {t,label,areas,services}=whatsappByLang.get(locale);
 const slug=file.replace(/^(?:cs|en)\//,'').replace(/\/index\.html$/,'');
 const href=services[slug] || areas.default;
 const guide=first(doc,n=>has(n,'data-guide-wa'));
 if(guide){
  const copy=t('Napisz do gabinetu na WhatsAppie. Zapytaj o zabieg, cenę lub przygotowanie do wizyty.',
   'Message the studio on WhatsApp about treatments, prices or how to prepare for your appointment.',
   'Napište nám přes WhatsApp. Zeptejte se na ošetření, cenu nebo přípravu na návštěvu.');
  inner(tag(guide.parentNode,'p'),esc(copy));
  set(guide,'href',href);
  inner(guide,waIcon+'<span>'+t('Napisz na WhatsApp','Message us on WhatsApp','Napsat přes WhatsApp')+'</span>');
 }
 // Regional landing pages have a treatment selector but no inline chat.
 const regional=byClass(doc,'bh-cover') && !byClass(doc,'bh-whatsapp');
 const topics=regional?' data-areas="'+esc(JSON.stringify(areas))+'"':'';
 if(byClass(doc,'bh-wa-float')||first(doc,n=>has(n,'data-pmu-assistant')||has(n,'data-pmu-assistant-open')))throw Error('Duplicate chat control on '+file);
 append(tag(doc,'head'),'<link rel="stylesheet" href="'+floatCSS+'"><script defer src="'+floatJS+'"></script>');
 append(tag(doc,'body'),'<a class="bh-wa-float"'+topics+' href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" title="'+label+'">'+waIcon+'</a>');
 save(file,serialize(doc));
}
save('/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+locations.map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('\n')+'\n</urlset>\n');
save('/bh-global-2.js',resource('switch.js')+'\n'+resource('route.js')+'\n'+resource('live.js')+'\n'+resource('photography.js'));
save('/bh-global-2.css',resource('switch.css')+'\n'+resource('site.css')+'\n'+resource('photography.css'));
console.log('PMU: '+locations.length+' static pages in '+locales.join(', '));

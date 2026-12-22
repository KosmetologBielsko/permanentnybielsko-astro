import {choiceFor,comparison,previousPigment} from './visit-options.mjs';
import {wording,regional,booking,routes} from './travel.mjs';
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const title=s=>s.replace(/\.\s+(?=[A-ZĄĆŁŚŻŹČŘŠŽĚÚ])/gu,' — ').replace(/\.$/,'');
export function hubCard(a,lang) {
 const {t,hub}=wording(lang);
 return `<article class="hub-entry" data-hub-entry="${a.path.split('/')[2]}" data-title="${esc(a.h1)}" data-groups="${a.groups}" data-search="${esc(a.h1+' '+a.description+' '+hub+' '+(a.city||''))}"><a class="hub-entry-link" href="${a.path}"><div class="hub-entry-photo"><img src="${a.image}" loading="lazy" decoding="async" alt="" width="288" height="288"></div><div class="hub-entry-copy"><span class="hub-entry-category">${a.city||hub}</span><h3>${esc(title(a.h1))}</h3><p>${esc(a.description)}</p><span class="hub-entry-meta"><span>3 min</span><span class="hub-entry-read">${t('Czytaj','Read','Číst')} ↗</span></span></div></a></article>`
}
export function story(a,lang){
 const {t,guide,allCities,panel,beauty,trust,proof,go,lead}=wording(lang);
 const region=a.path===regional;
 const faq=a.faq.length?`<section class="bh-part"><h2>${t('Pytania przed wyjazdem','Before you leave','Před cestou')}</h2>${a.faq.map(row=>`<details><summary>${esc(row.q)}</summary><p>${esc(row.a)}</p></details>`).join('')}</section>`:'';
 const trip=routes.find(r=>r.city===a.city);
 const detail=trip?'<p class="bh-distance">'+esc(a.city)+' → Bielsko-Biała<br>'+t('ok.','approx.','cca')+' '+trip.km+' km · '+trip.min+' min '+t('bez korków','without traffic','bez kolon')+'</p>':'';
 const first=`<header class="bh-head"><div class="bh-heading"><a class="bh-label" href="/poradnik/">← ${guide}</a><h1>${esc(title(a.h1))}</h1>${detail}</div><img src="${a.image.replace(/-480\.webp$/,'-800.webp')}" width="540" height="675" alt="${[t('Brwi Silky','Silky brows','Obočí Silky'),t('Usta','Lips','Rty'),t('Kreska','Eyeliner','Oční linka')][a.groups.startsWith('lokalne usta')?1:a.groups.startsWith('lokalne kreski')?2:0]} · Bogusława Herda" fetchpriority="high"><div class="bh-deck"><p>${esc(a.lead)}</p><p class="bh-ans">${esc(a.answer)}</p><div class="bh-links"><a href="/o-mnie/">Bogusława Herda</a><a href="#dojazd-pmu">${go} ↓</a></div></div></header>`;
 const choice=choiceFor(a,lang);
 const sections=a.sections.map((s,i)=>choice?.id==='s'+(i+1)?{...s,title:choice.heading,choice}:s);
 const body=sections.map((s,i)=>s.choice?comparison(s.choice):`<section class="bh-part" id="s${i+1}"><span class="bh-no">0${i+1}</span><h2>${esc(title(s.title))}</h2>${s.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')}<div class="bh-links">${s.links.map(l=>'<a href="'+esc(l.href)+'">'+esc(l.label)+' →</a>').join('')}</div></section>`).join('');
 const visit=region&&lang==='pl'?previousPigment():'';
 const route=visit+panel(region?'region':'town',a.city)+(region?allCities:'');
 return `<article class="bh-story">${first}<nav class="bh-index">${sections.map((s,i)=>'<a href="#s'+(i+1)+'">'+esc(title(s.title))+' ↓</a>').join('')}</nav>${body}${faq}${route}<section class="bh-part"><h2>${t('Klientki z całej Polski','Clients from across Poland','Klientky z celého Polska')}</h2><p>${lead}</p><p>${proof}</p>${trust}</section></article>${booking(lang)}${beauty}`
}

import {routes} from './travel.mjs';

const price = '/cennik-makijaz-permanentny/';
const healed = ['Kolor po wygojeniu', '/poradnik/usta-permanentne-po-wygojeniu/'];
const eyeliner = ['Jak wybrać kreskę?', '/poradnik/kreska-permanentna-jak-wybrac-rodzaj/'];
const browLinks = [['Cennik brwi', price+'#price-group-1'], ['Mam już pigment','/makijaz-permanentny-bielsko/#kwalifikacja-pmu']];
const drive = city => routes.find(route => route.city === city);
const duration = minutes => [minutes >= 60 && Math.floor(minutes/60)+' godz.', minutes%60 && minutes%60+' min'].filter(Boolean).join(' ');
const firstVisit = (city, name, amount, minutes) => [
  [name, amount+' zł'], ['W gabinecie',duration(minutes)], ['Razem z drogą','ok. '+duration(minutes+2*drive(city).min)]
];

const strokes = ['silky-17','Włoski Silky na zbliżeniu brwi'];
const shade = ['cien-02','Zbliżenie brwi cieniowanych'];
const fromCzechowice = (cost,minutes) => firstVisit('Czechowice-Dziedzice','Cena',cost,minutes);
const browHint = 'Dolicz czas na korki i parking. Cena obejmuje korektę do trzech miesięcy od zabiegu. Na korektę zaplanuj osobny przyjazd.';
const katowiceHint = 'Pierwsza wizyta w Bielsku-Białej i około godziny jazdy z Katowic w każdą stronę, bez korków i parkowania.';
const lipPhoto = {images:[['usta-07','Pigmentacja ust w różowym odcieniu']], caption:'Makijaż permanentny ust · Galeria Bogusławy Herda'};
const choices = {
  'Katowice': {
    id:'s5', heading:'Jak kreska współgra z brwiami i ustami?',
    intro:'Przy kresce liczy się to, jak wygląda otwarte oko. Na zdjęciu całej twarzy łatwiej zobaczysz, ile uwagi przyciągają brwi i usta. Co chcesz porównać?',
    options:[
      {
        label:'Brwi', title:'Jak brwi wyglądają z bliska i z daleka?',
        text:'Spójrz na początek łuku. Widzisz pojedyncze włoski? Teraz odsuń zdjęcie i sprawdź, czy podoba Ci się proporcja między brwiami a linią rzęs.',
        facts:firstVisit('Katowice','Brwi Silky','1 400',130), hint:katowiceHint,
        links:[['Zobacz metody brwi','/makijaz-permanentny-brwi/'],eyeliner],
        images:[['silky-12','Brwi wykonane metodą włoskową w ujęciu całej twarzy']], caption:'Włoski Silky · Galeria Bogusławy Herda'
      },
      {
        label:'Usta', title:'Kolor ust czy wyraźniejszy kontur?',
        text:'Spójrz na linię górnej wargi. Co bardziej przyciąga Twój wzrok – kontur czy odcień ust? Poproś też o ujęcie po wygojeniu w świetle dziennym. Łatwiej ocenisz wtedy odcień i granicę koloru.',
        facts:firstVisit('Katowice','Pigmentacja ust','1 400',120), hint:katowiceHint,
        links:[['Zobacz pigmentację ust','/makijaz-permanentny-ust/'],eyeliner],
        images:[['usta-14','Makijaż permanentny ust w odcieniu różu']], caption:'Pigmentacja ust · Galeria Bogusławy Herda'
      }
    ]
  },
  'Czechowice-Dziedzice': {
    id:'s3',heading:'Ile trwa makijaż brwi? Porównaj trzy metody',
    intro:'Z Czechowic-Dziedzic do gabinetu przy Barlickiego jedziesz około '+drive('Czechowice-Dziedzice').min+' minut. Wybierz technikę, żeby sprawdzić cenę i czas pierwszej wizyty razem z powrotem.',
    options:[
      {
        label:'Włoski Silky',title:'Czy widać pojedyncze włoski?',
        text:'Przyjrzyj się kierunkowi włosków na początku łuku. Jeśli zależy Ci na delikatnym uzupełnieniu przerw, pokaż mi te miejsca w lusterku.',
        facts:fromCzechowice('1 400',130),hint:browHint,links:browLinks,
        images:[strokes],caption:'Brwi Silky · Galeria Bogusławy Herda'
      },
      {
        label:'Cień',title:'Gdzie cień jest najmocniejszy?',
        text:'Sprawdź, jak łagodnie zaczyna się brew i gdzie kolor staje się gęstszy. Pomyśl, jak mocno zwykle zaznaczasz końcówkę.',
        facts:fromCzechowice('1 200',120),hint:browHint,links:browLinks,
        images:[shade],caption:'Cieniowanie brwi · Galeria Bogusławy Herda'
      },
      {
        label:'Włoski i cień',title:'W którym miejscu połączyć obie techniki?',
        text:'Na pierwszym zdjęciu zwróć uwagę na włoski. Na drugim zobacz, jak wygląda miękki cień. W gabinecie omówimy, w których częściach łuku zależy Ci na każdym z tych efektów.',
        facts:fromCzechowice('1 400',130),hint:browHint,links:browLinks,
        images:[strokes,shade],caption:'Dwie różne prace. U góry włoski, poniżej cieniowanie.'
      }
    ]
  },
  'Tychy': {
    id:'s3',heading:'Kiedy wrócić na korektę ust?',
    intro:'Na korektę w cenie zabiegu zapraszam po wygojeniu ust, do trzech miesięcy od pigmentacji. Na każdą z dwóch wizyt w Bielsku-Białej dolicz około '+drive('Tychy').min+' minut jazdy z Tychów w jedną stronę.',
    photo:lipPhoto,
    options:[
      {
        label:'Pierwsza wizyta',title:'Kolor, rysunek i pigmentacja',
        text:'Przynieś ulubioną pomadkę albo zdjęcie, na którym podoba Ci się kolor Twoich ust. Zanim zaczniemy pigmentację, wspólnie obejrzymy rysunek i omówimy odcień.',
        facts:firstVisit('Tychy','Pigmentacja ust','1 400',120), hint:'LIP LIGHT to dodatkowa usługa. Czas podróży nie obejmuje korków i parkowania.',
        links:[['Cennik ust',price+'#price-group-3'],healed]
      },
      {
        label:'Korekta',title:'Jak wygląda kolor po wygojeniu?',
        text:'Obejrzyj usta w świetle dziennym. Powiedz mi, który fragment konturu lub odcienia chcesz omówić. Gdy będziemy ustalać termin, powiem Ci, ile czasu zarezerwować na korektę.',
        facts:[['Podróż w obie strony','ok. '+duration(2*drive('Tychy').min)],['Czas korekty','do ustalenia']],
        hint:'Podany czas obejmuje wyłącznie przejazd bez korków i parkowania.',
        links:[['Ustal termin','/kontakt/#kontakt-rezerwacja'],healed]
      }
    ]
  }
};

// All options are rendered in the initial document. Native radios work without scripting.
export function choiceFor(article,lang){
  return lang==='pl' ? choices[article.city] : undefined;
}

function photo([id,alt]){
  const dir=id.split('-')[0];
  const prefix='/images/galeria-10/'+dir+'/'+id;
  return `<img src="${prefix}-800.webp" srcset="${prefix}-480.webp 480w, ${prefix}-800.webp 800w"
    sizes="(max-width:640px) 89vw, (max-width:849px) 560px, 400px" alt="${alt}"
    loading="lazy" decoding="async" width="800" height="${dir==='silky'?'800':'1000'}">`;
}
function figure({images,caption},i){
  return `<figure class="bh-example${images.length>1?' bh-two':''}"${i===undefined?'':' data-option="'+i+'"'}>
    ${images.map(photo).join('')}<figcaption>${caption}</figcaption></figure>`;
}
function info({title,text,facts,hint,links},i){
  return `<div id="bh-info-${i}" data-option="${i}"><h3>${title}</h3><p>${text}</p>
    <dl class="bh-facts">${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <p class="bh-note">${hint}</p>
    <div class="bh-links">${links.map(([label,href])=>`<a href="${href}">${label}</a>`).join('')}</div>
  </div>`;
}
export function comparison({id,heading,intro,options,photo}){
  const switches=options.map(({label},i)=>`<label><input type="radio" name="bh-choice" value="${i}" aria-controls="bh-info-${i}"${i===0?' checked':''}><span>${label}</span></label>`).join('');
  return `<section class="bh-part bh-visit" id="${id}" aria-labelledby="bh-choice-heading">
    <div class="bh-grid">
      <div>
        <span class="bh-no">0${id.slice(1)}</span>
        <h2 id="bh-choice-heading">${heading}</h2><p>${intro}</p>
        <div class="bh-options" role="radiogroup" aria-labelledby="bh-choice-heading">${switches}</div>
        <div class="bh-info" aria-live="polite" aria-atomic="true">${options.map(info).join('')}</div>
      </div>
      <div>${photo ? figure(photo) : options.map(figure).join('')}</div>
    </div>
  </section>`;
}

export function previousPigment(){
  const {km,min}=drive('Żywiec');
  const questions=[
    'Kiedy wykonano ostatnią pigmentację brwi?',
    'Co chcesz zmienić w ich kolorze lub kształcie?',
    'Czy pigment był już rozjaśniany lub usuwany?'
  ];
  return `<section class="bh-part bh-visit" id="zywiec" aria-labelledby="bh-previous" hidden>
    <div class="bh-grid">
      <div>
        <span class="bh-no">Z Żywca do Bielska-Białej</span>
        <h2 id="bh-previous">Masz już makijaż permanentny brwi?</h2>
        <p>Zanim umówisz zabieg, porozmawiajmy o poprzedniej pigmentacji. Wspólnie ustalimy, czy pierwszą wizytę poświęcić na konsultację. Zaznacz pytania, na które znasz już odpowiedzi.</p>
        <div class="bh-checks">${questions.map(q=>`<label><input type="checkbox" autocomplete="off">${q}</label>`).join('')}
          <output aria-live="polite">Przygotowane odpowiedzi · 0 z ${questions.length}</output>
        </div>
        <div class="bh-links"><a href="tel:+48730900125">Zadzwoń do gabinetu</a><a href="/usuwanie-makijazu-permanentnego/">O usuwaniu makijażu</a></div>
        <p class="bh-trip-time">Z Żywca to około ${km} km i ${min} min autem w jedną stronę, bez korków.</p>
      </div>
      <figure class="bh-example"><img src="/images/pmu/boguslawa-herda-doswiadczenie.webp" alt="Bogusława Herda w białym garniturze" loading="lazy" decoding="async" width="1024" height="1536">
      <figcaption>Bogusława Herda · Bielsko-Biała</figcaption></figure>
    </div>
  </section>`;
}

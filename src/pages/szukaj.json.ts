import { articleCards } from '../data/guide-catalog';
import { serviceLinks, exploreLinks, formalLinks } from '../data/site-navigation';

export const prerender = true;

const aliases: Record<string, string> = {
  '/': 'strona główna gabinet makijaż permanentny PMU Bielsko-Biała',
  '/o-mnie/': 'Bogusława Herda doświadczenie certyfikaty nagrody linergistka',
  '/kontakt/': 'adres mapa dojazd telefon zadzwoń umów wizytę rezerwacja Booksy godziny otwarcia',
  '/galeria/': 'zdjęcia przed i po efekty metamorfozy',
  '/szkolenie-makijaz-permanentny/': 'kursy szkolenia PMU brwi usta kreski',
  '/makijaz-permanentny-brwi/': 'brwi permanentne pudrowe ombre włoskowe',
  '/makijaz-permanentny-ust/': 'usta permanentne pigmentacja makijaż ust',
  '/makijaz-permanentny-oczu/': 'oczy oczu eyeliner kreski zagęszczanie linii rzęs',
  '/usuwanie-makijazu-permanentnego/': 'usuwanie makijażu permanentnego stare brwi laser remover',
  '/cennik-makijaz-permanentny/': 'cena koszt makijaż permanentny brwi usta kreski usuwanie',
  '/rodo-polityka-prywatnosci-regulamin/': 'RODO cookies zgody dane osobowe',
};

export function GET() {
  const links = [
    ...serviceLinks, ...exploreLinks, ...formalLinks.filter(item => item.href.endsWith('/')),
    { label: 'Bogusława Herda · Makijaż permanentny', href: '/' },
    { label: 'Sercem Malowane', href: '/sercemmalowane/' },
    { label: 'Wydarzenia', href: '/poradnik/wydarzenia/' },
  ];
  return Response.json([
    ...links.map(({ label, href }) => ({ title:label, href, keywords:aliases[href] || '', kind:'Strona' })),
    ...articleCards.map(({ title, href, category, description, cardTitle }) => ({
      title, href, keywords:[category, cardTitle, description].join(' '), kind:'Poradnik',
    })),
  ]);
}

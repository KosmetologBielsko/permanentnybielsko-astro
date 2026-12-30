import test from 'node:test';
import assert from 'node:assert/strict';
import services from '../../scripts/pmu/visit-services.json' with { type: 'json' };
import { normalizeCollectedEvent } from '../../src/lib/analytics/collect-core';
import { defaultConsent } from '../../src/lib/analytics/consent';
import { resolvePage, withVisitCities } from '../../src/lib/analytics/page-catalog';
import { initPermanentnyAnalytics } from '../../src/lib/analytics/tracker';
import { visitSlugs } from '../../src/lib/analytics/visit-catalog.server';
import { visitServiceGroup } from '../../src/lib/analytics/visit-actions';
import type { RawClientEventInput } from '../../src/lib/analytics/types';

const regional = '/makijaz-permanentny-czechowice-dziedzice/';
const host = 'https://www.permanentnybielsko.com';
const map = 'https://www.google.com/maps/dir/?origin=private-coordinates&destination=private-address';
const book = 'https://booksy.com/booking';
const catalog = withVisitCities(visitSlugs);
const czechPages = [
  { slug: 'cesky-tesin', cta: 'cs_tesin_plan' },
  { slug: 'trinec', cta: 'cs_trinec_plan' },
  { slug: 'karvina', cta: 'cs_karvina_plan' },
].map(city => ({ ...city, path: `/cs/permanentni-make-up-${city.slug}/` }));

test('Browser and collector resolve every published regional slug, without matching other PMU pages', () => {
  for (const slug of visitSlugs) {
    const path = '/makijaz-permanentny-' + slug;
    const page = resolvePage(catalog, path + '?from=service');
    assert.equal(page.pageId, 'city:' + slug);
    assert.equal(page.pageType, 'regional');
    assert.equal(page.serviceKey, 'pmu');
    const result = normalizeCollectedEvent({
      pagePath: path, eventName: 'page_view', eventId: 'e_123456789',
      eventVersion: 1, schemaVersion: '0.2', occurredAtClient: new Date().toISOString(),
      pageViewId: 'pv_123456789', consent: { ...defaultConsent(), analytics: true }, environment: 'preview',
    });
    assert.ok(result.ok);
    assert.equal(result.event.pageId, page.pageId);
    assert.equal(result.event.pageType, page.pageType);
  }
  assert.equal(resolvePage(catalog, '/makijaz-permanentny-brwi/').pageType, 'service');
  assert.equal(resolvePage(catalog, '/makijaz-permanentny-nieznane/').pageType, 'other');
  for (const id of Object.keys(services)) assert.ok(visitServiceGroup(id));
  assert.equal(visitServiceGroup('__proto__'), undefined);
});

class MockElement {
  dataset: Record<string, string> = {};
  constructor(public href = '', public marker = '') {}
  closest(selector: string) {
    if (selector === 'a' && this.href) return this;
    if (selector === this.marker) return this;
    return null;
  }
  matches(selectors: string) { return selectors.split(', ').includes(this.marker); }
}
class MockSelect extends MockElement {
  constructor(public value: string, public id = 'zabieg') { super('', '[data-visit]'); }
}
class MockDocument extends EventTarget {
  // Node's EventTarget requires the options object to remove a capture listener.
  override removeEventListener(...[type, handler, options]: Parameters<EventTarget['removeEventListener']>) {
    super.removeEventListener(type, handler, typeof options === 'boolean' ? { capture: options } : options);
  }
}
function storage() {
  const values = new Map<string,string>();
  return {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => values.set(k, v),
    removeItem: (k: string) => values.delete(k),
  };
}

test('Regional interactions stay consent-gated, private and session-linked after navigating to pricing', async () => {
  const entries: RawClientEventInput[] = [];
  let consent = defaultConsent();
  const document = Object.assign(new MockDocument(), {
    readyState: 'complete', referrer: 'https://www.google.com/', documentElement: { scrollHeight: 9000 },
    querySelectorAll: () => [],
  });
  const sessionStorage = storage(), localStorage = storage();
  const window = Object.assign(new EventTarget(), {
    sessionStorage, localStorage, innerHeight: 800, scrollY: 0, setInterval: () => 1, clearInterval: () => {},
  });
  const location = new URL(host + regional);
  const env = {
    window, document, sessionStorage, localStorage, location, Element: MockElement, HTMLSelectElement: MockSelect,
    fetch: async (_url: string, {body}: {body: string}) => {
      entries.push(...JSON.parse(body).events);
      return new Response(null, {status: 202});
    },
  };
  const saved = new Map(Object.keys(env).map(key => [key, Object.getOwnPropertyDescriptor(globalThis,key)]));
  for (const [key,value] of Object.entries(env)) Object.defineProperty(globalThis,key,{configurable:true,value});
  const send = (name: string, node: MockElement) => {
    const event = new Event(name, {bubbles:true});
    Object.defineProperty(event,'target',{value:node});
    document.dispatchEvent(event);
  };
  const click = (href: string, marker='', kind='') => {
    const link = new MockElement(href,marker);
    if (kind) link.dataset.cityLink = kind;
    send('click',link);
  };
  const go = (path: string) => {
    location.href = host + path;
    document.referrer = host + '/';
    document.dispatchEvent(new Event('astro:page-load'));
  };
  let tracker: ReturnType<typeof initPermanentnyAnalytics> | undefined;
  try {
    tracker = initPermanentnyAnalytics({getConsent:()=>consent,pageCatalog:catalog});
    send('change',new MockSelect('cien'));
    click(book);
    await tracker.flush();
    assert.equal(entries.length,0);

    consent = {...defaultConsent(),analytics:true};
    tracker.refreshConsent();
    await Promise.resolve(); // refreshConsent has already started the initial flush.
    click(book,'.bh-cover');
    send('change',new MockSelect('private-address','start-point'));
    send('change',new MockSelect('invalid-selection'));
    send('change',new MockSelect('usta'));
    click(map,'#open-map');
    click(book);
    click('tel:+48000000000');
    go('/cennik-makijaz-permanentny/');
    click(book);
    await tracker.flush();

    assert.deepEqual(entries.filter(x=>x.eventName==='booksy_click').map(x=>x.eventProperties?.service_key),['pmu','lips','pmu']);
    assert.equal(entries.find(x=>x.eventName==='phone_click')?.eventProperties?.service_key,'lips');
    assert.deepEqual(entries.filter(x=>x.eventName==='cta_click').map(x=>x.eventProperties?.cta_id),['city_service:usta','city_map']);
    assert.equal(entries.filter(x=>x.eventName==='session_start').length,1);
    assert.equal(entries[0].eventProperties?.landing_path,regional);
    assert.equal(new Set(entries.map(x=>x.sessionId)).size,1);

    go('/');
    click(map,'a[data-map]');
    click(regional,'','plan');
    click('/makijaz-permanentny-brwi/','','plan');
    go('/kontakt/');
    click('/makijaz-permanentny-tychy/#dojazd','','list');
    go('/poradnik/makijaz-permanentny-slask/');
    click('/makijaz-permanentny-cieszyn/','.bh-city-links');
    go('/poradnik/brwi-permanentne-czechowice-dziedzice-wloski-czy-cien/');
    click(regional+'#dojazd','','guide');
    go('/makijaz-permanentny-zywiec/');
    click(map,'.mapline a');
    await tracker.flush();
    assert.equal(entries.filter(x=>x.eventName==='outbound_click').length,0);
    const ctas=entries.filter(x=>x.eventName==='cta_click');
    assert.deepEqual(ctas.slice(2).map(x=>x.eventProperties?.cta_id),[
      'city_map','city_link:czechowice-dziedzice','city_link:tychy','city_link:cieszyn','city_link:czechowice-dziedzice','city_map',
    ]);
    for (const event of ctas) assert.ok(normalizeCollectedEvent(event).ok);
    for (const cta_id of ['city_service:invalid-selection','city_link:invalid-city','city_map:private-address']) {
      const bad = normalizeCollectedEvent({...ctas[0],eventProperties:{cta_id}});
      assert.equal(bad.ok,false);
    }
    const linksToCzechPlan = ['/cs/', '/cs/kontakt/', '/cs/galeria/', '/cs/cennik-makijaz-permanentny/',
      '/cs/makijaz-permanentny-brwi/', '/cs/makijaz-permanentny-ust/', '/cs/makijaz-permanentny-oczu/'];
    for (const source of linksToCzechPlan) {
      go(source);
      for (const { path, cta } of czechPages) {
        const link = new MockElement(path + '#dojazd', '[data-analytics-cta]');
        link.dataset.analyticsCta = cta;
        send('click', link);
      }
      await tracker.flush();
      const actions = entries.filter(e => e.pagePath === source && e.eventName !== 'page_view');
      assert.deepEqual(actions.map(e => [e.eventName, e.eventProperties?.cta_id]),
        czechPages.map(({ cta }) => ['cta_click', cta]));
      for (const action of actions) assert.ok(normalizeCollectedEvent(action).ok);
    }
    for (const { path, slug } of czechPages) {
      go(path + '?odkud=private-origin#dojazd');
      send('change', new MockSelect('private-origin', 'start-point'));
      send('change', new MockSelect('usta'));
      click(map, '#open-map');
      click(book);
      click('tel:+48000000000');
      await tracker.flush();
      const actions = entries.filter(e => e.pagePath === path);
      assert.deepEqual(actions.map(e => e.eventProperties?.cta_id ?? e.eventName),
        ['page_view', 'city_service:usta', 'city_map', 'booksy_click', 'phone_click']);
      for (const action of actions) {
        const result = normalizeCollectedEvent(action);
        assert.ok(result.ok);
        assert.equal(result.event.pageId, 'city:' + slug);
        assert.equal(result.event.pageType, 'regional');
      }
    }
    assert.doesNotMatch(JSON.stringify(entries), /private-address|private-coordinates|invalid-selection|48000000000|odkud|private-origin/);
    const count = entries.length;
    consent=defaultConsent();
    tracker.refreshConsent();
    click(book);
    send('change',new MockSelect('silky'));
    await tracker.flush();
    assert.equal(entries.length,count);
  } finally {
    tracker?.destroy();
    for (const [key,descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis,key,descriptor);
      else Reflect.deleteProperty(globalThis,key);
    }
  }
});

for (const { slug, path } of czechPages) {
  test(`Czech regional page ${slug} is resolved by path, independently of legacy departure parameters`, () => {
    const viewed = resolvePage(catalog, path + '?odkud=karvina#dojazd');
    assert.equal(viewed.pageId, 'city:' + slug);
    assert.equal(viewed.pageType, 'regional');
    assert.equal(viewed.serviceKey, 'pmu');
    assert.equal(viewed.privacyClass, 'standard');
    assert.equal(viewed.path, path);
    assert.notEqual(resolvePage(catalog, `/makijaz-permanentny-${slug}/`).pageType, 'regional');
    assert.notEqual(resolvePage(catalog, path.replace('/cs/', '/en/')).pageType, 'regional');
  });
}

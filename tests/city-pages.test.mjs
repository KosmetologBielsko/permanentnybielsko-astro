/** Run node --test tests/city-pages.test.mjs from the repository root after npm run build. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { parse } from 'parse5';

const output = '.vercel/output/static';
const base = 'https://www.permanentnybielsko.com';
const read = file => readFileSync(file, 'utf8');
const data = file => JSON.parse(read('scripts/pmu/' + file));
const cities = data('visit-cities.json');
const guides = data('towns.json');
const services = data('visit-services.json');
const pathFor = c => '/makijaz-permanentny-' + c.slug + '/';
const paths = cities.map(pathFor).sort();
const slugs = cities.map(c => c.slug).sort();
const pilot = new Map([['czechowice-dziedzice', 5], ['tychy', 6], ['cieszyn', 5]]);
const options = {skip: !existsSync(join(output, 'index.html')) && 'Build the site first'};
const attr = (node, key) => node.attrs?.find(x => x.name === key)?.value;
const has = (node, key) => attr(node, key) !== undefined;
const text = node => node.value ?? node.childNodes.map(text).join('');
const tags = (nodes, tag) => nodes.filter(n => n.tagName === tag);
const links = nodes => tags(nodes, 'a').map(n => attr(n, 'href')).filter(Boolean);
function* walk(node) {
  yield node;
  for (const child of node.childNodes || []) yield* walk(child);
}
function section(nodes, id) {
  const match = nodes.filter(n => attr(n, 'id') === id);
  assert.equal(match.length, 1, 'Expected one #' + id);
  return [...walk(match[0])];
}
const cache = new Map();
function page(path) {
  if (!cache.has(path)) cache.set(path, [...walk(parse(read(join(output, path, 'index.html'))))]);
  return cache.get(path);
}

// Check local resources and fragments against real build output. Never make external requests.
function checkUrl(source, href) {
  assert.ok(href, source + ' missing URL');
  const url = new URL(href, base + source);
  if (url.origin !== base) return;
  const path = decodeURIComponent(url.pathname);
  const target = join(output, path, path.endsWith('/') ? 'index.html' : '');
  assert.ok(existsSync(target), source + ' → ' + href);
  if (url.hash && path.endsWith('/')) {
    const id = decodeURIComponent(url.hash.slice(1));
    assert.ok(page(path).some(n => attr(n, 'id') === id), source + ' → ' + href);
  }
}

test('Ten distinct Polish cities are linked from the regional hub, outside navigation', options, () => {
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(slugs.length >= 10);
  const hub = page('/poradnik/makijaz-permanentny-slask/');
  assert.deepEqual(links(hub).filter(href => paths.includes(href)).sort(), paths);
  for (const path of ['/', '/kontakt/', ...paths]) {
    const nodes = page(path);
    for (const nav of tags(nodes, 'nav')) {
      for (const href of links([...walk(nav)])) {
        assert.ok(!paths.includes(new URL(href, base).pathname), path + ' menu → ' + href);
      }
    }
    const config = JSON.parse(text(section(nodes, 'pa-rollout-config')[0]));
    assert.deepEqual(config.visitSlugs.sort(), slugs, path + ' analytics catalogue');
  }
});

for (const path of ['/', '/kontakt/']) {
  test(path + ' • departure cities match the static links and route data', options, () => {
    const nodes = page(path);
    const locations = tags(section(nodes, 'bh-origin'), 'option');
    assert.equal(new Set(locations.map(text)).size, locations.length);
    assert.ok(locations.length >= 77);
    const directory = nodes.filter(n => attr(n, 'data-city-link') === 'list');
    assert.deepEqual(directory.map(n => attr(n, 'href')).sort(), paths);
    for (const c of cities) {
      const link = directory.find(n => text(n) === c.city);
      const option = locations.find(n => attr(n, 'value') === c.city);
      assert.ok(link && option, c.city);
      assert.equal(attr(link, 'href'), pathFor(c));
      assert.equal(attr(link, 'data-origin'), c.origin);
      assert.equal(attr(option, 'data-estimate'), 'ok. ' + c.km + ' km · ' + c.mins + ' min');
      if (['kety', 'oswiecim'].includes(c.slug)) assert.equal(attr(option, 'data-province'), 'małopolskie');
    }
    for (const lang of ['en', 'cs']) {
      assert.ok(!page('/' + lang + path).some(n => has(n, 'data-city-link')));
    }
  });
}

test('Each local article links to directions on the matching city page', options, () => {
  assert.ok(guides.length >= 3);
  for (const guide of guides) {
    const path = '/poradnik/' + guide.slug + '/';
    const city = cities.find(c => c.city === guide.city);
    assert.ok(city, guide.city);
    const back = page(path).filter(n => attr(n, 'data-city-link') === 'guide');
    assert.deepEqual(back.map(n => attr(n, 'href')), [pathFor(city) + '#dojazd']);
    checkUrl(path, attr(back[0], 'href'));
  }
});

for (const c of cities) {
  const path = pathFor(c);
  const katowice = c.slug === 'katowice';
  const starts = katowice ? 10 : pilot.get(c.slug);
  test(c.city + ' • canonical URL, sitemap, main content, destinations and images', options, () => {
    const nodes = page(path);
    const canonical = tags(nodes,'link').filter(n => attr(n,'rel') === 'canonical');
    assert.deepEqual(canonical.map(n => attr(n, 'href')), [base + path]);
    assert.equal(read(join(output, 'sitemap.xml')).split('<loc>' + base + path + '</loc>').length - 1, 1);
    assert.equal(tags(nodes, 'h1').length, 1);
    assert.ok(text(tags(nodes, 'h1')[0]).includes(c.origin));
    assert.ok(!nodes.some(n => has(n, 'data-city-link')), 'No home city directory on ' + path);
    const main = [...walk(tags(nodes, 'main')[0])];
    for (const id of ['opinie-home','powrot-do-natury','prace','dojazd','kontakt']) section(main, id);
    for (const url of links(nodes)) checkUrl(path, url);
    for (const n of nodes) {
      if (has(n, 'src')) checkUrl(path, attr(n, 'src'));
      if (has(n, 'poster')) checkUrl(path, attr(n, 'poster'));
      if (has(n, 'srcset')) {
        for (const item of attr(n, 'srcset').split(',')) checkUrl(path, item.trim().split(/\s+/)[0]);
      }
    }
    const slides = main.filter(n => has(n,'data-slide')).map(n => JSON.parse(attr(n,'data-slide')));
    assert.deepEqual(slides.map(s => s.area), ['', 'brwi', 'usta', 'kreski']);
    for (const slide of slides) for (const url of [slide.src, slide.price, slide.photos]) checkUrl(path, url);
    if (katowice) {
      const photos = tags(section(main, 'dlaczego'), 'img');
      assert.equal(photos.length, 1);
      assert.match(attr(photos[0], 'src'), /wicemistrzostwo-2023/);
    }
  });

  test(c.city + ' • service options, trip planner and visible FAQ', options, () => {
    const nodes = page(path);
    const calc = nodes.find(n => has(n, 'data-visit'));
    const config = JSON.parse(attr(calc, 'data-visit'));
    const choices = tags(section(nodes, 'zabieg'), 'option');
    const keys = choices.map(n => attr(n, 'value'));
    assert.equal(keys.length, starts ? 13 : 8);
    assert.equal(new Set(keys).size, keys.length);
    assert.deepEqual(choices.filter(n => has(n, 'selected')).map(n => attr(n, 'value')), [c.svc]);
    assert.equal(Number(attr(calc, 'data-start')), c.mins);
    for (const key of keys) {
      assert.deepEqual(config.services[key], services[key]);
      checkUrl(path, services[key].url);
    }
    const faq = tags(section(nodes,'pytania'),'details');
    assert.equal(faq.length, katowice ? 8 : starts ? 7 : 3);
    if (!starts) return;
    const points = tags(section(nodes, 'start-point'), 'option');
    assert.equal(points.length, starts);
    assert.equal(config.trips.length, starts);
    for (const [i, trip] of config.trips.entries()) {
      assert.equal(attr(points[i], 'value'), String(i));
      assert.equal(text(points[i]), trip.name + ' · ' + trip.min + ' min');
      assert.ok(trip.km > 0 && trip.min > 0);
      const map = new URL(trip.map);
      assert.ok(map.searchParams.get('origin'));
      assert.match(map.searchParams.get('destination'), /Barlickiego 5\/23/);
    }
    if (katowice) return;
    const comparisons = nodes.filter(n => has(n, 'data-plan'));
    assert.deepEqual(comparisons.map(n => attr(n, 'data-plan')), [c.svc, c.comparison.alternative]);
    for (const a of comparisons) {
      assert.equal(attr(a, 'href'), '#dojazd');
      assert.ok(keys.includes(attr(a, 'data-plan')));
    }
    const schema = nodes.filter(n => attr(n,'type') === 'application/ld+json')
      .flatMap(n => JSON.parse(text(n))).find(s => s['@type'] === 'FAQPage');
    assert.deepEqual(schema.mainEntity.map(q => [q.name, q.acceptedAnswer.text]),
      faq.map(n => [text(tags([...walk(n)], 'summary')[0]), text(tags([...walk(n)], 'p')[0])]));
  });
}

const czCities = [
  { key: 'tesin', town: 'Český Těšín', origin: 'Českého Těšína', path: '/cs/permanentni-make-up-cesky-tesin/', service: 'cien', total: '3 h', gallery: 'Silky' },
  { key: 'trinec', town: 'Třinec', origin: 'Třince', path: '/cs/permanentni-make-up-trinec/', service: 'silky', total: '3 h 30 min', gallery: 'Silky' },
  { key: 'karvina', town: 'Karviná', origin: 'Karviné', path: '/cs/permanentni-make-up-karvina/', service: 'usta', total: '3 h 40 min', gallery: 'Rty' },
];
const czPaths = czCities.map(c => c.path);
const isCzechPage = href => czPaths.includes(new URL(href, base).pathname);
const clean = node => text(node).replace(/\s+/gu, ' ').replace(/ +([,.])/g, '$1').trim();
const withClass = (node, name) => (attr(node, 'class') || '').split(/\s+/).includes(name);

for (const {key, town, origin, path, service, total, gallery} of czCities) {
  test(town + ' • unique Czech URL, metadata, FAQ and internal links', options, () => {
    const url = base + path;
    const nodes = page(path);
    const sitemap = read(join(output, 'sitemap.xml'));
    assert.equal(sitemap.split('<loc>' + url + '</loc>').length - 1, 1);
    assert.equal(sitemap.split(path.slice(3)).length - 1, 1, 'No translated duplicates or query URLs');
    const index = JSON.parse(read(join(output, 'cs/szukaj.json')));
    assert.equal(index.filter(item => item.href === path).length, 1);
    assert.equal(attr(tags(nodes, 'html')[0], 'lang'), 'cs');
    assert.deepEqual(tags(nodes, 'link').filter(n => attr(n, 'rel') === 'canonical').map(n => attr(n, 'href')), [url]);
    assert.doesNotMatch(attr(nodes.find(n => attr(n, 'name') === 'robots'), 'content'), /noindex/i);
    assert.equal(tags(nodes, 'h1').length, 1);
    assert.ok(clean(tags(nodes, 'h1')[0]).includes(origin));
    assert.ok(clean(tags(nodes, 'title')[0]).includes(origin));
    assert.equal(attr(nodes.find(n => attr(n, 'property') === 'og:url'), 'content'), url);

    const faq = tags(section(nodes, 'pytania'), 'details');
    if (key === 'tesin') assert.equal(faq.length, 7);
    else assert.ok(faq.length >= 4);
    const schema = nodes.filter(n => attr(n, 'type') === 'application/ld+json')
      .flatMap(n => JSON.parse(text(n)));
    assert.equal(schema.find(s => s['@type'] === 'WebPage').url, url);
    assert.deepEqual(schema.find(s => s['@type'] === 'FAQPage').mainEntity.map(q => [q.name, q.acceptedAnswer.text]),
      faq.map(n => [clean(tags([...walk(n)], 'summary')[0]), clean(tags([...walk(n)], 'p')[0])]));
    assert.match(attr(tags(section(nodes, 'dlaczego'), 'img')[0], 'src'), /wicemistrzostwo-2023/);
    assert.equal(nodes.filter(n => has(n, 'data-slide')).length, 4);
    assert.ok(tags(section(nodes, 'powrot-do-natury'), 'source').length);
    section(nodes, 'pa-rollout-config');
    for (const href of links(nodes)) checkUrl(path, href);
  });

  test(town + ' • initial journey, treatment, price and gallery work before JavaScript', options, () => {
    const nodes = page(path);
    const cfg = JSON.parse(attr(nodes.find(n => has(n, 'data-visit')), 'data-visit'));
    const selected = id => {
      const choices = tags(section(nodes, id), 'option');
      const active = choices.filter(n => has(n, 'selected'));
      assert.ok(active.length <= 1, id + ' is a single choice');
      return attr(active[0] || choices[0], 'value');
    };
    assert.deepEqual(Object.keys(cfg.services).sort(), Object.keys(services).sort());
    assert.deepEqual(tags(section(nodes, 'zabieg'), 'option').map(n => attr(n, 'value')), Object.keys(cfg.services));
    assert.deepEqual(tags(section(nodes, 'start-point'), 'option').map(n => attr(n, 'value')), Object.keys(cfg.towns));
    assert.equal(selected('start-point'), key);
    assert.equal(selected('zabieg'), service);
    assert.equal(clean(section(nodes, 'from-name')[0]), town);
    assert.ok(clean(section(nodes, 'trasa-tytul')[0]).includes(origin));
    const map = new URL(attr(section(nodes, 'open-map')[0], 'href'));
    assert.ok(map.searchParams.get('origin').startsWith(town));
    assert.match(map.searchParams.get('destination'), /Barlickiego 5\/23/);
    assert.equal(clean(section(nodes, 'razem')[0]), total);
    for (const [id, field] of [['cena', 'price'], ['koruny', 'czk'], ['pl-name', 'pl']]) {
      assert.equal(clean(section(nodes, id)[0]), cfg.services[service][field].replace(/\s+/gu, ' '));
    }
    const tabs = nodes.find(n => withClass(n, 'cz-tabs'));
    assert.deepEqual(tags([...walk(tabs)], 'button').filter(n => attr(n, 'aria-pressed') === 'true').map(clean), [gallery]);
    for (const [k,v] of Object.entries(cfg.services)) {
      assert.equal(v.min, services[k].minutes);
      assert.equal(v.booking, services[k].booking);
      assert.equal(v.price.replace(/\s+zł$/, ''), services[k].price);
      assert.equal(v.czk.replace(/\s|Kč/g, ''), services[k].price.split('–').map(x => Math.round(Number(x) * 5.536)).join('–'));
      checkUrl(path, v.url);
    }
    for (const collection of cfg.sets) for (const image of collection.images) checkUrl(path, image);
    for (const node of tags(nodes, 'img').filter(n => has(n, 'src'))) checkUrl(path, attr(node, 'src'));
  });
}

test('Czech city pages have distinct content, linked from travel sections but not global navigation', options, () => {
  for (const extract of [
    nodes => attr(nodes.find(n => attr(n, 'name') === 'description'), 'content'),
    nodes => clean(section(nodes, 'dlaczego')[0]),
    nodes => clean(section(nodes, 'pytania')[0]),
  ]) {
    assert.equal(new Set(czPaths.map(path => extract(page(path)))).size, czPaths.length);
  }
  for (const path of [...czPaths, '/cs/', '/cs/kontakt/', '/', '/kontakt/']) {
    for (const n of page(path).filter(n => ['header', 'nav', 'footer'].includes(n.tagName))) {
      assert.ok(!links([...walk(n)]).some(isCzechPage), path);
    }
  }
  for (const path of ['/cs/', '/cs/kontakt/']) {
    const nodes = page(path);
    const plans = tags(nodes, 'a').filter(n => has(n, 'data-cz-plan'));
    assert.deepEqual(plans.map(n => attr(n, 'href')), czPaths);
    for (const [i, {key}] of czCities.entries()) {
      assert.equal(attr(plans[i], 'data-cz-plan'), key);
      assert.equal(attr(plans[i], 'data-analytics-cta'), 'cs_' + key + '_plan');
      assert.ok(!has(plans[i], 'data-city-link'));
    }
    assert.deepEqual(nodes.filter(n => has(n, 'data-cz-origin')).map(text), czCities.map(c => c.town));
  }
});

test('Changing departure updates a single plan link and never mixes Czech and Polish tracking', options, () => {
  for (const p of ['/cs/','/cs/kontakt/','/','/kontakt/']) {
    const nodes = page(p);
    const czPlans = tags(nodes, 'a').filter(n => has(n, 'data-cz-plan')).map(n => ({
      pathname: attr(n, 'href'),
      dataset: {czPlan: attr(n, 'data-cz-plan'), analyticsCta: attr(n, 'data-analytics-cta')},
    }));
    const plans = nodes.filter(n => attr(n, 'data-city-link') === 'list').map(n => ({
      textContent: text(n), href: attr(n, 'href'), dataset: {origin: attr(n, 'data-origin')},
    }));
    const block = {
      classList: {contains: () => p.endsWith('/kontakt/')},
      querySelectorAll: selector => selector === 'a[data-cz-plan]' ? czPlans : plans,
    };
    const visible = new Set();
    const plan = {
      dataset: {}, remove(){ visible.delete(this); },
      removeAttribute(name){ delete this.dataset[name === 'data-city-link' ? 'cityLink' : 'analyticsCta']; },
    };
    const map = {dataset: {map: 'https://www.google.com/maps/dir/'}, before: a => visible.add(a)};
    const wrapper = {closest: () => block, querySelector: s => s === '[data-map]' ? map : {}};
    const field = Object.assign(new EventTarget(), {closest: () => wrapper});
    const select = town => {
      const option = tags(section(nodes, 'bh-origin'), 'option').find(n => attr(n, 'value') === town);
      assert.ok(option, town);
      field.value = town;
      field.selectedOptions = [{dataset: {czOrigin: attr(option, 'data-cz-origin'), estimate: attr(option, 'data-estimate')}}];
      field.dispatchEvent(new Event('change'));
    };
    const window = new EventTarget();
    const document = {getElementById: () => field, querySelector: () => null, createElement: () => plan};
    select('Katowice');
    runInNewContext(read('scripts/pmu/route.js'), {window,document,URL});
    if (p.startsWith('/cs/')) {
      for (const {key, town, path} of czCities) {
        select(town);
        window.dispatchEvent(new Event('pageshow'));
        assert.equal(visible.size, 1);
        assert.equal(plan.href, path + '#dojazd');
        assert.deepEqual(plan.dataset, {analyticsCta: 'cs_' + key + '_plan'});
        assert.equal(new URL(map.href).searchParams.get('origin'), town + ', Česko');
        select('Katowice');
        assert.equal(visible.size, 0);
        assert.ok(!plan.dataset.analyticsCta);
      }
    } else {
      assert.equal(visible.size, 1);
      assert.equal(plan.href, '/makijaz-permanentny-katowice/' + (p === '/' ? '' : '#dojazd'));
      assert.deepEqual(plan.dataset, {cityLink:'plan'});
      assert.equal(czPlans.length, 0);
      assert.ok(!nodes.some(n => /^cs_.*_plan$/.test(attr(n, 'data-analytics-cta'))));
    }
  }
});

test('Czech contextual visit links are crawlable, tracked, correctly placed and outside the menu', options, () => {
  const sources = [
    ['cennik-makijaz-permanentny', 'pmu-price-catalog-note'],
    ['galeria', 'pmu-gallery-decision'],
    ['makijaz-permanentny-brwi', 'pmu-landing-booking'],
    ['makijaz-permanentny-ust', 'pmu-landing-booking'],
    ['makijaz-permanentny-oczu', 'pmu-landing-booking'],
  ];
  for (const [slug, location] of sources) {
    const source = '/cs/' + slug + '/';
    const nodes = page(source);
    const targets = tags(nodes, 'a').filter(n => attr(n, 'href') && isCzechPage(attr(n, 'href')));
    assert.equal(targets.length, czCities.length, source);
    const block = targets[0].parentNode;
    assert.ok(withClass(block, 'cz-route'));
    for (const {key, town, path} of czCities) {
      const link = targets.find(n => attr(n, 'href') === path + '#dojazd');
      assert.ok(link && link.parentNode === block && withClass(link, 'cz-go'), source + ' → ' + path);
      assert.equal(clean(link), town);
      assert.equal(attr(link, 'data-analytics-cta'), 'cs_' + key + '_plan');
      assert.doesNotMatch(attr(link, 'rel') || '', /nofollow/);
      checkUrl(source, attr(link, 'href'));
    }
    const siblings = block.parentNode.childNodes.filter(n => n.tagName);
    const neighbor = siblings[siblings.indexOf(block) + (location === 'pmu-price-catalog-note' ? -1 : 1)];
    assert.ok(withClass(neighbor, location));
    if (location === 'pmu-landing-booking') {
      assert.ok(links([...walk(block)]).includes('/cs/poradnik/makijaz-permanentny-slask/'));
    }
    const styles = tags(nodes, 'link').filter(n => attr(n, 'href')?.includes('visit-czech-links.'));
    assert.equal(styles.length, 1);
    checkUrl(source, attr(styles[0], 'href'));
    for (const n of nodes.filter(n => ['header', 'nav', 'footer', 'dialog'].includes(n.tagName))) {
      assert.ok(![...walk(n)].includes(block));
    }
    for (const prefix of ['/', '/en/']) {
      assert.ok(!links(page(prefix + slug + '/')).some(isCzechPage));
    }
  }
});

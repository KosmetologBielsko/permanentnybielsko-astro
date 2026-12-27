/** Run node --test tests/pmu-regression.test.mjs after npm run build to check the rendered variants too. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { parse } from 'parse5';

const read = file => readFileSync(file, 'utf8');
const output = '.vercel/output/static';
const attr = (node, key) => node.attrs?.find(x => x.name === key)?.value;
const has = (node, key) => attr(node, key) !== undefined;
function* walk(node) {
  yield node;
  for (const child of node.childNodes || []) yield* walk(child);
}

test('Both old offer paths have a permanent redirect to an existing page', () => {
  const { redirects } = JSON.parse(read('vercel.json'));
  for (const path of ['/oferta', '/oferta/']) {
    const rules = redirects.filter(rule => rule.source === path);
    assert.equal(rules.length, 1);
    assert.equal(rules[0].permanent, true);
    assert.equal(rules[0].destination, '/makijaz-permanentny-bielsko/');
    assert.ok(existsSync('src/pages/makijaz-permanentny-bielsko.astro'));
  }
});

for (const lang of ['pl', 'en', 'cs']) {
  const prefix = lang === 'pl' ? '' : lang;
  const page = path => [...walk(parse(read(join(output, prefix, path, 'index.html'))))];
  const options = { skip: !existsSync(join(output, 'index.html')) && 'Build the site first' };
  test(lang + ' • Gallery links are available before interaction', options, () => {
    for (const path of ['galeria', 'makijaz-permanentny-oczu', 'makijaz-permanentny-ust', 'makijaz-permanentny-brwi']) {
      const nodes = page(path);
      for (const key of ['original', 'service']) {
        const link = nodes.find(n => has(n, 'data-pmu-dialog-' + key));
        assert.ok(link && attr(link, 'href')?.startsWith('/'), path + ' • ' + key);
      }
    }
  });
  test(lang + ' • Article metadata agrees with the visible update date', options, () => {
    for (const slug of ['kreska-permanentna-cena', 'skutki-uboczne-makijazu-permanentnego-brwi']) {
      const nodes = page('poradnik/' + slug);
      const dates = nodes.filter(n => n.tagName === 'time' && has(n, 'data-guide-updated'));
      assert.equal(dates.length, 1, slug);
      const iso = attr(dates[0], 'datetime');
      const ld = nodes.filter(n => attr(n, 'type') === 'application/ld+json')
        .flatMap(n => JSON.parse(n.childNodes[0].value));
      const article = ld.find(x => ['Article', 'BlogPosting'].includes(x['@type']));
      assert.ok(article && article.dateModified === iso, slug);
      const locale = {pl:'pl-PL', en:'en-GB', cs:'cs-CZ'}[lang];
      const format = attr(dates[0], 'data-guide-updated') === 'long' ? {dateStyle:'long'} : {};
      const label = new Date(iso).toLocaleDateString(locale, {...format, timeZone:'UTC'});
      assert.equal(dates[0].childNodes[0].value, label, slug);
    }
  });
}

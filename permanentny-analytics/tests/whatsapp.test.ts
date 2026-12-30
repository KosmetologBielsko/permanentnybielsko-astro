import test from 'node:test';
import assert from 'node:assert/strict';
import { event } from './fixtures';
import { normalizeCollectedEvent } from '../../src/lib/analytics/collect-core';
import { whatsappContact } from '../../src/lib/analytics/whatsapp';

test('WhatsApp collector keeps only the placement and known service, never private content', () => {
  for (const placement of ['floating','hero','guide','library','contact','gallery']) {
    const data = normalizeCollectedEvent(event({
      eventName:'whatsapp_click', pagePath:'/en/makijaz-permanentny-brwi/?text=secret',
      eventProperties:{ placement, service_key:'brows', phone:'secret', link_url:'secret', asset_id:'secret', text:'secret', cta_id:'secret' },
    }));
    assert.ok(data.ok);
    assert.deepEqual(data.event.eventProperties, { cta_id:'whatsapp', placement, service_key:'brows', is_cta:true });
    assert.equal(data.event.pageType,'service');
    assert.equal(data.event.pagePath,'/en/makijaz-permanentny-brwi/');
    assert.ok(!JSON.stringify(data.event).includes('secret'));
  }
  const bad = normalizeCollectedEvent(event({eventName:'whatsapp_click',eventProperties:{placement:'not-a-widget'}}));
  assert.equal(bad.ok,false);
  const unknown = normalizeCollectedEvent(event({eventName:'whatsapp_click',eventProperties:{placement:'floating',service_key:'secret'}}));
  assert.ok(unknown.ok);
  assert.equal(unknown.event.eventProperties?.service_key,'pmu');
});

test('Sensitive WhatsApp clicks carry neither identity nor details, also in translated guides', () => {
  for (const prefix of ['', '/cs', '/en']) {
    const data=normalizeCollectedEvent(event({
      eventName:'whatsapp_click', pagePath:prefix+'/poradnik/makijaz-permanentny-na-bliznie/',
      eventProperties:{placement:'guide',service_key:'brows'},
    }));
    assert.ok(data.ok);
    assert.equal(data.event.privacyScope,'aggregate_only');
    assert.deepEqual(data.event.eventProperties,{});
    assert.equal(data.event.sessionId,null);
    assert.equal(data.event.visitorId,null);
  }
});

test('Only the salon WhatsApp destination can produce a contact event', () => {
  for (const url of ['https://wa.me/000','http://wa.me/48730900125','https://wa.me.other.invalid/48730900125','https://wa.me:8080/48730900125','https://dummy@wa.me/48730900125']) {
    assert.equal(whatsappContact(new URL(url) as unknown as HTMLAnchorElement),null);
  }
});

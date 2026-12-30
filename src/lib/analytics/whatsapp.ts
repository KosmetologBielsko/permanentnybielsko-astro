// Keep the outbound query, phone number, gallery choices and message out of analytics.
const services = new Set(['pmu','brows','lips','eyes','removal','training','cosmetology']);
const slots = new Set(['hero','floating','contact','guide','library','gallery']);
const topics = new Map([['brwi','brows'], ['usta','lips'], ['kreski','eyes']]);

export function whatsAppProperties(placement: unknown, service: unknown) {
  if (typeof placement !== 'string' || !slots.has(placement)) return null;
  return {
    cta_id: 'whatsapp', placement, is_cta: true,
    service_key: typeof service === 'string' && services.has(service) ? service : 'pmu',
  };
}

export function whatsappContact(anchor: HTMLAnchorElement, service?: string | null) {
  if (anchor.origin !== 'https://wa.me' || anchor.username || anchor.password ||
      anchor.pathname !== '/48730900125') return null;
  const placement = anchor.matches('.bh-wa-float') ? 'floating'
    : anchor.matches('[data-wa-placement="gallery"]') ? 'gallery'
    : anchor.matches('.pmu-contact-secondary') ? 'contact'
    : anchor.matches('[data-guide-wa]') ? 'guide'
    : anchor.matches('.askmore') ? 'library'
    : anchor.matches('.bh-whatsapp') ? 'hero' : null;
  if (!placement) return null;
  // Read only the active predefined topic. Never inspect a free-text query or photo ID.
  const active = (placement === 'library' || placement === 'floating')
    ? document.querySelector<HTMLElement>('#pytania [data-group][aria-pressed="true"]') : null;
  const topic = active ? active.dataset.group : document.querySelector<HTMLElement>('main .bh-cover')?.dataset.area;
  return whatsAppProperties(placement, topics.get(topic?.toLowerCase() ?? '') ?? service);
}

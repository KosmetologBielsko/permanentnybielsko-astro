import { ANALYTICS_CONFIG } from './config';
import { resolvePage, type PageCatalog } from './page-catalog';
import { collectorPageCatalog } from './visit-catalog.server';
import { visitServiceGroup } from './visit-actions';
import { acquisitionSource, classifyAttributionContext } from './source-context';
import type { NormalizedEvent, RawClientEventInput } from './types';
import { whatsAppProperties } from './whatsapp';
import { validateClientEvent } from './validation';
import { isSameSiteHost } from './url-sanitize';

export type NormalizeResult =
  | { ok: true; event: NormalizedEvent }
  | { ok: false; errors: string[] };

function sensitiveProperties(event: RawClientEventInput): Record<string, unknown> {
  // Sensitive URLs may be counted in aggregate, but no cross-page identity/profile is retained.
  // Only performance measurements keep minimal numeric properties.
  if (event.eventName !== 'web_vital') return {};
  const p = event.eventProperties ?? {};
  return {
    ...(typeof p.metric === 'string' ? { metric: p.metric } : {}),
    ...(typeof p.value === 'number' ? { value: p.value } : {}),
    ...(typeof p.rating === 'string' ? { rating: p.rating } : {}),
  };
}

export function normalizeCollectedEvent(
  raw: unknown,
  catalog: PageCatalog = collectorPageCatalog,
  now = new Date(),
): NormalizeResult {
  const validation = validateClientEvent(raw, now.getTime());
  if (!validation.ok || !validation.sanitized) {
    return { ok: false, errors: validation.errors };
  }

  const input = validation.sanitized;
  if (input.attributionContext?.referrerHost && isSameSiteHost(input.attributionContext.referrerHost, ANALYTICS_CONFIG.siteHostname)) {
    input.attributionContext.referrerHost = null;
    input.attributionContext.referrerPath = null;
  }
  const targetPath = input.eventProperties?.target_path;
  if (typeof targetPath === 'string' && resolvePage(catalog, targetPath).privacyClass === 'sensitive') {
    input.eventProperties = {};
  }
  const page = resolvePage(catalog, input.pagePath);
  const sensitive = page.privacyClass === 'sensitive';
  if (input.eventName === 'whatsapp_click') {
    // Source is attributed via the existing session, never via a destination link.
    input.attributionContext = null;
    const props = whatsAppProperties(input.eventProperties?.placement, input.eventProperties?.service_key);
    if (!props && !sensitive) return { ok: false, errors: ['invalid_whatsapp_slot'] };
    input.eventProperties = sensitive ? {} : props!;
  }
  const cta = input.eventProperties?.cta_id;
  if (!sensitive && input.eventName === 'cta_click' && typeof cta === 'string' && cta.startsWith('city_')) {
    // Reconstruct regional properties from exact codes. Never persist free-form
    // travel input, a map URL, coordinates, or labels from the dropdown.
    const props = input.eventProperties!;
    const planner = page.pageType === 'home' || page.pageType === 'contact';
    const key = cta.slice('city_service:'.length);
    const group = cta.startsWith('city_service:') && visitServiceGroup(key);
    if (group && page.pageType === 'regional') {
      input.eventProperties = { cta_id: cta, placement: 'section:dojazd', service_key: group, is_cta: true };
    } else if (cta === 'city_map' && (planner || page.pageType === 'regional')) {
      const placement = page.pageType === 'home' ? 'section:pmu-slask'
        : page.pageType === 'contact' ? 'section:przyjazd' : 'section:dojazd';
      input.eventProperties = { cta_id: cta, placement, is_cta: true };
    } else if (cta.startsWith('city_link:') && (planner || page.pageType === 'guide')) {
      const slug = cta.slice('city_link:'.length);
      const target = catalog.byPath.get(`/makijaz-permanentny-${slug}/`);
      const slots = planner ? [`${page.pageType}:plan`, `${page.pageType}:list`] : ['guide:hub', 'guide:local'];
      if (target?.pageType !== 'regional' || typeof props.placement !== 'string' || !slots.includes(props.placement)) {
        return { ok: false, errors: ['invalid_city_link'] };
      }
      input.eventProperties = { cta_id: cta, placement: props.placement, is_cta: true };
    } else {
      return { ok: false, errors: ['invalid_city_action'] };
    }
  }

  let source = null;
  let medium = null;
  let channelGroup = null;
  let campaign = null;
  let sourceClassifierVersion = null;

  if (!sensitive && input.attributionContext && (input.eventName === 'session_start' || input.eventName === 'attribution_touch')) {
    const classified =
      input.eventName === 'session_start'
        ? acquisitionSource(input.attributionContext, ANALYTICS_CONFIG.siteHostname)
        : classifyAttributionContext(input.attributionContext, ANALYTICS_CONFIG.siteHostname);
    source = classified.source;
    medium = classified.medium;
    channelGroup = classified.channelGroup;
    campaign = classified.campaign;
    sourceClassifierVersion = classified.classifierVersion;
  }

  const event: NormalizedEvent = {
    ...input,
    visitorId: sensitive ? null : input.visitorId ?? null,
    sessionId: sensitive ? null : input.sessionId ?? null,
    // pageViewId intentionally stays: it is ephemeral and is needed only for within-page
    // semantic deduplication. It never links the sensitive page to a visitor/session.
    pageViewId: input.pageViewId!,
    tabId: sensitive ? null : input.tabId ?? null,
    attributionContext: sensitive ? null : input.attributionContext ?? null,
    eventProperties: sensitive ? sensitiveProperties(input) : input.eventProperties ?? {},
    receivedAtServer: now.toISOString(),
    eventSource: 'client',
    pageId: page.pageId,
    pageType: page.pageType,
    serviceKey: sensitive ? null : page.serviceKey ?? null,
    privacyScope: sensitive ? 'aggregate_only' : 'pseudonymous',
    source,
    medium,
    channelGroup,
    campaign,
    sourceClassifierVersion,
    collectorVersion: ANALYTICS_CONFIG.collectorVersion,
    receivedValid: true,
    validationErrorCode: null,
  };

  return { ok: true, event };
}

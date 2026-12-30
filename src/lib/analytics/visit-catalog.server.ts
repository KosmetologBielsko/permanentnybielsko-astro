// The collector and the Astro template share the page generator's registry.
// Only the approved slugs are embedded in the client configuration.
import cities from '../../../scripts/pmu/visit-cities.json' with { type: 'json' };
import { withVisitCities } from './page-catalog';

export const visitSlugs = cities.map(({ slug }) => slug).filter(slug => /^[a-z]+(?:-[a-z]+)*$/.test(slug));
export const collectorPageCatalog = withVisitCities(visitSlugs);

import type services from '../../../scripts/pmu/visit-services.json';

// Keep the full service records (prices and copy) out of the browser bundle.
const serviceGroups = {
  silky: 'brows', cien: 'brows', hybryda: 'brows', odswbrwi: 'brows',
  usta: 'lips', odswusta: 'lips',
  rzesy: 'eyes', dekoracyjna: 'eyes', dolna: 'eyes', odswoczy: 'eyes',
  usuwanie: 'removal', remover: 'removal', konsultacja: 'pmu',
} as const satisfies Record<keyof typeof services, string>;

export function visitServiceGroup(value: string) {
  return Object.hasOwn(serviceGroups, value)
    ? serviceGroups[value as keyof typeof serviceGroups]
    : undefined;
}

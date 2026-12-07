/** Resolve UI route IDs to the backend's existing, corpus-stable IDs.
 * Reading-only legacy themes have no safe physical-location mapping.
 */
export type BackendLocation = { areaId: string; locationId: string };
const destinations: Record<string, Record<string, string>> = {
  longmen: { fengxian: 'fengxian', binyang: 'binyang', lianhua: 'lotus', lotus: 'lotus', reading: 'binyang' },
  museum: { murals: 'murals', jingling: 'jingling', buqianqiu: 'buqianqiu', 'bu-qianqiu': 'buqianqiu' },
  temple: { gate: 'gate', forecourt: 'forecourt', exchange: 'exchange' },
  mountain: { summit: 'summit', gallery: 'gallery', 'ten-mile': 'gallery', 'laozi-plaza': 'laozi-plaza' },
};
export function backendLocation(areaId: string, stopId: string): BackendLocation | null {
  if (!Object.hasOwn(destinations, areaId)) return null;
  const area = destinations[areaId];
  if (!Object.hasOwn(area, stopId)) return null;
  return { areaId, locationId: area[stopId] };
}

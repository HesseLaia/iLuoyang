const immersiveDestinations: Record<string, Record<string, string>> = {
  longmen: { fengxian: 'longmen', binyang: 'longmen-binyang', lianhua: 'longmen-lianhua' },
  museum: { murals: 'museum', jingling: 'museum-jingling', 'bu-qianqiu': 'museum-bu-qianqiu' },
  temple: { gate: 'temple-gate', forecourt: 'temple-forecourt', exchange: 'temple' },
  mountain: { summit: 'mountain', 'ten-mile': 'mountain-ten-mile', 'laozi-plaza': 'mountain-laozi-plaza' },
};

/** Resolve both area and topic so scenes within one area remain distinct. */
export function immersiveGuideKey(placeId: string, stopId: string): string | null {
  if (placeId === 'longmen' && stopId === 'lotus') stopId = 'lianhua';
  if (placeId === 'longmen' && stopId === 'reading') return 'longmen-binyang';
  if (!Object.hasOwn(immersiveDestinations, placeId)) return null;
  const stops = immersiveDestinations[placeId];
  return Object.hasOwn(stops, stopId) ? stops[stopId] : null;
}

/** The Empress study belongs to Binyang; keep legacy reading URLs usable. */
export function immersiveSceneId(placeId: string, stopId: string, sceneId = ''): string {
  return placeId === 'longmen' && (stopId === 'reading' || (stopId === 'binyang' && sceneId === 'empress')) ? 'empress' : '';
}

export function guideMode(placeId: string, stopId: string): 'immersive' | 'reading' {
  return immersiveGuideKey(placeId, stopId) === null ? 'reading' : 'immersive';
}

/** Keep the accepted Fengxian URL and preserve topic parameters elsewhere. */
export function guideHref(placeId: string, stopId: string): string {
  if (placeId === 'longmen' && stopId === 'reading') return '/immersive/?place=longmen&stop=binyang&scene=empress';
  const params = new URLSearchParams({ place: placeId, stop: stopId });
  if (guideMode(placeId, stopId) === 'immersive') return placeId === 'longmen' && stopId === 'fengxian' ? '/immersive/' : `/immersive/?${params}`;
  return `/explore/?${params}`;
}

export function homeHref(placeId?: string): string {
  return placeId ? `/?${new URLSearchParams({ area: placeId })}` : '/';
}

export const areaNotes: Record<string, { line: string; poem: string; tint: string }> = {
  longmen: { line: '在石壁上，读一场千年的对话。', poem: '石上千年', tint: '#ded1b9' },
  museum: { line: '向地下走去，遇见古人的生活。', poem: '地下春秋', tint: '#d9cbbd' },
  temple: { line: '沿着院落，听文化相遇的回声。', poem: '古寺清音', tint: '#e0dfcd' },
  mountain: { line: '在山与云之间，留一段慢时光。', poem: '云间寻道', tint: '#d2dbd0' },
};

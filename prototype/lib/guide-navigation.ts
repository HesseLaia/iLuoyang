export function guideMode(placeId: string, stopId: string): 'immersive' | 'reading' {
  const representatives: Record<string, string> = { longmen: 'fengxian', museum: 'murals', temple: 'exchange', mountain: 'summit' };
  return Object.hasOwn(representatives, placeId) && representatives[placeId] === stopId ? 'immersive' : 'reading';
}

/** Every entry has a real destination; other topics never reuse Fengxian's scene. */
export function guideHref(placeId: string, stopId: string): string {
  if (guideMode(placeId, stopId) === 'immersive') return placeId === 'longmen' ? '/immersive/' : `/immersive/?${new URLSearchParams({ place: placeId, stop: stopId })}`;
  return `/explore/?${new URLSearchParams({ place: placeId, stop: stopId })}`;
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

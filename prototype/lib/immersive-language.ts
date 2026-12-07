import dictionary from './immersive-en.json';
import { museumEnglish } from './museum-extra-guides';
import { laojunEnglish } from './laojun-guides';
import { templeEnglish } from './temple-guides';
import type { ImmersiveGuide } from './immersive-guides';
export type Language = 'zh' | 'en';
export const LANGUAGE_KEY = 'iluoyang-language';
export function translate(text: string, language: Language): string {
  return language === 'en' ? templeEnglish[text] ?? laojunEnglish[text] ?? museumEnglish[text] ?? (dictionary as Record<string, string>)[text] ?? text : text;
}
// Clone only textual fields. IDs, image paths, coordinates and camera settings stay unchanged.
export function localizeGuide(guide: ImmersiveGuide, language: Language): ImmersiveGuide {
  if (language === 'zh') return guide;
  function localize(value: unknown): unknown {
    if (typeof value === 'string') return translate(value, language);
    if (Array.isArray(value)) return value.map(localize);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key,item]) => [key,localize(item)]));
    return value;
  }
  const translated = localize(guide) as ImmersiveGuide;
  translated.scenes.forEach((scene,index) => {
    scene.points.forEach((point,pointIndex) => {
      const original = guide.scenes[index].points[pointIndex];
      point.body = original.bodyEn ?? translate(original.body, language);
      point.media?.forEach((media,mediaIndex) => { media.alt = original.media?.[mediaIndex].altEn ?? media.alt; });
    });
  });
  return translated;
}

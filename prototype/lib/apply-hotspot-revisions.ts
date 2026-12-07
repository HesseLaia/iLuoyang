import revisions from './hotspot-revisions.json';
import photographs from './hotspot-media.json';
import { museumEnglish } from './museum-extra-guides';
import { templeEnglish } from './temple-guides';
import { laojunEnglish } from './laojun-guides';
import type { ImmersiveGuide, Point } from './immersive-guides';

type PhotoAsset = {
  image: string; altZh: string; altEn: string;
  captionZh: string; captionEn: string; creditZh: string; creditEn: string;
  url: string; crop?: NonNullable<Point['media']>[number]['crop'];
};
const photoCatalogue: Record<string, PhotoAsset> = photographs;

// Only point collections change here. The Bu Qianqiu image correction is the
// explicit exception approved after its previous photograph could not be identified.
export function applyHotspotRevisions(guides: Record<string, ImmersiveGuide>) {
  const wording = (zh: string, en: string, dictionary: Record<string, string>) => {
    dictionary[zh] = en;
    return zh;
  };
  const scenes = new Map<string, Point[]>();
  for (const revision of revisions) {
    const guide = guides[revision.guide];
    const dictionary = guide.placeId === 'museum' ? museumEnglish : guide.placeId === 'temple' ? templeEnglish : laojunEnglish;
    const text = (zh: string, en: string) => wording(zh, en, dictionary);
    const photo = revision.image ? photoCatalogue[revision.image] : undefined;
    const point: Point = {
      id: revision.id, x: revision.x, y: revision.y,
      title: text(revision.titleZh, revision.titleEn), en: revision.titleEn,
      note: text(revision.noteZh, revision.noteEn),
      body: revision.bodyZh, bodyEn: revision.bodyEn, look: '', question: '',
      sources: revision.sources.map(source => ({ title: text(source.titleZh, source.titleEn), url: source.url })),
      ...(photo ? { media: [{
        image: photo.image, alt: photo.altZh, altEn: photo.altEn,
        caption: text(photo.captionZh, photo.captionEn),
        credit: text(photo.creditZh, photo.creditEn),
        url: photo.url,
        ...(photo.crop ? { crop: photo.crop } : {}),
      }] } : {}),
    };
    const key = `${revision.guide}/${revision.scene}`;
    if (!scenes.has(key)) scenes.set(key, []);
    scenes.get(key)!.push(point);
  }
  for (const [key, points] of scenes) {
    const [guideId, sceneIndex] = key.split('/');
    guides[guideId].scenes[Number(sceneIndex)].points = points;
  }
  // The user requested the original immersive background back. Its tomb
  // attribution remains unresolved; interpretation uses separate cited evidence.
  const detail = guides['museum-bu-qianqiu'].scenes[0];
  const text = (zh: string, en: string) => wording(zh, en, museumEnglish);
  guides['museum-bu-qianqiu'].line = text('从日月与神话形象，认识汉墓壁画的天界主题。', 'Celestial bodies and mythical figures introduce the heavenly realm in Han tomb painting.');
  detail.image = '/scenes/museum/bu-mural-user.jpg';
  detail.title = text('卜千秋墓 · 天界图专题', 'Bu Qianqiu Tomb · Celestial Imagery');
  detail.short = text('壁画主题', 'Mural Themes');
  detail.alt = text('用户提供的汉墓壁画主题背景，具体墓葬归属待核实', 'User-supplied Han mural background; its specific tomb attribution remains unverified');
  detail.credit = text('用户提供的壁画主题背景 · 所属墓葬待核实', 'User-supplied mural background · Tomb attribution unverified');
  detail.notice = text('保留原有壁画背景。卜千秋墓讲解以馆方资料及另附图片为依据，背景人物身份不作确定指认。', 'The original mural background is retained. Bu Qianqiu interpretation relies on museum records and separately labelled images; figures in the background are not given definite identities.');
}

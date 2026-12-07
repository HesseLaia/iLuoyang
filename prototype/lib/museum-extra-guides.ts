import type { ImmersiveGuide, Point } from './immersive-guides';

type Localized = readonly [chinese: string, english: string];
export const museumEnglish: Record<string, string> = {};

function wording([chinese, english]: Localized): string {
  museumEnglish[chinese] = english;
  return chinese;
}

function reference(title: Localized, url: string) {
  return { title: wording(title), url };
}

const jinglingSource = reference(['洛阳古墓博物馆 · 北魏宣武帝景陵', 'Luoyang Ancient Tombs Museum · Jingling'], 'https://www.gumumuseum.com/about');
const excavation = reference(['洛阳古墓博物馆 · 建馆与景陵发掘记录', 'Museum history · The Jingling excavation'], 'https://www.gumumuseum.com/detail/294');
const museumOverview = reference(['洛阳市人民政府 · 古墓博物馆展区介绍', 'Luoyang Municipal Government · Museum exhibitions'], 'https://www.ly.gov.cn/public-jc/2024/06-13/6103.html');
const buSource = reference(['洛阳古墓博物馆 · 西汉卜千秋壁画墓', 'Luoyang Ancient Tombs Museum · Bu Qianqiu Mural Tomb'], 'https://www.gumumuseum.com/relic/186');
const moonSource = reference(['洛阳古墓博物馆 · 汉墓壁画中的月亮', 'Luoyang Ancient Tombs Museum · The moon in Han tomb murals'], 'https://www.gumumuseum.com/detail/288');
const figuresSource = reference(['洛阳古墓博物馆 · 壁画中的女性形象', 'Luoyang Ancient Tombs Museum · Women in tomb paintings'], 'https://www.gumumuseum.com/detail/262');
const chamberPhoto = reference(['景陵墓室实拍 · Gary Todd，CC0', 'Jingling inner chamber photograph · Gary Todd, CC0'], 'https://commons.wikimedia.org/wiki/File:Northern_Wei_Tomb_of_Emperor_Xuanwu,_499-515_AD_(07)_-_Inner_Chamber.jpg');
const fuxiPhoto = reference(['卜千秋墓壁画 · 伏羲局部照片', 'Bu Qianqiu tomb mural · Photograph of the Fuxi detail'], 'https://commons.wikimedia.org/wiki/File:Fuxi.jpg');
const muralOverview = reference(['卜千秋墓顶脊壁画 · 升仙图全卷资料', 'Bu Qianqiu tomb · Full ceiling mural reference'], 'https://artsandculture.google.com/asset/ascent-to-immortality-ceiling-mural-of-bu-qianqiu-tomb-unknown/IQGGLEpGUfqBag');

function hotspot(id: string, x: number, y: number, title: Localized, note: Localized, body: Localized, sources: NonNullable<Point['sources']>): Point {
  return {
    id, x, y, title: wording(title), en: title[1],
    note: wording(note), body: body[0], bodyEn: body[1],
    sources, look: '', question: '',
  };
}

export const museumExtraGuides: Record<string, ImmersiveGuide> = {
  'museum-jingling': {
    placeId: 'museum', stopId: 'jingling',
    title: wording(['北魏宣武帝景陵地宫', 'Jingling Underground Palace of Emperor Xuanwu']),
    kicker: 'JINGLING / A NORTHERN WEI IMPERIAL TOMB',
    motto: wording(['邙山之下', 'Beneath Mount Mang']),
    line: wording(['从地表陵冢走向地下空间，了解景陵如何被辨识。', 'From the burial mound to the underground space, discover how Jingling was identified.']),
    source: jinglingSource,
    scenes: [{
      title: wording(['景陵 · 地面入口', 'Jingling · Entrance']),
      short: wording(['景陵入口', 'Entrance']),
      image: '/scenes/museum/jingling-entrance-enhanced.png',
      alt: wording(['景陵地面入口实拍', 'Photograph of the Jingling entrance']),
      credit: wording(['景陵入口实拍 · 用户提供，AI 清晰度增强', 'Jingling entrance photograph · User supplied, AI enhanced']),
      initial: { x: .5, y: .5, zoom: 1.04 }, minZoom: 1.02, maxZoom: 1.42,
      points: [hotspot('entrance', .50, .51, ['景陵入口', 'Jingling Entrance'], ['从地面入口走向地宫', 'From the entrance to the chamber'], [
        '这里是景陵在地面的入口。切换到地宫总览，可以继续观察墓室。',
        'This is the above-ground entrance to Jingling. Switch to the underground overview to explore the chamber.',
      ], [jinglingSource])],
    }, {
      title: wording(['景陵 · 地下空间', 'Jingling · The Underground Space']),
      short: wording(['地宫总览', 'Underground Overview']),
      image: '/scenes/museum/jingling-warm-art-v1.png',
      alt: wording(['依据景陵墓室实拍生成的暖色艺术化场景，非考古复原', 'Warm AI artistic interpretation based on the Jingling chamber photograph; not an archaeological reconstruction']),
      credit: wording(['AI 艺术化场景 · 参考 Gary Todd 实拍（CC0） · 非考古复原', 'AI artistic interpretation · Reference photography: Gary Todd (CC0) · Not an archaeological reconstruction']),
      notice: wording(['AI 艺术化场景，非考古复原；讲解面板保留真实照片。', 'AI artistic interpretation, not an archaeological reconstruction. Original photographs remain in the story panels.']),
      initial: { x: .5, y: .46, zoom: 1.10 }, minZoom: 1.02, maxZoom: 1.42,
      points: [
        hotspot('mound', .30, .48, ['地表陵冢', 'The Burial Mound'], ['从地上的大冢进入景陵的故事', 'Begin with the large mound above ground'], [
          '景陵位于博物馆西侧。认识这处遗址，可以先把地表的陵冢和下方的遗存放在一起理解。地上的大冢提供了辨认陵址的线索，地下空间则是考古发掘和展陈解释关注的部分。',
          'Jingling lies on the west side of the museum. Consider the mound above ground and the remains below together. The mound provides a clue to the mausoleum’s location, while the underground remains are studied through excavation and interpreted in the museum.',
        ], [jinglingSource]),
        hotspot('identification', .49, .47, ['发掘与辨识', 'Excavation and Identification'], ['1991 年的抢救性发掘', 'The 1991 rescue excavation'], [
          '1991 年，洛阳古墓博物馆和中国社会科学院考古研究所的考古人员对馆西的大冢开展抢救性发掘，确认这里是北魏宣武帝的景陵。主画面是墓室内景实拍，陵址的辨识过程可对照馆方发掘记录。',
          'In 1991, archaeologists from the museum and the Institute of Archaeology of the Chinese Academy of Social Sciences carried out a rescue excavation and identified the mound as the mausoleum of Emperor Xuanwu of the Northern Wei. The main view shows the inner chamber. The museum’s excavation record documents its identification.',
        ], [excavation, chamberPhoto]),
        hotspot('exhibition', .70, .49, ['帝陵展区', 'The Imperial Mausoleum Exhibition'], ['把景陵放回古墓博物馆的展陈中', 'Place Jingling in the context of the museum'], [
          '景陵构成博物馆北魏帝王陵展区的重要部分。与馆内集中陈列的历代墓葬相比，这里从一处帝陵遗址展开，便于对照不同墓葬的规模、地表标志和展示方式。',
          'Jingling is central to the museum’s Northern Wei imperial mausoleum exhibition. It offers a point of comparison with the museum’s display of tombs from other periods, particularly in scale, above-ground features, and exhibition context.',
        ], [museumOverview]),
      ],
    }],
  },
  'museum-bu-qianqiu': {
    placeId: 'museum', stopId: 'bu-qianqiu',
    title: wording(['西汉卜千秋壁画墓', 'Western Han Mural Tomb of Bu Qianqiu']),
    kicker: 'BU QIANQIU / A PAINTED SKY',
    motto: wording(['墓顶天界', 'A Painted Heaven']),
    line: wording(['抬头沿墓顶画带寻找日月、神兽和升仙的人物。', 'Look up along the painted ridge for the sun, the moon, mythical creatures, and the ascending figures.']),
    source: buSource,
    scenes: [{
      title: wording(['卜千秋墓 · 墓顶长卷', 'Bu Qianqiu Tomb · The Painted Ridge']),
      short: wording(['墓顶壁画', 'Ceiling Murals']),
      image: '/scenes/museum/bu-mural-user.jpg',
      alt: wording(['西汉卜千秋墓彩绘砖壁画实拍', 'Photograph of painted bricks from the Western Han tomb of Bu Qianqiu']),
      credit: wording(["壁画实拍 · 用户提供", "Mural photograph · User supplied"]),
      notice: wording(['主画面为墓顶画带的实拍局部。完整画带可从讲解中的资料链接查看。', 'The main view shows a photographed portion of the painted ridge. The interpretation links to the full painted strip.']),
      initial: { x: .5, y: .43, zoom: 1.10 }, minZoom: 1.02, maxZoom: 1.42,
      points: [
        hotspot('ridge', .31, .34, ['脊顶画带', 'The Painted Ridge'], ['从连续的彩绘砖读一幅长卷', 'Read the painted bricks as a continuous composition'], [
          '博物馆将这段脊顶壁画解读为一幅描绘仙界与升仙的长卷。图像沿墓顶展开，人物、鸟兽和天象在连续的画带中彼此关联。读图时可以先找整条画带，再分辨其中的组群。',
          'The museum interprets the painting along the ridge as a long composition depicting an immortal realm and a journey of ascent. Figures, animals, and celestial motifs relate to one another along the ceiling. Follow the whole strip before examining individual groups.',
        ], [buSource, muralOverview]),
        hotspot('ascent', .50, .32, ['墓主夫妇升仙', 'The Couple’s Ascent'], ['从乘蛇和乘凤的人物辨认故事', 'Recognize the story through the serpent and the phoenix'], [
          '在博物馆的解读中，男墓主乘蛇，女墓主乘凤。两人的形象同处一条画带，构成从墓葬空间通向想象中天界的图像叙事。人物和坐骑的细部可打开馆方资料对照。',
          'In the museum’s interpretation, the man rides a serpent and the woman rides a phoenix. Their figures are part of a continuous account of travel toward an imagined celestial realm. Consult the museum’s illustrations for the riders and their mounts.',
        ], [figuresSource, muralOverview]),
        hotspot('sun-moon', .69, .35, ['日月与伏羲女娲', 'The Sun, the Moon, Fuxi and Nüwa'], ['比较画卷两端的天象与神话形象', 'Compare celestial and mythical imagery at the ends of the strip'], [
          '博物馆将壁画中的太阳与伏羲、月亮与女娲分别对应。把这两组形象放在一起观察，可以看到汉代墓葬图像如何结合天象、神话和对死后世界的想象。',
          'The museum pairs the sun with Fuxi and the moon with Nüwa. Looking at the two groups together shows how Han tomb imagery brought together celestial phenomena, mythology, and ideas about the world beyond death.',
        ], [moonSource, fuxiPhoto]),
      ],
    }],
  },
};

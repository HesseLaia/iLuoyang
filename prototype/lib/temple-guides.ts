import type { ImmersiveGuide, Point, Scene } from './immersive-guides';

type Copy = readonly [zh: string, en: string];
export const templeEnglish: Record<string, string> = {};

function text([zh, en]: Copy) {
  templeEnglish[zh] = en;
  return zh;
}

function source(title: Copy, url: string) {
  return { title: text(title), url };
}

const templeHistory = source(['中国文化网 · 白马寺', 'China Culture · White Horse Temple'], 'https://en.chinaculture.org/library/2008-02/15/content_34384.htm');
const courtRecord = source(['北德克萨斯大学数字馆藏 · 白马寺天王殿', 'UNT Digital Library · White Horse Temple Heavenly King Hall'], 'https://digital.library.unt.edu/ark:/67531/metadc44743/');
const indianRecord = source(['印度外交部 · 《印中交流百科全书》', 'Ministry of External Affairs, India · Encyclopedia of India-China Cultural Contacts'], 'https://www.mea.gov.in/images/pdf/India-ChinaEncyclopedia_Vol-1.pdf#page=187');

function point(id: string, x: number, y: number, title: Copy, note: Copy, body: Copy, sources: NonNullable<Point['sources']>): Point {
  return {
    id, x, y, title: text(title), en: title[1], note: text(note),
    body: body[0], bodyEn: body[1], sources, look: '', question: '',
  };
}

const photoNotice = text([
  '主画面为白马寺实拍，仅在网页显示时做暖色调处理。',
  'The main view is a photograph of White Horse Temple with warm colour grading applied in the viewer.',
]);
const switchView = text(['切换实景', 'Change photograph']);

function scene(id: string, title: Copy, image: string, alt: Copy, credit: Copy, points: Point[]): Scene {
  const name = text(title);
  return {
    id, title: name, short: name, image: '/scenes/whitehorse/' + image,
    alt: text(alt), credit: text(credit), notice: photoNotice,
    travelLabel: switchView, initial: { x: .5, y: .5, zoom: 1.08 }, minZoom: 1.02, maxZoom: 1.4, points,
  };
}

export const templeGuides: Record<string, ImmersiveGuide> = {
  'temple-gate': {
    placeId: 'temple', stopId: 'gate', title: text(['山门与石马', 'Entrance Gate and Stone Horses']),
    kicker: 'WHITE HORSE TEMPLE / THE ENTRANCE', motto: text(['古寺初见', 'At the Temple Gate']),
    line: text(['从门前石马走近白马寺的历史。', 'Begin the story of White Horse Temple with the stone horses at its entrance.']),
    source: templeHistory,
    scenes: [scene('entrance', ['山门与石马', 'Entrance Gate and Stone Horses'], 'gate-front-enhanced.png',
      ['白马寺山门实拍', 'Photograph of the entrance gate of White Horse Temple'],
      ['山门正面实拍 · 用户提供，AI 清晰度增强', 'Front view of the entrance gate · User-supplied photograph with AI enhancement'], [
        { ...point('stone-horses', .26, .72, ['门前石马', 'Stone Horses at the Gate'], ['从石雕走进寺名的故事', 'The stone sculptures introduce the temple’s name'], [
          '山门外有两匹相对的青石马。文化机构的介绍将现存石马断代为宋代。它们让人联想到白马驮经的传说，因此也成为识别这座寺院的标志。',
          'Two grey-green stone horses face each other outside the gate. China Culture dates the surviving sculptures to the Song dynasty. They evoke the tradition of a white horse carrying Buddhist scriptures and have become an emblem of the temple.',
        ], [templeHistory]), media: [{
          image: '/scenes/whitehorse/gate-stone-horse-clear.jpg',
          alt: '白马寺山门前的石马近照',
          altEn: 'Close-up of a stone horse at the White Horse Temple gate',
          credit: text(['实拍 · 用户提供', 'User-supplied photograph']),
          url: '/scenes/whitehorse/gate-stone-horse.jpg',
        }] },
        point('entrance-gate', .49, .49, ['白马寺山门', 'The Main Gate'], ['看匾额、门洞与屋檐', 'Study the plaque, openings, and roofline'], [
          '山门位于寺院中轴南端。越过门槛后，视线从门前开地转向一进一进的院落。观察门洞与屋檐的关系，可以从入口读出寺院轴线的方向。',
          'The main gate stands at the southern end of the temple axis. Crossing its threshold shifts the view from the forecourt to the sequence of courtyards. The openings and eaves give the first clues to the direction of the site’s central axis.',
        ], [templeHistory]),
        point('origin-story', .72, .73, ['白马驮经', 'The Scriptures on a White Horse'], ['从寺名理解传说与纪念', 'Distinguish the founding tradition from later commemoration'], [
          '白马寺的建寺传统通常追溯到东汉。传说中，白马将佛经带到洛阳，寺名由此而来。今天门前的石马以雕塑延续了这个故事，造像的年代与传说叙述的年代应分别理解。',
          'The temple’s founding tradition reaches back to the Eastern Han. In the legend, a white horse brought Buddhist scriptures to Luoyang and gave the temple its name. The surviving sculptures commemorate that story and date from a later period.',
        ], [templeHistory]),
      ])],
  },
  'temple-forecourt': {
    placeId: 'temple', stopId: 'forecourt', title: text(['天王殿前院', 'Hall of Heavenly Kings Forecourt']),
    kicker: 'WHITE HORSE TEMPLE / COURTYARD AND AXIS', motto: text(['一进庭院', 'Into the First Courtyard']),
    line: text(['从庭院看天王殿如何延续寺院中轴。', 'See how the Hall of Heavenly Kings extends the temple’s central axis.']),
    source: templeHistory,
    scenes: [scene('forecourt', ['天王殿前院', 'Hall of Heavenly Kings Forecourt'], 'forecourt-detail-enhanced.png',
      ['白马寺天王殿匾额和前檐近景', 'Close-up of the Hall of Heavenly Kings plaque and eaves'],
      ['天王殿近景 · 用户提供，AI 清晰度增强', 'Heavenly Kings Hall close-up · User supplied, AI enhanced'], [
        point('court-axis', .49, .73, ['院中轴线', 'The Courtyard Axis'], ['从庭院地面把视线引向殿门', 'Follow the approach from the court to the hall entrance'], [
          '由山门入内，天王殿与后续大殿沿中轴展开。前院在门与殿之间留出开阔空间，使游人先看清殿堂的整体轮廓，再穿过门口继续向内。',
          'Inside the gate, the Hall of Heavenly Kings and the succeeding halls follow the central axis. The open area before the hall gives visitors room to see the whole façade before moving deeper into the temple.',
        ], [templeHistory]),
        point('hall-name', .43, .48, ['天王殿匾额', 'The Hall Plaque'], ['用匾额确定正面所见的殿堂', 'Identify the hall by the plaque on its front'], [
          '天王殿是白马寺主要建筑之一。殿名标识了它在寺院空间中的身份；从院中观察，匾额又把视线引向门窗上方和屋檐下方的构造。',
          'The Hall of Heavenly Kings is one of the temple’s principal buildings. Its plaque identifies the hall and draws the eye toward the structure between the doors and the eaves.',
        ], [courtRecord, templeHistory]),
        point('eaves', .72, .24, ['前檐与屋面', 'Eaves and Roofline'], ['比较屋面和前院的尺度', 'Compare the scale of the roof with the court'], [
          '从前院观察，屋面与伸出的檐口共同形成殿堂的外轮廓。将它放回山门、天王殿和后续殿堂构成的轴线中，可以看见不同建筑之间连续的空间关系。',
          'From the forecourt, the roof and projecting eaves define the hall’s outline. Looking back to the gate and forward to the successive halls helps reveal the continuous spatial sequence.',
        ], [courtRecord]),
      ])],
  },
  temple: {
    placeId: 'temple', stopId: 'exchange', title: text(['国际佛殿区', 'International Buddhist Temple Zone']),
    kicker: 'WHITE HORSE TEMPLE / A MEETING OF TRADITIONS', motto: text(['一寺相逢', 'A Meeting of Traditions']),
    line: text(['用三张实拍对照印度、泰国与缅甸风格的佛教建筑。', 'Compare Indian, Thai, and Myanmar Buddhist architecture through three photographs.']),
    source: indianRecord,
    scenes: [
      scene('thailand', ['泰式佛殿', 'Thai-style Buddhist Hall'], 'thai-hall-extended.png',
        ['白马寺泰式佛殿实拍', 'Photograph of the Thai-style Buddhist hall at White Horse Temple'],
        ['泰式佛殿 · 用户提供，AI 横向扩展', 'Thai hall photograph · User supplied, AI extended'], [
          point('thailand', .50, .39, ['尖山墙', 'The Pointed Gable'], ['观察佛殿的金色山墙', 'Look at the gilded gable'], [
            '金色装饰勾勒出尖山墙的轮廓，红色瓦面沿屋脊向两侧延伸，与印度佛殿的圆弧穹顶形成鲜明对照。',
            'Gilded ornament traces the pointed gable, and red roof tiles follow the sloping roofline. The outline contrasts with the rounded dome of the Indian hall.',
          ], []),
        ]),
      scene('india', ['印度风格佛殿', 'Indian-style Buddhist Hall'], 'india-enhanced.png',
        ['白马寺印度风格佛殿穹顶实拍', 'Photograph of the dome of the Indian-style hall at White Horse Temple'],
        ['印度佛殿实拍 · Kshitij1008 · AI 清晰度增强', 'Indian hall photograph · Kshitij1008 · AI enhanced'], [
          point('india', .52, .44, ['半球形穹顶', 'The Hemispherical Dome'], ['观察圆形体量与周围构件', 'Study the dome and its surrounding features'], [
            '印度风格佛殿借鉴桑奇大塔形制。实景中最容易辨认的是半球形穹顶。它在视线上形成一个宽阔而低伏的主体，与另外两处建筑的尖顶构成对照。',
            'The Indian-style hall follows the form of the Great Stupa at Sanchi. Its hemispherical dome makes a broad, low outline and creates a useful contrast with the more sharply pointed buildings in the other views.',
          ], [indianRecord]),
        ]),
      scene('myanmar', ['缅甸风格佛塔', 'Myanmar-style Pagoda'], 'myanmar-enhanced.png',
        ['白马寺缅甸风格佛塔实拍', 'Photograph of the Myanmar-style pagoda at White Horse Temple'],
        ['缅甸佛塔实拍 · xiquinhosilva · AI 清晰度增强', 'Myanmar pagoda photograph · xiquinhosilva · AI enhanced'], [
          point('myanmar', .50, .42, ['塔身与尖顶', 'The Tower and Its Spire'], ['从塔基向上读竖向轮廓', 'Trace the vertical silhouette from the base upward'], [
            '佛塔的轮廓从较宽的下部逐渐向上收束，最后形成细长尖顶。把这张实拍和泰式佛殿的尖山墙、印度佛殿的半球形穹顶并看，三种建筑的形体差别会更清楚。',
            'The tower narrows from a wide lower portion into a slender spire. Comparing this photograph with the pointed gable of the Thai hall and the Indian hall’s dome makes the differences in architectural form easier to see.',
          ], []),
        ]),
    ],
  },
};

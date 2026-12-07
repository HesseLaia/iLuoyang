import type { ImmersiveGuide, Point } from './immersive-guides';

type Copy = readonly [string, string];
export const laojunEnglish: Record<string, string> = {};

function bilingual([zh, en]: Copy) {
  laojunEnglish[zh] = en;
  return zh;
}

function reference(title: Copy, url: string) {
  return { title: bilingual(title), url };
}

const summit = reference(['老君山景区 · 金顶道观群', 'Laojun Mountain · Golden Summit Temple Complex'], 'https://www.laojunshan.cn/nd.jsp?id=596');
const trails = reference(['老君山景区 · 十里画屏', 'Laojun Mountain · Ten-Mile Gallery'], 'https://www.laojunshan.cn/nd.jsp?_ngc=-1&fromColId=-1&groupId=5&id=857');
const plaza = reference(['老君山景区 · 老子圣像', 'Laojun Mountain · The Laozi Statue'], 'https://www.laojunshan.cn/nd.jsp?id=999');
const route = reference(['老君山景区 · 文化苑游览线路', 'Laojun Mountain · Laozi Culture Park route'], 'https://www.laojunshan.cn/nd.jsp?id=2182');
const statuePhoto = reference(['老子铜像实拍 · 中国网', 'Photograph of the Laozi statue · China.org.cn'], 'https://en.chinaculture.org/2015-09/03/content_622759_6.htm');

function point(id: string, x: number, y: number, title: Copy, note: Copy, body: Copy, sources: NonNullable<Point['sources']>): Point {
  return {
    id, x, y, title: bilingual(title), en: title[1], note: bilingual(note),
    body: body[0], bodyEn: body[1], sources, look: '', question: '',
  };
}

export const laojunGuides: Record<string, ImmersiveGuide> = {
  mountain: {
    placeId: 'mountain', stopId: 'summit',
    title: bilingual(['金顶道观群', 'Golden Summit Temple Complex']),
    kicker: 'LAOJUN MOUNTAIN / ABOVE THE RIDGES',
    motto: bilingual(['云间问道', 'Above the Ridges']),
    line: bilingual(['循山脊看殿宇与金顶如何展开。', 'Follow the ridgeline and see how the halls and golden roofs sit among the peaks.']),
    source: summit,
    scenes: [{
      title: bilingual(['金顶道观群 · 山与殿', 'Golden Summit · Peaks and Temples']),
      short: bilingual(['金顶实景', 'Golden Summit View']),
      image: '/scenes/laojun/summit-snow-clear.jpg',
      alt: bilingual(['河南栾川老君山金顶道观群实拍', 'Photograph of the Golden Summit temple complex on Laojun Mountain']),
      credit: bilingual(["金顶雪景实拍 · 用户提供", "Golden Summit in snow · User-supplied photograph"]),
      notice: bilingual(['主画面为金顶道观群实拍，光点用于组织讲解。', 'The main view is a photograph of the Golden Summit. Hotspots organize the interpretation.']),
      initial: { x: .5, y: .5, zoom: 1.08 }, minZoom: 1.02, maxZoom: 1.4,
      points: [
        point('halls', .48, .52, ['依山而建的殿堂', 'Halls Along the Ridge'], ['观察建筑与山脊的关系', 'Notice how the buildings sit on the ridge'], [
          '金顶道观群沿山脊与峰顶分布，老君庙、道德府等建筑把山地空间串联起来。看实拍时，可以对照屋檐的水平线和山峰的坡度，留意建筑如何随山势变化。',
          'The Golden Summit complex extends along ridges and peaks. Buildings including Laojun Temple and the Palace of Morality link different parts of the site. Compare the horizontal eaves with the slopes in the photograph to see how the buildings respond to the terrain.',
        ], [summit]),
        point('golden-peaks', .60, .18, ['峰顶的金色屋面', 'Golden Roofs on the Peaks'], ['从屋面轮廓辨认山顶建筑', 'Trace the rooflines above the rock'], [
          '亮宝台、玉皇顶与五母金殿是景区介绍中的金顶建筑。对照屋顶和周围岩石的色彩与尺度，可以理解金顶为何在远处也有辨识度。',
          'Liangbaotai, the Jade Emperor Summit, and the Golden Hall of the Five Mothers are among the structures featured in the scenic area’s account. Contrast the roofs with the surrounding rock to see why they are recognizable from a distance.',
        ], [summit]),
        point('stairs', .30, .75, ['山脊与登临', 'Approach Along the Ridge'], ['把殿堂放回山岳环境中看', 'See the temples within their mountain setting'], [
          '沿着殿宇所在的山脊观察，能看见坡面、高差和建筑之间的联系。登临过程不断改变观看角度，山顶道观与周围群峰也会呈现不同的层次。',
          'Tracing the ridge reveals the relationship between the slopes, changes in elevation, and the buildings. As the viewing angle changes along the climb, the temples and surrounding peaks form different layers.',
        ], [summit]),
      ],
    }],
  },
  'mountain-ten-mile': {
    placeId: 'mountain', stopId: 'ten-mile',
    title: bilingual(['十里画屏', 'Ten-Mile Gallery']),
    kicker: 'LAOJUN MOUNTAIN / THE CLIFFSIDE WALK',
    motto: bilingual(['峰林如画', 'A Forest of Peaks']),
    line: bilingual(['沿挂壁栈道看岩面、峰林和远近山势。', 'Follow the cliffside walkway to observe the rock face, clustered peaks, and distant ridges.']),
    source: trails,
    scenes: [{
      title: bilingual(['十里画屏 · 峰林与栈道', 'Ten-Mile Gallery · Peaks and Walkway']),
      short: bilingual(['挂壁栈道', 'Cliffside Walkway']),
      image: '/scenes/laojun/ten-mile-snow-clear.jpg',
      alt: bilingual(['老君山挂壁栈道与岩壁实拍', 'Photograph of a cliffside walkway and rock face on Laojun Mountain']),
      credit: bilingual(["十里画屏雪景实拍 · 用户提供", "Ten-Mile Gallery in snow · User-supplied photograph"]),
      notice: bilingual(['用老君山挂壁栈道实拍导入十里画屏主题，光点用于讲解。', 'A photograph of a Laojun Mountain cliffside walkway introduces the Ten-Mile Gallery. Hotspots organize the interpretation.']),
      initial: { x: .5, y: .5, zoom: 1.08 }, minZoom: 1.02, maxZoom: 1.42,
      points: [
        point('granite', .31, .48, ['花岗岩峰林', 'Granite Peaks'], ['先近看岩壁，再比较山峰轮廓', 'Start with the rock face, then compare the silhouettes'], [
          '十里画屏以花岗岩峰林为特色。从近处看，岩壁的起伏和裂隙分外清楚。拉远视线后，相邻山头有时彼此重叠，像一整片峰林。',
          'The Ten-Mile Gallery is known for its clusters of granite peaks. Up close, the rock’s contours and fractures stand out. Seen from farther away, overlapping peaks read as a forest of stone.',
        ], [trails]),
        point('walkway', .65, .54, ['贴崖的栈道', 'A Walkway Along the Cliff'], ['沿栏杆找到行走路线', 'Follow the railing to trace the walkway'], [
          '栈道顺着岩壁展开，走到拐弯处，视线会从近处石壁转向开阔的山谷。景区把这种随脚步变化的景致概括为“步移景异”。',
          'The walkway follows the rock face. At a bend, the view can shift from the nearby cliff to the open valley. This succession of changing views is a defining part of the scenic area’s description.',
        ], [trails]),
        point('layers', .49, .44, ['远近山势', 'Near and Distant Ridges'], ['把栈道、山谷与远山连起来看', 'Connect the walkway, valley, and ridges in one view'], [
          '近处的栈道提供一个尺度参照，中景是岩壁和谷地，远山的轮廓随视点变换逐渐显现。十里画屏沿途包含云景天路、太白坡和马鬃岭等观景区域。',
          'The nearby walkway gives a sense of scale, with cliffs and valleys beyond and distant ridgelines appearing as the viewpoint shifts. The Ten-Mile Gallery includes Yun­jing Sky Road, Taibai Slope, and Mazong Ridge.',
        ], [trails]),
      ],
    }],
  },
  'mountain-laozi-plaza': {
    placeId: 'mountain', stopId: 'laozi-plaza',
    title: bilingual(['老子文化苑广场', 'Laozi Culture Park Plaza']),
    kicker: 'LAOJUN MOUNTAIN / LAOZI CULTURE PARK',
    motto: bilingual(['山下访道', 'At the Foot of the Mountain']),
    line: bilingual(['沿文化苑中轴观察铜像、广场与周围山势。', 'Follow the park’s central axis to see how the bronze statue, plaza, and mountain setting relate.']),
    source: plaza,
    scenes: [{
      title: bilingual(['老子文化苑 · 广场与圣像', 'Laozi Culture Park · Plaza and Statue']),
      short: bilingual(['文化苑广场', 'Culture Park Plaza']),
      image: '/scenes/laojun/laozi-plaza-enhanced.png',
      alt: bilingual(['老君山老子文化苑老子铜像实景', 'Photograph of the bronze Laozi statue in Laojun Mountain’s Laozi Culture Park']),
      credit: bilingual(["老子铜像实拍 · 中国网 · AI 清晰度增强", "Laozi statue photograph · China.org.cn · AI enhanced"]),
      notice: bilingual(['主画面为老子铜像实拍特写，三个光点对应广场主题讲解。', 'The main view is a close-up photograph of the bronze statue. The three hotspots cover topics from the plaza.']),
      initial: { x: .5, y: .48, zoom: 1.08 }, minZoom: 1.02, maxZoom: 1.40,
      points: [
        point('statue', .50, .42, ['老子铜像', 'The Bronze Laozi Statue'], ['先看像身，再看台座', 'Distinguish the figure from its platform'], [
          '景区资料记载，老子铜像像身高 38 米，连同台座通高 59 米。雕像立于文化苑中轴的高处，远处就能看到它与地形形成的层次。',
          'According to the scenic area, the bronze figure is 38 metres high and reaches 59 metres including its platform. The statue stands at a high point on the park’s central axis, visible against the surrounding terrain.',
        ], [plaza, statuePhoto]),
        point('axis', .33, .63, ['广场中轴', 'The Plaza’s Central Axis'], ['从阙门方向理解空间层次', 'Read the spatial sequence from the entrance gates'], [
          '景区介绍的游览顺序从阙门、照壁一带，经众妙门和崇玄馆，再走向铜像。广场与台阶把山下的行走路线一步步引向中轴高处。',
          'The official route proceeds from the entrance towers and screen wall through Zhongmiao Gate and Chongxuan Hall toward the statue. The plaza and steps lead the eye from the lower grounds toward the high point of the axis.',
        ], [route, plaza]),
        point('heritage', .66, .61, ['文化苑的讲述', 'Interpreting Laozi’s Legacy'], ['读故事墙与《道德经》墙', 'Discover the narrative and Daodejing walls'], [
          '老子生平故事墙和《道德经》墙是文化苑的解说内容。它们把人物叙事、经典和地方传统放在同一个游览空间里，也提示参观者区分历史记录与地方传说。',
          'The park interprets Laozi through a wall recounting his life and a wall devoted to the Daodejing. Together they bring stories, a classical text, and local traditions into one place, while inviting visitors to distinguish recorded history from legend.',
        ], [route]),
      ],
    }],
  },
};

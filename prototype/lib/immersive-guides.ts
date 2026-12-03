import { places } from './content';
import type { CameraPose as Pose } from './scene-camera';

const place = places.find(p => p.id === 'longmen')!;
const introduction = place.stops.find(s => s.id === 'fengxian')!;
export type Point = { id: string; title: string; en: string; x: number; y: number; note: string; body: string; look: string; question: string; media?: { image: string; alt: string; credit: string; url: string }[] };
export type Scene = { title: string; short: string; image: string; alt: string; initial: Pose; minZoom: number; maxZoom: number; points: Point[]; subtitle?: string };
const fengxianScenes: Scene[] = [
  {
    title: '崖前 · 远观', short: '远观', image: '/panoramas/fengxian-v2.png', alt: '夕照下的奉先寺佛像群，AI 艺术化远景',
    initial: { x: .5, y: .43, zoom: 1.26 }, minZoom: 1.10, maxZoom: 1.48,
    points: [
      { id: 'buddha', title: '卢舍那大佛', en: 'THE CENTRAL FIGURE', x: .503, y: .402, note: '从整面崖壁，找到视觉中心', body: introduction.text, look: '先看主尊与周围造像的尺度差异，再沿着头部、肩部和衣纹向下观察。想走近一点，可以收起讲解，选择“移步近观”。', question: '奉先寺的造像有什么特点？' },
      { id: 'ensemble', title: '群像之间', en: 'A CONVERSATION IN STONE', x: .337, y: .46, note: '从一尊，看到一组', body: '观看一组造像，可以先把目光从主尊移向两侧。比较不同人物的高低、姿态与间距，再回到整面崖壁，看它们如何共同组成画面。', look: '不急着逐一辨认名称，试着寻找画面中的呼应与变化。这里是 AI 艺术化场景，具体造像身份与细节应对照实景资料。', question: '观察群像时，可以留意哪些关系？' },
      { id: 'cliff', title: '崖壁与时光', en: 'TRACES OF TIME', x: .751, y: .453, note: '让目光停在石壁上', body: '造像与周围的崖壁共同构成了眼前的景观。除了人物，也可以观察岩面的凹凸、洞龛的边缘，以及石色在明暗之间的变化。', look: '沿着明暗交界寻找轮廓，留意光照如何影响我们对体量的感受。不要仅凭这张生成画面推断真实残损或风化原因。', question: '石壁的光影为什么会产生立体感？' },
    ],
  },
  {
    title: '主尊 · 近观', short: '近观', image: '/panoramas/fengxian-close.png', alt: '走近奉先寺主尊，观察面容和衣纹的 AI 艺术化近景',
    initial: { x: .5, y: .46, zoom: 1.10 }, minZoom: 1.03, maxZoom: 1.30,
    points: [
      { id: 'face', title: '面容与神情', en: 'A QUIET ENCOUNTER', x: .505, y: .23, note: '在面容前，停留片刻', body: '走近之后，可以把观察范围缩小到面部：眼睛、嘴角、面颊与下颌，各自怎样构成整体神情？先描述你看到的线条，再尝试表达自己的感受。', look: '先看轮廓，再看五官之间的关系。此处近景经过 AI 重新绘制，适合体验观察流程，不能替代文物细节照片。', question: '观察佛像面容，可以从哪里开始？' },
      { id: 'robes', title: '衣纹与体量', en: 'LINES INTO VOLUME', x: .503, y: .49, note: '沿着衣纹，让目光向下', body: '衣纹不仅是表面装饰。顺着肩部到胸前的线条观察，注意不同线条的弧度、疏密，以及它们与身体轮廓之间的关系。', look: '选择一条清晰的衣纹，沿着它移动目光，比较受光面和阴影面的变化。试着用“弯曲、垂落、转折”描述它。', question: '衣纹怎样帮助我们感受体量？' },
      { id: 'attendants', title: '两侧的呼应', en: 'FIGURES IN DIALOGUE', x: .85, y: .42, note: '把主尊重新放回群像', body: '把视线从中央移向两侧，再回到主尊。近距离观看时，人物之间的高低、朝向与衣饰变化，会比远观时更容易吸引注意。', look: '比较中央与两侧人物的线条方向。生成图中局部细节可能与实景不同，准确名称和形制以正式资料为准。', question: '近观和远观会带来什么不同？' },
    ],
  },
];

export type ImmersiveGuide = { placeId: string; stopId: string; title: string; kicker: string; motto: string; line: string; source: {title: string; url: string}; scenes: Scene[] };
const museumSource = { title: '洛阳古墓博物馆 · 宋四郎墓', url: 'https://www.gumumuseum.com/relic/205' };
const templeSource = { title: '文化瀍河 · 国际佛殿区', url: 'https://www.thepaper.cn/newsDetail_forward_24588074' };
const mountainSource = { title: '老君山景区 · 金顶道观群', url: 'https://www.laojunshan.cn/nd.jsp?id=596' };
const muralPhoto = { image: '/scenes/songsilang-feast.jpg', alt: '宋四郎墓夫妇对饮图实拍：中央帷幔、桌案与两侧人物，墙面有明显残损', credit: '实拍摄影：Gary Todd / Wikimedia Commons · CC0；保留原有残损，未用 AI 补画', url: 'https://commons.wikimedia.org/wiki/File:Northern_Song_Fresco_Tomb_of_Song_Silang_03.jpg' };
export const immersiveGuides: Record<string, ImmersiveGuide> = {
  longmen: { placeId: 'longmen', stopId: 'fengxian', title: '奉先寺', kicker: 'LONGMEN GROTTOES / A MOMENT IN STONE', motto: '一眼千年', line: '点一盏灯，照见石壁上的时光。', source: place.source, scenes: fengxianScenes },
  museum: { placeId: 'museum', stopId: 'murals', title: '宋四郎墓壁画', kicker: 'SONG SILANG / STORIES ON THE WALL', motto: '壁上人间', line: '从一场家宴，走近宋人的日常想象。', source: museumSource, scenes: [{
    title: '宋四郎墓 · 壁上生活', short: '墓室与壁画', image: '/scenes/songsilang-story-v3.png', alt: '宋四郎墓AI辅助复原示意，中央宴饮壁画清晰并带有艺术化磨损，两侧保留残损墙面；非考古复原', initial: {x:.5,y:.5,zoom:1.10}, minZoom:1.02,maxZoom:1.40,
    subtitle: 'AI 辅助复原示意 · 非考古复原；点击热点对照实拍原作。',
    points: [
      {id:'feast',title:'夫妇对饮图',en:'A BANQUET ON THE WALL',x:.5,y:.62,note:'从复原示意进入实拍原作，看看帷幔下的家宴',body:'宋四郎墓正对墓门的一壁绘有“夫妇对饮图”，又称“开芳宴”，是整墓壁画的主体。画中夫妇分坐两侧，桌上陈列果品与酒器，并有侍从相伴。请看下方实拍照片，先找帷幔和桌案，再辨认人物。',look:'人物与颜料已有残损，不必强行辨认每一笔。对照实拍与AI复原示意，注意后者的人物、色彩与磨损经过艺术化演绎，不代表原作的确切状态。',question:'这幅壁画为什么叫夫妇对饮图？',media:[muralPhoto]},
      {id:'daily-life',title:'壁画里的日常',en:'IMAGINING EVERYDAY LIFE',x:.24,y:.66,note:'把家宴放回整间墓室的叙事中',body:'博物馆介绍，墓室其他墙面还绘有交租、庖厨、杂剧和牡丹等题材，生活场景与砖雕门窗共同组织空间。这些画面展示的是墓葬中的生活表达，不能直接当作所有宋人生活的完整记录。',look:'下方展示家宴实拍，其他题材尚未配图。两侧墙面保留为残损示意，不据此猜测原有图像；本热点只是阅读入口。',question:'墓室里为什么会画日常生活？',media:[muralPhoto]},
      {id:'brick-room',title:'砖室里的宅院',en:'A HOUSE BUILT IN BRICK',x:.76,y:.29,note:'从壁画向上看，发现砖雕门窗与斗拱',body:'宋四郎墓为仿木结构砖室墓，墓室平面呈八角形，转角砌砖柱，柱上有砖雕斗拱。砖砌构件与彩绘共同营造近似宅院的空间感，壁画并非孤立悬挂的画作。',look:'对比实拍中上部的砖雕与下方壁画，观察它们怎样分隔墙面。生成背景的尺寸与纹样不作为复原依据。',question:'墓室的砖雕和壁画有什么关系？',media:[{image:'/scenes/songsilang-brackets.jpg',alt:'宋四郎墓仿木构砖雕斗拱与彩绘实拍',credit:'实拍摄影：Gary Todd / Wikimedia Commons · CC0；未经 AI 重绘',url:'https://commons.wikimedia.org/wiki/File:Northern_Song_Fresco_Tomb_of_Song_Silang_07.jpg'}]},
    ]
  }]},
  temple: { placeId:'temple',stopId:'exchange',title:'国际佛殿区',kicker:'WHITE HORSE TEMPLE / A MEETING OF TRADITIONS',motto:'一寺相逢',line:'在不同的屋顶与塔影之间，看见文化的交流。',source:templeSource,scenes:[{
    title:'国际佛殿区 · 三种建筑语言',short:'佛殿总览',image:'/scenes/whitehorse-international.png',alt:'白马寺国际佛殿区艺术化斜俯视场景，包含印度、泰国和缅甸风格建筑，布局非实测',initial:{x:.5,y:.48,zoom:1.10},minZoom:1.02,maxZoom:1.42,subtitle:'循着穹顶、屋脊与金塔，比较三种建筑风格。',points:[
      {id:'india',title:'印度风格佛殿',en:'THE HEMISPHERICAL DOME',x:.22,y:.24,note:'从圆润的穹顶开始观察',body:'国际佛殿区位于白马寺寺院西部，包含印度风格佛殿苑等建筑。印度佛殿借鉴桑奇大塔的形制，半球形的主体与周围其他佛殿的尖顶形成鲜明差别。',look:'寻找穹顶、环绕主体的柱廊和水平线条。这是艺术化总览，建筑细部与相互距离仍以实景资料为准。',question:'印度风格佛殿最容易辨认的特征是什么？'},
      {id:'thailand',title:'泰国风格佛殿',en:'LAYERS OF THE ROOF',x:.55,y:.39,note:'把目光交给橙红屋面与金色尖顶',body:'泰国佛殿苑又名金马苑。政务介绍记载，泰佛殿于1992年动工、1997年建成，后来又进行改扩建。这里适合从层叠屋面、山墙与金色装饰，比较不同佛教建筑的表达。',look:'先看屋顶轮廓，再比较白色墙面与橙红屋面的关系。国际佛殿区是现代交流的成果，不是东汉初建寺院的原貌。',question:'这里的佛殿是白马寺最早的建筑吗？'},
      {id:'myanmar',title:'缅甸风格佛塔',en:'A GOLDEN LANDMARK',x:.84,y:.18,note:'在树冠上方，找到金色塔身',body:'缅甸佛塔苑是国际佛殿区的组成部分，其主要佛塔参考仰光大金塔形制。它与印度、泰国风格佛殿共同提供了观察中外佛教建筑交流的窗口。',look:'比较金色塔身的竖向轮廓与左侧穹顶的横向展开。这里展示建筑风格，不能把不同国家的佛教传统概括为完全相同。',question:'为什么白马寺会有不同国家风格的佛殿？'},
    ]
  }]},
  mountain:{placeId:'mountain',stopId:'summit',title:'金顶道观群',kicker:'LAOJUN MOUNTAIN / ABOVE THE RIDGES',motto:'云间问道',line:'顺着山脊与阶梯，走近金顶的轮廓。',source:mountainSource,scenes:[{
    title:'金顶道观群 · 山与殿',short:'金顶总览',image:'/scenes/laojun-summit.png',alt:'老君山金顶道观群艺术化画面，前景大殿、后方两处山峰金顶与登山阶梯',initial:{x:.5,y:.44,zoom:1.10},minZoom:1.02,maxZoom:1.42,subtitle:'从殿堂到双峰，观察建筑怎样顺应山势。',points:[
      {id:'halls',title:'依山而建的殿堂',en:'ARCHITECTURE ALONG THE RIDGE',x:.48,y:.63,note:'先看前景屋面，再看建筑与山势',body:'老君山景区介绍，金顶道观群包括老君庙、道德府、五母金殿、亮宝台、玉皇顶和南天门等建筑。建筑沿山势展开，殿堂、台阶与峰顶共同构成游览体验。',look:'比较屋檐的横向展开与山峰的竖向轮廓。此处生成大殿不作为具体建筑的精确测绘图。',question:'金顶道观群为什么适合结合山势来欣赏？'},
      {id:'golden-peaks',title:'双峰金顶',en:'GOLD ABOVE THE GREEN',x:.57,y:.20,note:'在两座峰顶之间寻找呼应',body:'亮宝台与玉皇顶是金顶道观群中具有辨识度的建筑，与五母金殿共同形成金顶景观的主要亮点。观看时可以注意金色屋顶与周围岩石、植被的色彩对比。',look:'先找到两座分立的峰顶，再看它们与前景大殿的高低关系。背景是艺术化场景，不用它确认精确方位或路线。',question:'“金顶”的视觉特点是什么？'},
      {id:'stairs',title:'通向峰顶的阶梯',en:'THE ASCENT',x:.59,y:.33,note:'跟随细长的阶梯，把目光向上移动',body:'登高的体验也来自视线的变化：沿着台阶看向峰顶，建筑显得更高；回望殿堂，又能看见山脊之间的层次。这里的热点用于观察空间，不提供现实登山导航。',look:'顺着台阶观察陡峭山体与屋顶的尺度差异。实际步行路线、开放状态与安全安排请以景区现场信息为准。',question:'阶梯怎样增强这幅画面的空间感？'},
    ]
  }]},
};

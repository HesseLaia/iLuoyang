export type Stop = {
  id: string;
  title: string;
  subtitle: string;
  text: string;
  look: string;
  question: string;
};
export type Place = {
  id: string;
  title: string;
  english: string;
  tag: string;
  era: string;
  region: string;
  intro: string;
  source: { title: string; url: string };
  stops: Stop[];
};

export const places: Place[] = [
  {
    id: 'longmen', title: '龙门石窟', english: 'LONGMEN GROTTOES', tag: '石刻艺术', era: '北魏 · 唐', region: '洛阳 · 伊水两岸',
    intro: '沿着伊水，走近崖壁上的佛教造像。从北魏到唐代，在石刻中观察审美与文化的变化。龙门石窟于 2000 年列入《世界遗产名录》。',
    source: { title: '龙门石窟官网 · 关于龙门', url: 'https://lmsk.cn/Gywm' },
    stops: [
      { id: 'fengxian', title: '奉先寺', subtitle: '在群像之间，感受唐代气象', text: '奉先寺建于唐高宗时期，是龙门规模最大的摩崖造像群。以卢舍那佛为中心的群像，展示了唐代石刻造像艺术。观看时，可以在整体构图与局部表情之间来回比较。', look: '先看群像的整体关系，再看主尊的神态与衣纹。', question: '奉先寺有哪些值得看的细节？' },
      { id: 'binyang', title: '宾阳中洞', subtitle: '从北魏的皇家洞窟开始', text: '宾阳中洞是北魏宣武帝为父母营造的功德窟，也是龙门北魏时期有代表性的皇家洞窟。先看主像，再观察周围造像如何共同构成一个空间。', look: '比较主像与周围造像的姿态、衣纹和位置关系。', question: '宾阳中洞为什么具有代表性？' },
      { id: 'lianhua', title: '莲花洞', subtitle: '仰观大莲花，细读壁面造像', text: '莲花洞因窟顶的高浮雕莲花得名。洞内主尊为释迦牟尼立像，周围大小窟龛与壁面造像共同构成北魏石刻空间。沉浸场景内附窟顶、主尊和小龛的不同实拍对照。', look: '对照实拍理解窟顶莲花、主尊立姿与壁面小龛。', question: '莲花洞有哪些主要造像特点？' },
    ],
  },
  {
    id: 'museum', title: '洛阳古墓博物馆', english: 'ANCIENT TOMB MUSEUM', tag: '地下历史', era: '西汉至宋金', region: '洛阳 · 机场路',
    intro: '从墓室建筑到壁画与随葬品，走近古人对生活和身后世界的想象。馆内搬迁复原了西汉至宋金时期的典型墓葬。',
    source: { title: '洛阳古墓博物馆官网 · 探索', url: 'https://www.gumumuseum.com/relic/205' },
    stops: [
      { id: 'murals', title: '北宋宋四郎墓', subtitle: '从宴饮壁画读宋代生活', text: '宋四郎墓的砖室以砖雕和彩绘表现宅院空间，夫妇对饮图是其中的重要画面。', look: '观察帷幔、桌案和砖雕斗拱。', question: '应该怎样看墓室壁画？' },
      { id: 'jingling', title: '北魏宣武帝景陵地宫', subtitle: '邙山之下的北魏帝陵', text: '景陵是北魏宣武帝的陵墓，位于洛阳古墓博物馆西侧。', look: '把地表陵冢与地下遗存联系起来观察。', question: '景陵如何被辨识？' },
      { id: 'bu-qianqiu', title: '西汉卜千秋壁画墓', subtitle: '墓顶画带里的天界', text: '卜千秋壁画墓的墓顶绘有日月、神兽和墓主夫妇的升仙图像。', look: '沿脊顶画带观察人物与天象。', question: '墓顶壁画表现了什么？' },
    ],
  },
  {
    id: 'temple', title: '白马寺', english: 'WHITE HORSE TEMPLE', tag: '寺院文化', era: '始建于东汉', region: '洛阳 · 城东',
    intro: '穿过院落与殿堂，了解佛教传入中国的历史。白马寺创建于公元 68 年，是佛教传入中国后兴建的第一座官办寺院。',
    source: { title: '文化和旅游部 · 白马寺', url: 'https://www.mct.gov.cn/preview/special/3578/3597/201203/t20120330_235404.html' },
    stops: [
      { id: 'gate', title: '山门与石马', subtitle: '从门前石马读寺名', text: '山门外的石马让人联想到白马驮经的建寺传说。', look: '从门前开地观察山门和石马的布局。', question: '白马寺的名字是怎么来的？' },
      { id: 'forecourt', title: '天王殿前院', subtitle: '沿寺院中轴进入前院', text: '天王殿与白马寺其他主要殿堂沿院落中轴展开。', look: '比较院落的尺度和殿堂的位置。', question: '天王殿与山门的位置关系是什么？' },
      { id: 'exchange', title: '国际佛殿区', subtitle: '三种建筑风格，一段文化交流', text: '白马寺在中国佛教史中具有重要地位，被称为“释源”“祖庭”。这些称谓，体现了它与佛教传播和僧院发展之间的联系。', look: '结合寺院历史，理解称谓背后的文化意义。', question: '为什么称白马寺为“释源”？' },
    ],
  },
  {
    id: 'mountain', title: '老君山', english: 'LAOJUN MOUNTAIN', tag: '山水与道教', era: '伏牛山脉', region: '洛阳 · 栾川',
    intro: '在伏牛山的峰林之间，寻找自然地貌与道教文化的交汇。老君山位于栾川，既有山岳景观，也有与老子相关的地方传说。',
    source: { title: '河南省政府台办 · 老君山风景区', url: 'https://ytsc.rootinhenan.gov.cn/sitesources/ytsc/page_pc/hnly/fjms/article69e1d1bf39194836b078eafe9e0f24de.html' },
    stops: [
      { id: 'summit', title: '金顶道观群', subtitle: '循着阶梯，望向双峰金顶', text: '山顶老君庙是老君山道教文化景观的重要组成部分。把建筑放回山势中观察，可以理解山岳景观与宗教空间之间的关系。', look: '观察建筑与山脊、台阶和周围峰林的关系。', question: '山顶建筑可以怎样欣赏？' },
      { id: 'ten-mile', title: '十里画屏', subtitle: '沿栈道看花岗岩峰林', text: '十里画屏沿途可以观察岩壁、山谷和连绵峰林。悬空栈道让视角随着行走变化。', look: '比较岩壁近景、栈道走向与远山轮廓。', question: '十里画屏有什么景观？' },
      { id: 'laozi-plaza', title: '老子文化苑广场', subtitle: '从广场中轴走近老子铜像', text: '老子文化苑通过铜像、广场和题刻讲述老子文化。铜像位于文化苑中轴线上。', look: '对照铜像、台座和广场的空间关系。', question: '老子文化苑如何呈现老子文化？' },
    ],
  },
];

export function demoReply(question: string, place: Place, stop: Stop): string {
  if (/票|开放|几点|天气|索道|预约|价格|实时|怎么去/.test(question)) {
    return '这类信息会随日期和运营安排变化，本原型没有接入实时数据。请通过景点概览中的官方资料和地图入口核实；当前不提供实时票价、开放或天气结论。';
  }
  if (question === stop.question || /介绍|历史|为什么|特色|代表|来源|修炼|建筑|壁画|器物|交融|名字|释源/.test(question)) {
    return `关于${place.title}的「${stop.title}」，目前整理的参考内容是：\n\n${stop.text}\n\n这是预设演示回答，尚未连接大模型，也未执行检索。正式版本会基于核对后的资料回答与追问。`;
  }
  if (/细节|观察|哪里|什么|看|再|详细|它|这个/.test(question)) {
    return `可以先试着这样观察：${stop.look}\n\n当前仍围绕「${stop.title}」展示预设内容；这里尚不具备真实的多轮理解能力。你可以点击下方来源核对原始介绍。`;
  }
  return `这是导游问答的交互演示，尚未接入真实 AI，因此暂时无法回答这个具体问题。你可以试试推荐问题，或阅读「${stop.title}」的讲解与资料来源。`;
}

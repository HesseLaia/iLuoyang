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
      { id: 'binyang', title: '宾阳中洞', subtitle: '从北魏的皇家洞窟开始', text: '宾阳中洞是北魏宣武帝为父母营造的功德窟，也是龙门北魏时期有代表性的皇家洞窟。先看主像，再观察周围造像如何共同构成一个空间。', look: '比较主像与周围造像的姿态、衣纹和位置关系。', question: '宾阳中洞为什么具有代表性？' },
      { id: 'fengxian', title: '奉先寺', subtitle: '在群像之间，感受唐代气象', text: '奉先寺建于唐高宗时期，是龙门规模最大的摩崖造像群。以卢舍那佛为中心的群像，展示了唐代石刻造像艺术。观看时，可以在整体构图与局部表情之间来回比较。', look: '先看群像的整体关系，再看主尊的神态与衣纹。', question: '奉先寺有哪些值得看的细节？' },
      { id: 'reading', title: '读懂石窟', subtitle: '从一尊造像，看到文化交汇', text: '龙门造像包含佛、菩萨、弟子、护法及多样装饰题材。这里的艺术吸收了外来佛教艺术，也融入中国本土文化，呈现出佛教艺术中国化的过程。', look: '找一处衣纹或装饰，想想它与整体造像的关系。', question: '为什么说龙门体现了文化交融？' },
    ],
  },
  {
    id: 'museum', title: '洛阳古墓博物馆', english: 'ANCIENT TOMB MUSEUM', tag: '地下历史', era: '西汉至宋金', region: '洛阳 · 机场路',
    intro: '从墓室建筑到壁画与随葬品，走近古人对生活和身后世界的想象。馆内搬迁复原了西汉至宋金时期的典型墓葬。',
    source: { title: '洛阳古墓博物馆官网 · 探索', url: 'https://www.gumumuseum.com/relic/205' },
    stops: [
      { id: 'architecture', title: '墓室建筑', subtitle: '地下空间，也有自己的秩序', text: '博物馆展示的墓葬跨越多个历史时期。可以先观察墓室的形状、结构和布局，再比较不同墓葬的差异。具体展品的年代与名称，以现场说明牌为准。', look: '留意墓室的入口、顶部与各空间的连接方式。', question: '参观墓室建筑时应该看什么？' },
      { id: 'murals', title: '古代壁画', subtitle: '在墙面上，寻找古人的世界', text: '墓室壁画是馆内重要的展示内容。阅读壁画时，可以从人物、动物、场景与构图入手；对图像含义的理解，需要结合年代和展品说明。', look: '先辨认图像，再阅读标签，区分看到的内容与解释。', question: '应该怎样看墓室壁画？' },
      { id: 'objects', title: '随葬器物', subtitle: '从器物，重新认识日常生活', text: '随葬品与砖雕等材料，与墓室建筑一起构成了展览内容。可以比较器物的形态与装饰，思考这些材料如何帮助我们理解古代社会。', look: '观察器形和装饰；用途以展品说明为准。', question: '器物和墓室有什么关系？' },
    ],
  },
  {
    id: 'temple', title: '白马寺', english: 'WHITE HORSE TEMPLE', tag: '寺院文化', era: '始建于东汉', region: '洛阳 · 城东',
    intro: '穿过院落与殿堂，了解佛教传入中国的历史。白马寺创建于公元 68 年，是佛教传入中国后兴建的第一座官办寺院。',
    source: { title: '文化和旅游部 · 白马寺', url: 'https://www.mct.gov.cn/preview/special/3578/3597/201203/t20120330_235404.html' },
    stops: [
      { id: 'origin', title: '白马驮经', subtitle: '从名字，走近一段文化记忆', text: '白马寺的营建与“永平求法”的叙事相连。白马驮载佛经而来的故事，也与寺名的由来相关。讲述时，应留意文献记载与传说叙事的区别。', look: '从寺名出发，了解文化交流的历史背景。', question: '白马寺的名字是怎么来的？' },
      { id: 'halls', title: '院落与殿堂', subtitle: '沿着建筑轴线，慢慢前行', text: '白马寺主要殿堂包括天王殿、大佛殿、大雄殿、接引殿与毗卢阁。寺院历经兴废与重修，今天的建筑不能简单视为东汉原物。', look: '比较各院落的尺度、殿堂位置和前后关系。', question: '今天看到的建筑都是东汉的吗？' },
      { id: 'exchange', title: '国际佛殿区', subtitle: '三种建筑风格，一段文化交流', text: '白马寺在中国佛教史中具有重要地位，被称为“释源”“祖庭”。这些称谓，体现了它与佛教传播和僧院发展之间的联系。', look: '结合寺院历史，理解称谓背后的文化意义。', question: '为什么称白马寺为“释源”？' },
    ],
  },
  {
    id: 'mountain', title: '老君山', english: 'LAOJUN MOUNTAIN', tag: '山水与道教', era: '伏牛山脉', region: '洛阳 · 栾川',
    intro: '在伏牛山的峰林之间，寻找自然地貌与道教文化的交汇。老君山位于栾川，既有山岳景观，也有与老子相关的地方传说。',
    source: { title: '河南省政府台办 · 老君山风景区', url: 'https://ytsc.rootinhenan.gov.cn/sitesources/ytsc/page_pc/hnly/fjms/article69e1d1bf39194836b078eafe9e0f24de.html' },
    stops: [
      { id: 'peaks', title: '峰林景观', subtitle: '先看山，再认识地貌', text: '老君山属于伏牛山地区。峰林、石林与山脊构成了这里的自然景观。可以比较岩壁与山峰的形态，从观察进入对地质景观的了解。', look: '比较远近山峰的轮廓与层次。', question: '老君山的自然景观有什么特色？' },
      { id: 'laozi', title: '道教文化', subtitle: '在山间，听见地方传说', text: '老君山的名称与老子相关的归隐修炼传说相联系。参观时，可以了解这些传说如何塑造地方文化，同时把传说与可核实的历史区分开。', look: '注意建筑名称与老君文化之间的联系。', question: '老子在这里修炼是确定的历史吗？' },
      { id: 'summit', title: '金顶道观群', subtitle: '循着阶梯，望向双峰金顶', text: '山顶老君庙是老君山道教文化景观的重要组成部分。把建筑放回山势中观察，可以理解山岳景观与宗教空间之间的关系。', look: '观察建筑与山脊、台阶和周围峰林的关系。', question: '山顶建筑可以怎样欣赏？' },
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

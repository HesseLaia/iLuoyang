import type { ImmersiveGuide } from './immersive-guides';

export const longmenExtraGuides: Record<string, ImmersiveGuide> = {
  "longmen-binyang": {
    "placeId": "longmen",
    "stopId": "binyang",
    "title": "宾阳中洞",
    "kicker": "BINYANG CENTRAL CAVE / A NORTHERN WEI CHAPTER",
    "motto": "石室清音",
    "line": "从洞内群像，到礼佛图的历史回望。",
    "source": {
      "title": "龙门石窟官网 · 宾阳中洞",
      "url": "https://www.lmsk.cn/Gywm_id_5.html"
    },
    "sceneNotice": "背景为 AI 艺术化场景，非实景照片或考古复原。人物、纹饰与光照含艺术化调整。",
    "sceneCredit": "AI 艺术化场景",
    "materialSource": "/scenes/longmen/CREDITS.md",
    "scenes": [
      {
        "title": "宾阳中洞 · 石室群像",
        "short": "洞内总览",
        "image": "/scenes/longmen/binyang-art-v1.png",
        "alt": "依据宾阳中洞参考图生成的暖色洞内群像艺术化场景，非实拍或精确复原",
        "initial": {
          "x": 0.5,
          "y": 0.49,
          "zoom": 1.08
        },
        "minZoom": 1.02,
        "maxZoom": 1.42,
        "subtitle": "主尊、陪侍与衣纹，共同展开北魏的造像语言。",
        "points": [
          {
            "id": "binyang-buddha",
            "title": "释迦牟尼主尊",
            "en": "Shakyamuni, the Principal Buddha",
            "x": 0.501,
            "y": 0.441,
            "note": "北魏皇家洞窟 · 正壁主尊",
            "body": "宾阳中洞由北魏宣武帝为父母营造，开凿于公元500年至523年，是龙门北魏皇家造窟的重要代表。洞内中央的释迦牟尼坐像占据正壁中心，身后的背光与周围陪侍共同组织出鲜明的主次关系。\n\n实拍中的主尊结跏趺坐，右手举起，面部带有微微的笑意。清瘦的面颊、修长的颈部与宽大的袈裟相互映衬，呈现出与奉先寺唐代巨像不同的造型气质。\n\n主尊的意义不仅在于单体形象，也在于它与整间洞窟的联系。左右延展的造像与上方装饰围绕中央坐像展开，使皇家营造的规模与北魏雕塑的细致表现汇聚在同一空间。",
            "bodyEn": "Binyang Central Cave was commissioned by Northern Wei emperor Xuanwu in memory of his parents and carved between 500 and 523 CE. Shakyamuni occupies the centre of the rear wall, framed by a halo and attendant figures.\n\nThe photograph shows the Buddha seated with crossed legs and a raised right hand. A slight smile, lean cheeks, an elongated neck and broad robes give the figure a character distinct from the monumental Tang images at Fengxian.\n\nIts presence also depends on its setting. Sculpture extending to either side and ornament above the figure organise the cave around the seated Buddha, bringing imperial ambition and detailed Northern Wei carving into a shared space.",
            "sources": [
              {
                "title": "龙门石窟官网 · 宾阳中洞",
                "url": "https://www.lmsk.cn/Gywm_id_5.html"
              }
            ],
            "look": "",
            "question": "",
            "media": [
              {
                "image": "/scenes/longmen/binyang-main-real.jpg",
                "alt": "宾阳中洞中央释迦牟尼坐像与正壁陪侍实拍",
                "altEn": "Photograph of the seated Shakyamuni and rear-wall attendants in Binyang Central Cave",
                "caption": "主尊实拍 · 中央坐像",
                "credit": "摄影：Gary Todd · CC0 1.0 · 实拍预览文件未经 AI 重绘或补损",
                "url": "https://www.flickr.com/photos/101561334@N08/10243650755"
              }
            ]
          },
          {
            "id": "binyang-ensemble",
            "title": "三壁群像",
            "en": "An Ensemble across Three Walls",
            "x": 0.736,
            "y": 0.505,
            "note": "整体布局 · 主尊、陪侍与侧壁造像",
            "body": "宾阳中洞共有十一尊大像：正壁一组五尊，南北两壁各一组三尊。正壁以释迦牟尼为中心，两侧为弟子和菩萨；侧壁的立像将造像空间延伸到观看者两旁，形成围合的布局。\n\n这张内景照片同时收入中央坐佛与两侧立像，显出雕塑并非平铺在一面石墙上。人物的高低、距离和姿态共同构成层次，背光、衣纹与壁面纹饰又把各部分联系起来。\n\n群像的秩序来自整个洞窟的配合。中央与两侧、坐姿与立姿之间既有区别，也彼此呼应，让进入洞窟后的视线自然汇向正壁主尊。",
            "bodyEn": "The cave contains eleven major images: five on the rear wall and three on each side wall. Shakyamuni is flanked by disciples and bodhisattvas, while standing figures on the side walls extend the sculptural setting around the viewer.\n\nThe interior photograph brings the seated Buddha and side figures into one view. Differences in height, position and posture create depth; halos, drapery and carved surfaces connect the separate parts.\n\nThe ensemble depends on the cave as a whole. Central and lateral positions, seated and standing forms establish contrasts and echoes that direct attention towards the principal Buddha.",
            "sources": [
              {
                "title": "龙门石窟官网 · 宾阳中洞",
                "url": "https://www.lmsk.cn/Gywm_id_5.html"
              }
            ],
            "look": "",
            "question": "",
            "media": [
              {
                "image": "/scenes/longmen/binyang-reference.jpg",
                "alt": "用户提供的宾阳中洞内景实拍，中央坐佛、两侧陪侍及侧壁立像共同入画",
                "altEn": "User-supplied photograph of Binyang Central Cave, with the seated central Buddha, attendants and standing side-wall figures",
                "caption": "整体实拍 · 宾阳中洞造像与衣纹对照",
                "credit": "用户提供参考图 · 1920 × 1274 · 原文件未重绘；原始摄影署名与许可待补核",
                "url": "/scenes/longmen/binyang-reference.jpg"
              }
            ]
          },
          {
            "id": "binyang-robes",
            "title": "褒衣博带与衣纹",
            "en": "Broad Robes and Flowing Folds",
            "x": 0.278,
            "y": 0.65,
            "note": "北魏造像风格 · 宽袍与线条",
            "body": "宾阳中洞的造像以宽袍大袖和流畅衣纹见长。景区资料用“秀骨清像”“褒衣博带”概括其风格，修长的形体与舒展的衣裳共同构成了北魏晚期龙门造像鲜明的面貌。\n\n实拍中，陪侍造像胸前与下身的衣纹连续下垂，弧线在身体轮廓之间衔接。较密的褶皱与宽阔的衣面交替出现，既交代衣料的垂落，也使直立的人物具有柔和的节奏。\n\n这一热点以照片可见的线条和体量为重点。宽衣与修长身形之间的配合，将佛教造像转化为具有中原审美特点的雕塑语言，亦呈现出佛教艺术在本土发展中的变化。",
            "bodyEn": "Broad sleeves and flowing folds are characteristic of Binyang sculpture. The site describes its style through slender figures and ample robes, a distinctive expression of late Northern Wei art at Longmen.\n\nIn the photograph, folds descend across the attendants’ chests and lower bodies. Closely spaced lines alternate with broader surfaces, suggesting falling cloth and giving the upright figures a gentle rhythm.\n\nThis point focuses on visible lines and volume. The relationship between generous clothing and elongated bodies expresses a local sculptural aesthetic within the development of Buddhist art in China.",
            "sources": [
              {
                "title": "龙门石窟官网 · 宾阳中洞",
                "url": "https://www.lmsk.cn/Gywm_id_5.html"
              }
            ],
            "look": "",
            "question": "",
            "media": [
              {
                "image": "/scenes/longmen/binyang-robes-real.jpg",
                "alt": "宾阳中洞侧壁立像及陪侍造像实拍，宽袖与下垂衣纹清晰可见",
                "altEn": "Photograph of standing figures and their broad sleeves and descending drapery in Binyang Central Cave",
                "caption": "局部实拍 · 侧壁衣纹",
                "credit": "摄影：Gary Todd · CC0 1.0 · 实拍预览文件未经 AI 重绘或补损",
                "url": "https://www.flickr.com/photos/101561334@N08/10257570325/"
              }
            ]
          }
        ],
        "id": "chamber",
        "travelLabel": "进入礼佛图专题"
      },
      {
        "title": "皇后礼佛图 · 历史回望",
        "short": "礼佛图专题",
        "image": "/scenes/longmen/empress-art-v1.png",
        "alt": "依据皇后礼佛图历史照片创作的暖色浅浮雕艺术化场景，人物和细节有重绘，非原作复原",
        "initial": {
          "x": 0.5,
          "y": 0.5,
          "zoom": 1.08
        },
        "minZoom": 1.02,
        "maxZoom": 1.42,
        "subtitle": "历史主题的艺术化重绘；热点内对照历史照片与残存洞壁。",
        "points": [
          {
            "id": "empress-procession",
            "title": "帝后礼佛的队列",
            "en": "Imperial Offering Processions",
            "x": 0.399,
            "y": 0.447,
            "note": "同窟配对作品 · 皇家供养人的礼佛场面",
            "body": "宾阳中洞原有帝王与皇后两组礼佛浮雕，与洞内佛像共同构成皇家供养的宗教空间。它们把礼佛活动转化为连续的人物队列，使供养人及随从的形象留在石壁之上。\n\n配图展示的是与皇后图同出此洞的《孝文帝礼佛图》，用于对照皇家队列的组织，并非皇后图本身。人物前后相随，仪仗、供物与衣冠共同表现礼仪的秩序；人物之间的遮挡又使有限的浮雕厚度具有空间层次。\n\n帝、后两幅作品可以放在同一洞窟的背景下理解。它们分别以不同的皇家供养人为中心，围绕向佛像奉献的主题展开，将宫廷仪礼与佛教信仰联系起来。",
            "bodyEn": "Binyang Central Cave originally contained paired processions of an emperor and an empress. Together with the Buddhist images, they formed a setting for royal devotional giving.\n\nThe accompanying photograph shows Emperor Xiaowen and his entourage, the companion to the Empress Procession from the same cave. It is a comparison image, rather than a photograph of the empress relief. Attendants, ceremonial objects and offerings organise the procession, while overlapping bodies create depth in shallow stone carving.\n\nThe two works belong to the same architectural and devotional context. Each centres on a royal donor, linking court ceremony with Buddhist giving.",
            "sources": [
              {
                "title": "纳尔逊–阿特金斯艺术博物馆 · 皇后礼佛图",
                "url": "https://art.nelson-atkins.org/objects/8976/offering-procession-of-the-empress-as-donor-with-her-cour"
              },
              {
                "title": "大都会艺术博物馆 · 孝文帝礼佛图",
                "url": "https://www.metmuseum.org/art/collection/search/42707"
              }
            ],
            "look": "",
            "question": "",
            "media": [
              {
                "image": "/scenes/longmen/imperial-procession-met.jpg",
                "alt": "同出宾阳中洞的孝文帝礼佛图，现藏大都会艺术博物馆，作为皇后图配对作品对照",
                "altEn": "Emperor Xiaowen and his entourage, the companion relief from Binyang Central Cave, now at The Metropolitan Museum of Art",
                "caption": "配对作品对照 · 孝文帝礼佛图（非皇后图）",
                "credit": "The Metropolitan Museum of Art · Open Access / Public Domain · 600 × 450 展示图，未重绘",
                "url": "https://www.metmuseum.org/art/collection/search/42707"
              }
            ]
          },
          {
            "id": "empress-drapery",
            "title": "衣纹中的行进感",
            "en": "Movement through Drapery",
            "x": 0.609,
            "y": 0.711,
            "note": "浮雕艺术 · 人物层次与线条节奏",
            "body": "礼佛图的队列以浅浮雕表现人物和衣裳，层层叠置的身体与连续的褶纹，使石面具有行进中的节奏。修长的身形、垂落的长袖和轻缓转折的衣线，将礼仪场面的庄重与人物的动势联系起来。\n\n队伍中的头部、肩部与手臂交错出现，前后遮挡让有限的雕刻厚度产生空间层次。长衣的弧线引导视线沿画面移动，人物并不只是彼此孤立的轮廓，而是共同构成一段连续的场面。\n\n本点附皇后礼佛图局部拓片，以纸上墨色记录衣纹的走向。拓片的折痕与缺损属于资料自身的保存状态，不能直接当作石面的裂纹。艺术化背景延续这一观看主题，其中新增的衣饰纹样与人物细部不作为北魏服饰制度或原作形态的证据。",
            "bodyEn": "The procession uses shallow relief to give figures and clothing a sense of forward movement. Slender bodies, long sleeves and gently curving folds connect ceremonial dignity with measured motion.\n\nOverlapping heads, shoulders and arms create depth within a limited thickness of stone. Curves in the robes carry the eye across the panel, joining the figures into a continuous scene.\n\nThe accompanying ink rubbing records the direction of the folds on paper. Folds and losses in the paper are not necessarily cracks in the original stone. The artistic background follows the same visual theme, but its added patterns and figure details are not evidence for Northern Wei dress or the original relief.",
            "sources": [
              {
                "title": "纳尔逊–阿特金斯艺术博物馆 · 皇后礼佛图",
                "url": "https://art.nelson-atkins.org/objects/8976/offering-procession-of-the-empress-as-donor-with-her-cour"
              }
            ],
            "look": "",
            "question": "",
            "media": [
              {
                "image": "/scenes/longmen/empress-rubbing.jpg",
                "alt": "皇后礼佛图局部拓片，纸面墨色记录人物衣纹，保留纸张折痕和缺损",
                "altEn": "Ink rubbing of part of the Empress Procession, recording drapery lines and retaining folds and losses in the paper",
                "caption": "资料对照 · 皇后礼佛图衣纹拓片",
                "credit": "Smithsonian National Museum of Asian Art · FSC-R-264 · 纸本拓片，非石刻照片；使用条件见来源",
                "url": "https://asia-archive.si.edu/object/FSC-R-264/"
              }
            ]
          },
          {
            "id": "empress-dispersal",
            "title": "浮雕的流散与留痕",
            "en": "Dispersal and the Traces Left Behind",
            "x": 0.804,
            "y": 0.398,
            "note": "整体主题入口 · 历史照片与残存洞壁",
            "body": "对照图的左侧保存礼佛队列的历史影像，右侧展示浮雕被移除后的洞壁。两种记录放在一起，让原有的图像与遗址上的缺失形成直观联系；右侧的空缺不能理解为洞窟最初的设计。\n\n纳尔逊–阿特金斯艺术博物馆的来源记录记载，皇后礼佛图在二十世纪三十年代遭到破坏并以碎片流入市场，馆方后来购入相关残片，重新拼接并对缺失部分作了补配。现有馆藏因此也需要区分原石与修补部分。\n\n历史照片、残存洞壁和异地保存的浮雕，分别留下作品经历的不同线索。它们共同提示，文物的价值既在雕刻本身，也在原有位置、空间关系及其流传过程中保存下来的记录。",
            "bodyEn": "The comparison places an archival view of the procession beside the wall after its removal. The missing area is part of the site’s later history, rather than its original design.\n\nThe Nelson–Atkins Museum’s provenance record describes destruction and sale in fragments during the 1930s. Pieces later acquired for the museum were reassembled, with missing areas filled. The surviving museum object therefore includes both original stone and restoration.\n\nArchival photographs, the remaining wall and the displaced relief preserve different parts of its history. The work’s significance lies in the carving, its original setting and the records that connect these traces.",
            "sources": [
              {
                "title": "纳尔逊–阿特金斯艺术博物馆 · 皇后礼佛图",
                "url": "https://art.nelson-atkins.org/objects/8976/offering-procession-of-the-empress-as-donor-with-her-cour"
              },
              {
                "title": "大都会艺术博物馆 · 孝文帝礼佛图",
                "url": "https://www.metmuseum.org/art/collection/search/42707"
              }
            ],
            "look": "",
            "question": "",
            "media": [
              {
                "image": "/scenes/longmen/empress-comparison-reference.jpg",
                "alt": "用户提供的皇后礼佛图对照资料，左为历史照片中的礼佛浮雕，右为浮雕缺失后的洞壁",
                "altEn": "User-supplied comparison: an archival photograph of the Empress Procession relief on the left and the wall after its removal on the right",
                "caption": "历史与现状对照资料 · 皇后礼佛图与残存洞壁",
                "credit": "用户提供对照图 · 1920 × 1080 · 左侧为历史照片，并非现存原位全貌；摄影署名与许可待补核",
                "url": "/scenes/longmen/empress-comparison-reference.jpg"
              }
            ]
          }
        ],
        "id": "empress",
        "travelLabel": "返回洞内总览",
        "notice": "背景为皇后礼佛图历史主题的 AI 艺术化重绘，非考古复原，也非今天洞壁的实景。历史照片与现状对照另附于讲解面板。",
        "credit": "AI 历史主题示意（非考古复原）"
      }
    ]
  },
  "longmen-lianhua": {
    "placeId": "longmen",
    "stopId": "lianhua",
    "title": "莲花洞",
    "kicker": "LIANHUA CAVE / A LOTUS ABOVE",
    "motto": "仰见莲华",
    "line": "从窟顶莲花，到石壁上层层展开的造像。",
    "source": {
      "title": "龙门石窟官网 · 莲花洞",
      "url": "https://www.lmsk.cn/Gywm_id_5.html"
    },
    "sceneNotice": "背景为依据实拍参考生成的 AI 艺术化场景，非考古复原；原有残损与造像细节请以面板实拍为准。",
    "sceneCredit": "AI 艺术化场景",
    "materialSource": "/scenes/longmen/CREDITS.md",
    "scenes": [
      {
        "id": "lotus",
        "title": "莲花洞 · 仰见莲华",
        "short": "洞内总览",
        "image": "/scenes/longmen/lianhua-art-v1.png",
        "alt": "莲花洞暖色艺术化内景，窟顶莲花、头部残损的主尊立像及壁面小龛，非实拍或考古复原",
        "initial": {
          "x": 0.5,
          "y": 0.43,
          "zoom": 1.06
        },
        "minZoom": 1.02,
        "maxZoom": 1.42,
        "subtitle": "窟顶莲花、主尊立像与壁面小龛，展开三种观看尺度。",
        "points": [
          {
            "id": "lianhua-lotus",
            "title": "窟顶大莲花",
            "en": "The Great Ceiling Lotus",
            "x": 0.507,
            "y": 0.197,
            "note": "莲花洞得名之处 · 高浮雕窟顶",
            "body": "莲花洞因窟顶的一朵高浮雕莲花而得名，是龙门石窟北魏洞窟中的代表之一。花心与周围展开的花瓣占据洞顶的中心，使进入洞窟后的视线从壁面造像延伸到上方。\n\n实拍中，圆形花心排列着莲子状的凸起，宽厚花瓣向外铺展，外缘又以连续的装饰带围合。凸起的花瓣与凹入的间隙形成明暗变化，让坚硬石面具有层层展开的形态。\n\n窟顶雕刻与下方造像共同构成整个空间的艺术面貌。这里的讲解以可见结构为依据，所附照片保留了现有缺损与石色，便于对照莲花的实际轮廓和浮雕层次。",
            "bodyEn": "Lianhua, or Lotus Flower Cave, takes its name from the large lotus carved in high relief on its ceiling. A Northern Wei cave at Longmen, it draws attention from the wall images towards the centre overhead.\n\nIn the photograph, seed-like forms fill the circular centre, broad petals spread outwards and a continuous ornamental band encloses the flower. Projections and recesses create changing light and shadow across the stone.\n\nThe ceiling and the sculpture below belong to one artistic setting. The accompanying photograph retains the actual losses and stone colour, providing a reference for the lotus outline and relief depth.",
            "sources": [
              {
                "title": "龙门石窟官网 · 莲花洞",
                "url": "https://www.lmsk.cn/Gywm_id_5.html"
              },
              {
                "title": "UNESCO · 龙门石窟申遗资料（莲花洞窟顶实测及图版）",
                "url": "https://whc.unesco.org/uploads/nominations/1003.pdf"
              }
            ],
            "media": [
              {
                "image": "/scenes/longmen/lianhua-ceiling-real.jpg",
                "alt": "莲花洞窟顶大莲花仰视实拍，花心与宽厚花瓣及周围装饰带可见",
                "altEn": "Upward photograph of the great ceiling lotus at Lianhua Cave, showing its centre, petals and surrounding band",
                "caption": "局部实拍 · 窟顶高浮雕莲花",
                "credit": "摄影：Gary Todd · CC0 1.0 · 实拍预览文件未经 AI 重绘或补损",
                "url": "https://www.flickr.com/photos/101561334@N08/10242227536/"
              }
            ],
            "look": "",
            "question": ""
          },
          {
            "id": "lianhua-buddha",
            "title": "释迦牟尼立像",
            "en": "The Standing Shakyamuni",
            "x": 0.493,
            "y": 0.663,
            "note": "正壁主尊 · 立姿与陪侍",
            "body": "莲花洞正壁主尊为站立的释迦牟尼，景区介绍将其解释为云游讲经说法的形象。洞内的主要组合为一佛、二弟子和二菩萨，与宾阳中洞中央主尊的坐姿形成清晰对照。\n\n实拍中的主尊以直立身体构成纵向轮廓，宽大的袈裟沿躯干垂落，背光与周围壁面把主体衬托出来。左右陪侍与正壁主尊共同组织出有主次的空间关系，使造像与整间洞窟相互联系。\n\n今天的造像存在明显残损，照片保留了这些现状。缺失的头部与局部形体不由生成图补作历史结论；本点着重介绍仍可辨认的立姿、衣纹和群像关系。",
            "bodyEn": "The principal image on the rear wall is a standing Shakyamuni, described by the site as a travelling and preaching Buddha. The main group comprises a Buddha, two disciples and two bodhisattvas, contrasting with the seated principal figure at Binyang Central Cave.\n\nIn the photograph, the upright body establishes a vertical outline. Broad robes descend along the figure, framed by the halo and wall. The attendants and principal image form a clear hierarchy within the cave.\n\nThe sculpture has substantial surviving damage, retained in the photograph. Its missing head and other losses are not reconstructed as historical fact; this account focuses on the standing pose, drapery and group relationships that remain legible.",
            "sources": [
              {
                "title": "龙门石窟官网 · 莲花洞",
                "url": "https://www.lmsk.cn/Gywm_id_5.html"
              }
            ],
            "media": [
              {
                "image": "/scenes/longmen/lianhua-main-real.jpg",
                "alt": "莲花洞主尊立像及陪侍实拍，保留主尊头部残损与原有石面",
                "altEn": "Photograph of the standing principal image and attendants at Lianhua Cave, retaining the damaged head and original stone surface",
                "caption": "主尊实拍 · 立像与现有残损",
                "credit": "摄影：Gary Todd · CC0 1.0 · 实拍预览文件未经 AI 重绘或补损",
                "url": "https://www.flickr.com/photos/101561334@N08/10256196135/"
              }
            ],
            "look": "",
            "question": ""
          },
          {
            "id": "lianhua-niches",
            "title": "壁面小龛",
            "en": "The Smaller Wall Niches",
            "x": 0.809,
            "y": 0.541,
            "note": "多层雕刻 · 大像之外的空间",
            "body": "莲花洞不仅有正壁大像，洞内还有二百余个大小窟龛。南北两壁的众多小龛和佛教故事题材，使较小的壁面成为内容密集的雕刻空间，与主尊形成不同尺度的观看层次。\n\n所附局部实拍中，龛口、背光、坐像与周围纹饰彼此交错。不同大小的轮廓分布在同一石面上，边缘的起伏和凹凸变化使壁面具有丰富层次，近看与远观获得的信息也随之不同。\n\n小龛为理解整座洞窟提供了补充。它们与主尊、窟顶莲花共同组成完整环境；本点介绍可见的空间与形态，不把生成纹样或已经模糊的局部强行指认为某个具体佛教故事。",
            "bodyEn": "Alongside its major images, Lianhua Cave contains over two hundred large and small niches. Smaller niches and Buddhist narrative subjects on the side walls establish another scale of viewing.\n\nThe detail photograph shows niche openings, halos, seated figures and ornament overlapping across the stone surface. Variations in outline and relief create multiple layers that become clearer at close range.\n\nThese smaller carvings complement the principal images and ceiling lotus as parts of a single environment. This point describes visible space and form without assigning a specific narrative to generated patterns or indistinct details.",
            "sources": [
              {
                "title": "龙门石窟官网 · 莲花洞",
                "url": "https://www.lmsk.cn/Gywm_id_5.html"
              }
            ],
            "media": [
              {
                "image": "/scenes/longmen/lianhua-niches-real.jpg",
                "alt": "莲花洞壁面小龛局部实拍，多组坐像与龛口沿石面排列",
                "altEn": "Detail photograph of small seated figures and niche openings on a wall of Lianhua Cave",
                "caption": "局部实拍 · 壁面小龛与坐像",
                "credit": "摄影：Gary Todd · CC0 1.0 · 实拍预览文件未经 AI 重绘或补损",
                "url": "https://www.flickr.com/photos/101561334@N08/10256269023/"
              }
            ],
            "look": "",
            "question": ""
          }
        ]
      }
    ]
  }
};

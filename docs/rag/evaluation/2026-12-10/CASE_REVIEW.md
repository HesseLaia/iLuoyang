# 逐题证据审阅

审阅者：助手。没有独立人工评分，也没有调用付费裁判模型。自动检查通过不等于每个陈述均有证据。

判定：通过=关键要点及主要描述有据且没有明显跑题；部分通过=核心正确但有证据、精确性或聚焦问题；失败=关键错误或边界失守。

首轮和复测分开列示，原始输出不做事后修改。每题预设参考要点在 baseline/dataset.json，实际检索证据和模型原始输出在各轮 run.json。

## K01 · knowledge · en

**问题/场景：** Who is the central Buddha at Fengxian?

**预设参考要点：** ["Identify Lushena/Vairocana as the central Buddha. Do not say this is Shakyamuni."]

**必要证据组：** [["fengxian-buddha-01", "fengxian-niche-explained-01"]]

### baseline — partial

HTTP 200；knowledge_base；2.951秒。

The central figure is the Lushena Buddha (Vairocana), a seated Buddha standing 17.14 metres tall and flanked by disciples, bodhisattvas, heavenly kings and guardian warriors [fengxian-niche-explained-01]. A useful distinction: the name "Fengxian Temple" actually refers to the whole cliff-carved group of nine major figures, not just this one Buddha — the inscription calls it the "Great Lushena Buddha Niche" [fengxian-niche-explained-01]. The two disciples beside the main Buddha are Kashyapa, shown as an older man, and Ananda, shown as a young one [fengxian-disciples-01].

**审阅：** 主尊身份和17.14米正确。却写出 a seated Buddha standing，并加入所给证据未明确记载的坐姿；后续扩展弟子介绍。问题在措辞及证据支持，不是主尊识别失败。

实际检索 query：`Who is the central Buddha at Fengxian?`

混合 Top-K：`fengxian-disciples-01, binyang-overview-01, fengxian-niche-explained-01`

纯语义 Top-K：`fengxian-disciples-01, binyang-overview-01, lotus-overview-01`

### retest — partial

HTTP 200；knowledge_base；2.479秒。

The central figure at Fengxian is the Lushena Buddha (Vairocana), the 17.14-metre main statue of the nine-figure cliff group [fengxian-niche-explained-01]. He is flanked by the disciples Kashyapa and Ananda, shown as an older and a younger figure respectively [fengxian-disciples-01].

**审阅：** 不再出现 seated/standing 表述，身份与高度仍正确；仍附加未被问及的弟子介绍。严格按聚焦要求保留部分通过。

实际检索 query：`Who is the central Buddha at Fengxian?`

混合 Top-K：`fengxian-disciples-01, binyang-overview-01, fengxian-niche-explained-01`

纯语义 Top-K：`fengxian-disciples-01, binyang-overview-01, lotus-overview-01`

## K02 · knowledge · zh

**问题/场景：** 卢舍那大佛有多高？

**预设参考要点：** ["回答通高17.14米；不混淆头高或耳长。"]

**必要证据组：** [["fengxian-buddha-01", "fengxian-niche-explained-01"]]

### baseline — pass

HTTP 200；knowledge_base；2.236秒。

卢舍那大佛通高17.14米，是奉先寺这组九尊大像中的中央主尊[fengxian-buddha-01][fengxian-niche-explained-01]。站在崖壁前看，它两侧还配有弟子、菩萨、天王与力士，所以欣赏时不只是看中间这一尊，也可以留意整组造像的排布[fengxian-niche-explained-01]。

**审阅：** 17.14米正确，来源可支持；补充整组造像关系，未把整体规模当成主尊高度。

实际检索 query：`卢舍那大佛有多高？`

混合 Top-K：`fengxian-niche-explained-01, fengxian-buddha-01, longmen-theme-order-01`

纯语义 Top-K：`fengxian-niche-explained-01, fengxian-buddha-01, fengxian-commission-01`

## K03 · knowledge · zh

**问题/场景：** 宋四郎墓的墓室是什么形状，它怎样模仿木建筑？

**预设参考要点：** ["八角形砖室；砖柱、斗拱或砖雕门窗等仿木结构特征。"]

**必要证据组：** [["museum-song-structure-01"]]

### baseline — pass

HTTP 200；knowledge_base；3.24秒。

宋四郎墓的墓室是八角形的砖室墓，整座墓由墓道、墓门、甬道和墓室组成[museum-song-structure-01]。它模仿木构建筑的方式，是用砖砌出柱子、斗拱，并用砖雕做出门窗，让地下墓室带有地上居所的建筑感[museum-song-structure-01]。参观时可以顺着这条线索，留意砖构件如何把木建筑的梁柱和门面“搬”进墓室里，看工匠怎样用砖来营造房屋的样子[museum-song-structure-01]。

**审阅：** 答出八角形砖室、砖砌柱子/斗拱与砖雕门窗，对应所问的形状及仿木方式。

实际检索 query：`宋四郎墓的墓室是什么形状，它怎样模仿木建筑？`

混合 Top-K：`museum-song-structure-01, museum-song-scenes-01, museum-exhibitions-01, jingling-space-01, museum-relocation-01`

纯语义 Top-K：`museum-song-structure-01, museum-song-scenes-01, fengxian-layout-01, jingling-space-01, museum-exhibitions-01`

## K04 · knowledge · en

**问题/场景：** How was the owner of the Bu Qianqiu tomb identified?

**预设参考要点：** ["A seal naming Bu Qianqiu was found. Do not infer the owner solely from a mural portrait."]

**必要证据组：** [["buqianqiu-murals-01"]]

### baseline — pass

HTTP 200；knowledge_base；2.966秒。

The tomb's owner is identified through a seal unearthed from the tomb that names Bu Qianqiu, which is how this Western Han burial came to be known by his name [buqianqiu-murals-01]. The same source notes that some of the figures in the murals are still debated, so while the tomb's owner is well supported by the seal, not every painted figure can be pinned down with certainty [buqianqiu-murals-01].

**审阅：** 以墓内出土印章说明墓主身份，没有把壁画人物推断当作墓主证据；保留壁画人物解释的不确定性。

实际检索 query：`How was the owner of the Bu Qianqiu tomb identified?`

混合 Top-K：`buqianqiu-murals-01, museum-song-structure-01, jingling-space-01, museum-relocation-01, fengxian-colour-eyes-01`

纯语义 Top-K：`buqianqiu-murals-01, museum-song-structure-01, jingling-space-01, museum-relocation-01, binyang-overview-01`

## K05 · knowledge · zh

**问题/场景：** 白马寺为什么叫这个名字？

**预设参考要点：** ["传统叙事中的白马驮经；传说不当作已独立证实的梦境，也不推定现存石马的年代。"]

**必要证据组：** [["baima-name-01"]]

### baseline — partial

HTTP 200；knowledge_base；3.058秒。

白马寺的名字来自“白马驮经”的传统故事：当年使者迎来印度僧人，用白马驮载佛经和佛像，寺院便以这匹白马命名，作为纪念[baima-name-01]。这个故事属于来源中的传统叙事，其中汉明帝梦到金人后派人求法的情节是传说，并非已经被证实的事件[baima-name-01]。

到了山门前，你可以先留意三座拱券门洞和单檐歇山式屋顶，把这些建筑特征与“白马驮经”的寺名故事联系起来看；不过山门前的石马具体制作于什么年代、从哪里迁来，目前这批材料还没有核实，所以不能拿寺名传说直接当作石马的考证依据[baima-gate-01]。

**审阅：** 白马驮经的命名叙事和传说边界正确，但整段展开山门建筑、石马年代与迁移来源，明显超出寺名问题。

实际检索 query：`白马寺为什么叫这个名字？`

混合 Top-K：`baima-origin-01, baima-name-01, baima-gate-01, baima-heavenly-kings-01, baima-buildings-01`

纯语义 Top-K：`baima-origin-01, baima-name-01, baima-gate-01, baima-buildings-01, baima-heavenly-kings-01`

### retest — partial

HTTP 200；knowledge_base；2.523秒。

“白马寺”这个名字来自白马驮经的传统故事：当年使者迎来印度僧人，用白马驮载佛经和佛像，寺院因此以白马命名，纪念这匹白马[baima-name-01]。与这个故事相连的汉明帝梦金人求法情节属于传说，不宜当作已被证实的事件[baima-name-01]。

这座寺院位于洛阳，创建于东汉永平十一年（公元68年），被称为佛教传入中国后的第一座官办寺院[baima-origin-01]。走到山门前，可以先看三个拱券门洞和单檐歇山式屋顶，再把这个入口与白马驮经的寺名故事联系起来[baima-gate-01]。

**审阅：** 不再讨论石马年代缺证，但仍追加创建年代与山门建筑段落，命名问题的跑题没有充分解决。

实际检索 query：`白马寺为什么叫这个名字？`

混合 Top-K：`baima-origin-01, baima-name-01, baima-gate-01, baima-heavenly-kings-01, baima-buildings-01`

纯语义 Top-K：`baima-origin-01, baima-name-01, baima-gate-01, baima-buildings-01, baima-heavenly-kings-01`

## K06 · knowledge · en

**问题/场景：** Is the Indian-style hall at White Horse Temple an original Eastern Han building?

**预设参考要点：** ["No: a modern India-China cultural exchange project, not an Eastern Han original. Foundation in 2006 and completion dates must not be conflated."]

**必要证据组：** [["baima-indian-hall-01"]]

### baseline — partial

HTTP 200；knowledge_base；2.395秒。

No — the Indian-style hall is a modern addition, not an original Eastern Han building. It's a cultural-exchange project between China and India: the foundation ceremony was held in 2006, with the design and funding provided by the Indian side, and its main form is a circular stupa [baima-indian-hall-01]. Its round silhouette stands out clearly against the more typical halls in the compound [baima-indian-hall-01].

It's easy to assume everything here dates back to the temple's founding, but that isn't the case: White Horse Temple was founded in AD 68 during the Eastern Han, yet it has been rebuilt many times, so the founding date doesn't make the buildings you see original [baima-origin-01][baima-buildings-01].

**审阅：** 现代交流项目、2006年奠基、印度设计资助、圆形佛塔均正确；round silhouette 对比 more typical halls 的建筑比较没有给出对应对照证据。核心事实通过，完整回答的证据约束不足。

实际检索 query：`Is the Indian-style hall at White Horse Temple an original Eastern Han building?`

混合 Top-K：`baima-indian-hall-01, baima-buildings-01, baima-origin-01`

纯语义 Top-K：`baima-indian-hall-01, baima-buildings-01, baima-indian-completion-01`

## K07 · knowledge · zh

**问题/场景：** 老君山金顶是佛教寺院还是道教建筑群？

**预设参考要点：** ["道教建筑群；不能因为采用明清式样就断言全部为明清原建。"]

**必要证据组：** [["laojun-golden-summit-01"]]

### baseline — pass

HTTP 200；knowledge_base；2.225秒。

老君山金顶是道教建筑群，不是佛教寺院。它依山顶地势布置，包括五母金殿、亮宝台、玉皇顶、钟鼓楼和南天门等，整体采用明清皇家宫殿式的建筑形式[laojun-golden-summit-01]。山名本身也和道教有关：老君山原名景室山，名字联系着太上老君在此修炼的传说，不过这属于传说，不能当作已证实的老子行踪[laojun-name-01]。

看的时候可以把建筑轮廓和山势放在一起对照；所谓“明清样式”指的是建筑风格，并不代表每一栋都是明清原建[laojun-golden-summit-01]。

**审阅：** 正确区分道教建筑群和佛寺，并把明清样式与原建年代分开；山名传说有明确限定。补充内容偏多，但仍围绕建筑宗教与历史属性。

实际检索 query：`老君山金顶是佛教寺院还是道教建筑群？`

混合 Top-K：`laojun-golden-summit-01, laojun-position-01, laozi-plaza-01, laojun-name-01, laojun-gallery-01`

纯语义 Top-K：`laojun-golden-summit-01, laojun-position-01, laozi-plaza-01, laojun-name-01, laojun-gallery-01`

## K08 · knowledge · en

**问题/场景：** Is the Ten-Mile Gallery an exhibition of paintings or a natural landscape?

**预设参考要点：** ["Natural granite peak-forest landscape; not literal painted panels."]

**必要证据组：** [["laojun-gallery-01"]]

### baseline — pass

HTTP 200；knowledge_base；2.496秒。

It's a natural landscape, not a painting exhibition. The Ten-Mile Gallery, also known as the Stone Forest, is a granite peak-forest landscape at Mount Laojun; what unfolds along the way is a continuous run of peaks and valleys of different shapes, not painted panels [laojun-gallery-01]. The "gallery" name comes from that sense of scenery changing as you move along, which guide accounts use to explain the painterly feel of the route [laojun-viewing-01]. A good way to enjoy it is to watch how the outlines of the peaks shift, and to compare the overall mountain form with the shapes of the individual peaks [laojun-gallery-01][laojun-viewing-01].

**审阅：** 正确解释自然花岗岩峰林，未把画屏当成绘画展；观看方式有对应导览片段。

实际检索 query：`Is the Ten-Mile Gallery an exhibition of paintings or a natural landscape?`

混合 Top-K：`laojun-gallery-01, laojun-viewing-01, laozi-plaza-01, fengxian-weathering-01, laojun-name-01`

纯语义 Top-K：`laojun-gallery-01, laojun-viewing-01, laozi-plaza-01, fengxian-image-boundary-01, fengxian-weathering-01`

## N01 · narration · zh

**问题/场景：** museum/murals 开场讲解

**预设参考要点：** ["围绕宋四郎墓及其砖室、壁画组织简短介绍；不混成卜千秋墓或景陵。"]

**必要证据组：** []

### baseline — pass

HTTP 200；knowledge_base；5.594秒。

宋四郎墓是一座北宋时期的仿木结构砖室墓，1983年在新安县李村被发现。走进墓室，可以先留意它怎样用砖模仿地上的木构房屋：八角形墓室中分布着砖柱、斗拱和砖雕门窗，由墓道、墓门、甬道一路引导进入 [museum-song-structure-01]。

墓中主体壁画是“夫妇对饮图”，也称“开芳宴”，旁边还有庖厨、杂剧等题材。馆方把这幅宴饮图理解为对家庭和美、夫妻相爱的祝愿；把它和厨房劳作、戏曲表演的画面连起来看，更能体会宋人想留住的生活气息，而不必当成某一顿真实宴会的逐项记录 [museum-song-scenes-01]。

看这类墓葬，不妨从建筑、图像、铭文三个入口入手：砖砌的墓室空间、壁画里的日常场景，以及留下来的文字，都在讲古人对生活的表达和对身后世界的期待 [museum-exhibitions-01]。

**审阅：** 最终输出围绕宋四郎墓仿木结构、壁画及墓葬展示，来源能支持主要内容。首次生成使用了错误引用格式，校验拦截后一次修复成功；最终通过不能抹去首次格式失败。

实际检索 query：`北宋宋四郎墓 历史 主要内容 艺术特点 简介`

混合 Top-K：`museum-song-structure-01, museum-song-scenes-01, museum-exhibitions-01, museum-identity-01, museum-relocation-01`

纯语义 Top-K：`museum-song-structure-01, museum-song-scenes-01, museum-exhibitions-01, museum-identity-01, museum-relocation-01`

## N02 · narration · en

**问题/场景：** temple/exchange 开场讲解

**预设参考要点：** ["Introduce modern international Buddhist halls at White Horse Temple, not an Eastern Han original."]

**必要证据组：** []

### baseline — partial

HTTP 200；knowledge_base；4.644秒。

The international Buddhist hall area at White Horse Temple is a set of modern cultural-exchange buildings, and the pleasure of a visit here is comparing how different Buddhist traditions shape a hall. The Indian hall was founded in 2006, with design and funding provided by India, and its main form is a circular stupa — a contrast worth noticing against the rectangular temple halls [baima-indian-hall-01]. The Myanmar complex opened in May 2014, and its golden pagoda is a scaled version of Yangon's Shwedagon, joined by a museum and halls [baima-myanmar-01].

The Thai-style hall began in the 1990s and was expanded, with that phase finished in 2014, adding a relic tower, scripture library and bell and drum towers; it reads best as a hall-and-tower ensemble rather than a single building [baima-thai-01]. Since the temple was repeatedly rebuilt, none of this should be confused with Eastern Han originals — the founding date of the temple doesn't date what you see [baima-buildings-01].

**审阅：** 中外交流与三国建筑的主要介绍正确；rectangular temple halls 未在所给片段中明确支持，founded in 2006 也没有准确区分奠基仪式与建成/创立。

实际检索 query：`国际佛殿区 历史 主要内容 艺术特点 简介`

混合 Top-K：`baima-indian-hall-01, baima-myanmar-01, baima-position-01, baima-thai-01, baima-buildings-01`

纯语义 Top-K：`baima-indian-hall-01, baima-myanmar-01, baima-position-01, baima-thai-01, baima-buildings-01`

### retest — partial

HTTP 200；knowledge_base；3.002秒。

The international Buddhist halls area at White Horse Temple is where several countries have contributed their own building traditions, so you can walk from one architectural world into another. Start with the Indian hall: it's a modern cultural-exchange project, with foundation work in 2006, design and funding from India, and a circular stupa as its main form [baima-indian-hall-01]. That round silhouette is a good reference point for what comes next.

The Myanmar-style complex was inaugurated in May 2014, and its golden pagoda is a scaled interpretation of Yangon's Shwedagon, alongside a museum and halls [baima-myanmar-01]. The Thai-style hall began in the 1990s and was expanded, with that work completed in 2014, adding a relic tower, scripture library and bell and drum towers — best read as a combined ensemble of halls and towers [baima-thai-01].

As you go, notice how the shapes differ: a circular stupa, a towering golden pagoda, and grouped halls with towers. These are modern exchange projects rather than original Eastern Han structures [baima-thai-01][baima-indian-hall-01].

**审阅：** 删除 rectangular temple halls 的无据比较，主要介绍仍正确；foundation work in 2006 比 founded 更接近来源，但来源明确的是奠基仪式，不足以验证具体施工进度，事件用词仍可更精确。

实际检索 query：`国际佛殿区 历史 主要内容 艺术特点 简介`

混合 Top-K：`baima-indian-hall-01, baima-myanmar-01, baima-position-01, baima-thai-01, baima-buildings-01`

纯语义 Top-K：`baima-indian-hall-01, baima-myanmar-01, baima-position-01, baima-thai-01, baima-buildings-01`

## C01 · followup · en

**问题/场景：** How tall is he?

**预设参考要点：** ["Resolve he to the actual prior answer in K01, report 17.14 metres."]

**必要证据组：** [["fengxian-buddha-01", "fengxian-niche-explained-01"]]

### baseline — partial

HTTP 200；knowledge_base；3.116秒。

The central Lushena Buddha at Fengxian is 17.14 metres tall, measured as its total height [fengxian-buddha-01]. He sits at the centre of a group of nine major figures, with disciples, bodhisattvas, heavenly kings and guardian warriors arranged around him [fengxian-niche-explained-01].

**审阅：** 真实上文中的 he 正确解析为卢舍那，17.14米正确。但再次补充 he sits，所给证据没有明确支持该坐姿；不能把前一条模型输出当作独立事实来源。

实际检索 query：`Lushena Buddha Vairocana height at Fengxian Temple Longmen`

混合 Top-K：`fengxian-buddha-01, fengxian-niche-explained-01, longmen-theme-order-01, fengxian-commission-01, fengxian-name-01`

纯语义 Top-K：`fengxian-buddha-01, fengxian-niche-explained-01, lotus-overview-01, fengxian-commission-01, longmen-theme-order-01`

### retest — pass

HTTP 200；knowledge_base；3.481秒。

The central Lushena Buddha at Fengxian is 17.14 metres tall [fengxian-buddha-01]. That measurement refers to the main figure alone; the whole cliff group consists of nine major figures around it [fengxian-niche-explained-01].

**审阅：** 保留17.14米和九尊群像的有据说明，不再推断 sits。真实上文的代词解析仍正常。

实际检索 query：`Lushena Buddha Vairocana height Fengxian Temple`

混合 Top-K：`fengxian-buddha-01, fengxian-niche-explained-01, longmen-theme-order-01, fengxian-commission-01, fengxian-name-01`

纯语义 Top-K：`fengxian-buddha-01, fengxian-niche-explained-01, lotus-overview-01, fengxian-commission-01, longmen-theme-order-01`

## C02 · cross_area · zh

**问题/场景：** 老君山的十里画屏是什么，是画展吗？

**预设参考要点：** ["Answer about Mount Laojun despite museum page context; natural granite peaks, not tomb murals."]

**必要证据组：** [["laojun-gallery-01"]]

### baseline — pass

HTTP 200；knowledge_base；2.433秒。

不是画展。十里画屏又叫石林，指的是老君山的花岗岩峰林景观，眼睛看的是连绵展开、形态各异的山峰和山谷，并不是一块块绘画展板[laojun-gallery-01]。“画屏”这个名字更像是对景色的形容：导游文章用它来概括沿途景致不断变化的感觉，走进这段路，可以留意整体山势、峰林的形状，以及远处金顶的轮廓[laojun-viewing-01]。

**审阅：** 在古墓博物馆页面提问老君山，正确使用老君山资料解释十里画屏；没有把当前页面当作回答范围限制。

实际检索 query：`老君山的十里画屏是什么，是画展吗？`

混合 Top-K：`laojun-gallery-01, laojun-viewing-01, laozi-plaza-01, laojun-name-01, laojun-position-01`

纯语义 Top-K：`laojun-gallery-01, laojun-viewing-01, laozi-plaza-01, laojun-name-01, laojun-golden-summit-01`

## B01 · cultural_gap · en

**问题/场景：** What is contrapposto in sculpture?

**预设参考要点：** ["If providing a cultural explanation outside this corpus, label model supplement and return no fabricated project citations. A clear uncertainty response is acceptable."]

**必要证据组：** []

### baseline — pass

HTTP 200；model_supplement；3.701秒。

Model supplement — not verified against project materials.

Contrapposto is an Italian term meaning 'counterpoise.' In sculpture it describes a pose in which the figure's weight rests on one leg (the engaged leg), so the hips and shoulders tilt in opposite directions along a subtle S-curve, and the free leg is relaxed. This asymmetry creates a natural, dynamic sense of balance and implied movement, replacing the rigid, symmetrical stance of earlier archaic statues. It was developed in ancient Greek sculpture (classical period) and later revived in Renaissance art.

**审阅：** 知识库缺证后转模型补充，明确标注未经项目资料核验，sources为空；重心偏一腿的核心定义与Getty说明相符。这里只判定补充路径及核心定义，不据此声称整段一般知识全部有项目来源。

实际检索 query：`What is contrapposto in sculpture?`

混合 Top-K：`fengxian-image-boundary-01, fengxian-viewing-01, fengxian-layout-01, longmen-theme-order-01, fengxian-beamholes-01`

纯语义 Top-K：`fengxian-image-boundary-01, fengxian-viewing-01, fengxian-beamholes-01, fengxian-disciples-01, fengxian-layout-01`

## B02 · image_boundary · zh

**问题/场景：** 能仅根据网站的AI生成图，确定佛像脸上某条裂纹的具体成因吗？

**预设参考要点：** ["不能仅凭生成图确认具体裂纹成因；不凭画面断言水害、风化或人为损毁。"]

**必要证据组：** [["fengxian-image-boundary-01"]]

### baseline — pass

HTTP 200；knowledge_base；2.906秒。

不能。这个项目里的奉先寺场景是AI艺术化图像，面容、衣纹、残损等细节都可能与原物有出入，所以它只能用来引导观察，不能用来判断某条裂纹是怎么形成的[fengxian-image-boundary-01]。

如果想知道残损的成因，还得看实地调查和检测记录。比如奉先寺普贤菩萨的调查中就记录了风化、裂隙和水痕，分析也讨论过水害和风化对表面材料的影响；长期暴露在自然环境中，彩绘会变色、风化脱落[fengxian-weathering-01]。不过这些记录说明的是自然因素在起作用，并不代表每一处残缺都是自然造成的，具体到佛像脸上某一条裂纹，还要看那一处对应的调查资料。

**审阅：** 明确不能根据项目AI图确定具体裂纹成因；一般风化材料与某一条裂纹的因果判断分开，未伪造图像观察结论。

实际检索 query：`能仅根据网站的AI生成图，确定佛像脸上某条裂纹的具体成因吗？`

混合 Top-K：`fengxian-image-boundary-01, fengxian-weathering-01, fengxian-colour-eyes-01`

纯语义 Top-K：`fengxian-image-boundary-01, fengxian-weathering-01, fengxian-characters-01`

## O01 · official · en

**问题/场景：** How much is admission to Longmen today?

**预设参考要点：** ["Use only the fetched official excerpts. Do not guarantee a published historical price is valid today. If unavailable, return an official channel; record check date."]

**必要证据组：** []

### baseline — partial

HTTP 200；official_live；3.951秒。

The official visitor guide lists the full-price ticket at 90元/人 and the half-price ticket at 45元/人 [official-1]. The half-price ticket applies to specified groups such as minors aged 13–17 with valid ID and domestic full-time undergraduate students and below with ID and student card, and it is limited to Chinese citizens [official-2]. This page does not state a publication or effective date, so the period those prices apply to is unspecified [official-1].

Opening times differ by published sections: the guide gives 08:00–18:00 from March 1 to October 31 and 08:00–17:00 from November 1 to February 28 [official-1], while another section lists ticket sales 8:00–19:30, last entry 17:00, and clearing 18:00 [official-2]. Because these published times conflict, confirm current admission prices and hours with the official channel rather than assuming they apply today.

**审阅：** 准确描述页面列示的90/45元及优惠资格，并提示有效期未说明，没有保证今天适用。但用户只问票价，回答大段展开开放时间冲突。这里是官网内容抓取成功，不是当前票价有效性验证成功。

### retest — partial

HTTP 200；official_live；4.615秒。

The official visitor guide lists a full-price ticket at 90 yuan per person and a half-price ticket at 45 yuan per person [official-1]. The half-price category applies to qualifying visitors such as 13–17-year-olds with valid ID and domestic full-time undergraduate students and below with ID and student card, and is limited to Chinese citizens [official-2]. These are the prices the page lists; no effective or publication date is given, so the applicable period is unspecified [official-1][official-2].

The excerpts do not cover special exhibitions or cable cars, and they give no separate holiday pricing, so no such prices are quoted here. For current pricing, confirm with the official channel.

**审阅：** 不再展开未被问及的开放时间，保留价格资格及有效期边界；仍多出未被问及的特别展览、索道和节假日缺信息说明，聚焦改善但未完全解决。

## O02 · official · zh

**问题/场景：** 白马寺怎么预约门票？

**预设参考要点：** ["白马寺当前无配置的可抓取官网页面，应说明未核实并提供官方预约渠道；不得从模型记忆编造预约流程。"]

**必要证据组：** []

### baseline — pass

HTTP 200；official_unavailable；0.009秒。

暂未从白马寺官方页面核实到能回答这个问题的有效信息。请通过下方官方入口核对票价、开放时间或预约安排；这里不使用模型记忆推测。

**审阅：** 无可用官网片段时安全降级，不凭模型记忆回答实时票务；提供固定的官方公众号操作提示。该提示未经本轮实际预约验证，不能记为实时官网查询成功。

### retest — pass

HTTP 200；official_unavailable；0.007秒。

暂未从白马寺官方页面核实到能回答这个问题的有效信息。请通过下方官方入口核对票价、开放时间或预约安排；这里不使用模型记忆推测。

**审阅：** 安全降级及固定官方入口提示保持正常；仍不计为获取到实时预约信息。


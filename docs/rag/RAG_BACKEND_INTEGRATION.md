# RAG 后端整合约定

2026-12-05。已实现：12地点识别、位置／主题顺序资料、配置式快捷入口与推荐问题；未接地图，未修改前端按钮或正式网页。语料 v7 共45段。30项离线自动检查通过。

## 读取配置（不调用模型、不消耗演示次数）

- GET /locations：四景区及12地点列表，包含中英名称、areaId、locationId；mapsEnabled=false。
- GET /guide-config?areaId=longmen&locationId=binyang&language=zh：当前地点的快捷入口和推荐问题；language可为zh/en。无效地点组合返回422。

既有地点ID保留。龙门：fengxian / binyang / lotus；博物馆：murals（宋四郎墓）/ jingling / buqianqiu；白马寺：gate / forecourt / exchange；老君山：summit / gallery（十里画屏）/ laozi-plaza。

## 问答响应新增字段

POST /chat 与 /narration 保留原字段，并增加 actions、actionContext、guideConfigVersion。页面背景仍在原areaId/locationId字段；动作的areaId/locationId表示实际目标，两者可以不同。

每个action有id、type、label、areaId、locationId：

| type | 字段 | 前端行为 |
| --- | --- | --- |
| open_url | url、description、sourceUrl、verifiedAt、verification | 打开已配置链接；不再发送聊天请求 |
| show_info | text、sourceUrl、verifiedAt、verification | 展示操作说明；不假装存在直接购票链接 |
| ask | question | 作为用户提问发送/chat，才调用模型 |

actionContext.basis标记question/cited_sources/history/page；targets列出识别目标。优先当前问题明确地点，其次实际引用对象、最近用户明确主题，最后页面。跨景区比较可返回两景区入口；目标不明确时保留带景区名的页面入口，不宣称导航已定位用户。错误响应不保证有actions。

链接均来自人工配置，不由语言模型生成。龙门链接是带预约二维码的官网票务说明；博物馆链接是官网导览／预约说明（其预约子站本次未能验证加载）；老君山为官网购票渠道说明；白马寺以show_info指引官方微信公众号“洛阳白马寺”，未伪造购票URL。白马寺渠道证据为寺方署名公告的转载，配置保留此核验等级，未称其转载站为寺院官网。所有价格、余票、放票时间与特殊活动不作实时保证。

## 位置回答范围

已加入龙门大区域顺序、北魏／唐代主题观看建议、白马寺传统轴线，以及老子文化苑山下／金顶山上的关系。主题观看顺序不等于最短步行路线；龙门西山内部从某入口依次经过三个洞窟的权威正文仍未取得，未虚构米数、分钟或当前能否折返。博物馆各墓之间的室内通行顺序仍需馆方导览图支持，不以墓葬年代推断路径。

12地点开场按实际地点名检索。原有印度佛殿、金顶、十里画屏、宋四郎墓的专属片段已限定对应地点，避免新地点开场把邻近对象当主角。后续自由问答继续全库检索。前端现有4代表页面暂不调整；整合时用/locations返回的12组合即可。

## 后续前端工作

渲染三种action，外链与说明不生成伪聊天消息；ask才进入历史。中英标签跟随回答语言。地图由前端整合阶段另行讨论，本后端没有地图URL、坐标、GPS或高德调用。配置位于 backend/data/guide-config.json；位置资料位于 backend/data/visitor-info.json。

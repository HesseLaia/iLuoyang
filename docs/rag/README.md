> 2026-12-07 状态更新：地图前端与真实 RAG 已整合；运行和发布以[当前部署说明](../DEPLOYMENT.md)为准。下文保留此前记录，个别“未接入/未部署”描述已过时。

# RAG 文档目录

更新：2026-12-05。日常只需阅读下面的当前文档；研究草稿、实测样例和历史记录已分目录保存。源码与语料仍在 `backend/`，本次整理没有改变问答功能。

## 当前文档：按用途阅读

| 你要做什么 | 阅读入口 |
| --- | --- |
| 做 pre、report，了解全部工作与剩余任务 | [RAG 工作总结](RAG_WORK_SUMMARY.md) |
| 接入前端，确认接口、地点ID和快捷动作 | [后端整合约定](RAG_BACKEND_INTEGRATION.md) |
| 确认打开讲解、自由追问与语言规则 | [用户流程](RAG_FLOW.md) |
| 查看知识库覆盖、来源边界和未补齐内容 | [当前语料覆盖](CORPUS_COVERAGE.md) |
| 调整回答语气与篇幅 | [回答风格](RAG_ANSWER_STYLE.md) |
| 复用资料代理规范，准备轻量评估 | [研究与评估规范](RAG_RESEARCH_AND_EVALUATION.md) |
| 安装依赖、运行服务、构建索引 | [后端 README](../../backend/README.md) |

当前基线是v7、45个片段、四景区12地点；已完成本地链路和30项工程检查，正式质量评估、前端整合与部署验收待完成。后续数字变动时，以语料文件和工作总结为准，不用历史报告覆盖当前状态。

## research/：来源研究与候选资料

- [奉先寺事实研究](research/FENGXIAN_RESEARCH_DRAFT.md)
- [奉先寺旅游导览](research/FENGXIAN_TOURISM_DRAFT.md)
- [白马寺](research/BAIMA_RESEARCH_DRAFT.md)、[老君山](research/LAOJUN_RESEARCH_DRAFT.md)、[古墓博物馆](research/TOMB_MUSEUM_RESEARCH_DRAFT.md)
- [12地点针对性补缺](research/LOCATION_GAP_RESEARCH_DRAFT.md)
- [参观顺序补证](research/VISIT_ORDER_RESEARCH.md)

这些是带阅读边界的研究底稿；只有部分经选择进入正式语料，不表示整篇内容已认证或全部入库。研究代理的角色与原始调用记录在 [extensions/cultural-researcher](../../extensions/cultural-researcher/README.md)。

## evaluation/：实际问答、反馈与验证

- [2026-12-10 小规模RAG评估](evaluation/2026-12-10/README.md)：16题首轮、6题定向复测、检索对照、逐题审阅及中英文报告；原始记录完整保留。
- [奉先寺v3问答](evaluation/FENGXIAN_V3_ANSWERS.md)
- [导览口吻调整](evaluation/FENGXIAN_STYLE_ANSWERS.md)
- [四景区入库检查](evaluation/MULTI_AREA_ANSWERS.md)
- [12地点补缺检查与已知推断错误](evaluation/LOCATION_GAP_ANSWERS.md)
- [用户真实问题与反馈](evaluation/RAG_USER_FEEDBACK.md)
- [早期奉先寺验证](evaluation/RAG_VALIDATION_2026-12-05.md)

开发样本和工程检查不能当作当前总体准确率。原始运行JSON在被Git忽略的 `backend/artifacts/`，这里保留可读结果、失败和解释。

## history/：历史记录，不作为当前执行指令

- [语料覆盖历史](history/CORPUS_HISTORY.md)：合并原奉先寺、四景区、12地点三份覆盖说明。
- [开发与研究批次历史](history/DEVELOPMENT_LOG.md)：合并原进展与其他景区批次记录。
- [快捷动作与地图的早期方案](history/RAG_ACTIONS_PLAN.md)：地图是历史备选，没有实现。
- [原始RAG任务提示词](history/RAG_TASK_PROMPT.md)：只作演进记录，新任务先读当前工作总结与接口约定。

## 本次整理与之后维护

原25份RAG文档归入本目录；5份重叠记录合并为2份历史文档，正文和失败记录保留。新增本索引和当前覆盖总表。所有现行链接、脚本生成报告路径和研究代理配置均已迁移。

子代理 `runs/` 中的原始输入保留当时路径，另加迁移说明，避免修改真实运行证据。以后新增研究放 `research/`，可读实测放 `evaluation/`，过时状态放 `history/`；日常入口不再追加一串相互冲突的状态段落。

本批是已有后端分支上的增量整理，使用普通 `git add` / `git commit` / `git push`。旧 `publish_backend.py --push` 只用于首次发布，已加已有后端提交的检查，避免再次从main新建分支发布。

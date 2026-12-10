# 文档入口

## 当前版本

- [运行、Render 和 GitHub Pages 部署](DEPLOYMENT.md)
- [合并差异、修复与整理记录（2026-12-07）](INTEGRATION_REVIEW_2026-12-07.md)
- [给后续 Coding Agent 的交接](HANDOVER.md)
- [地图版产品需求](PRD_v0.4.md)
- [RAG 资料与研究目录](rag/README.md)
- [RAG 小规模评估与报告（2026-12-10）](rag/evaluation/2026-12-10/README.md)
- [RAG 主站接入说明](主站RAG接入说明_2026-12-06.md)
- [合并版回答规则与日期标注](RAG回答规则与日期标注_2026-12-06.md)
- [图片来源](../prototype/public/scenes/CREDITS.md)及[热点配图来源](../prototype/public/scenes/HOTSPOT-CREDITS.md)

- [验收截图目录](screenshots/)：页面、地图、热点与 RAG 验证图。

## 追溯资料

`合并说明_2026-12-06.md`、`MERGE_FILE_DECISIONS.json`、`merge-history/` 和同日验收图保留组员合并时的记录，不代表 12 月 7 日检查后完全相同的文件内容。

`AI_RAG_HANDOFF.md`、`NEXT_STEPS.md`、旧 `PRD*` 和 RAG 历史研究文件保留原始讨论；其中“尚未接入主站”“只有四个代表页面”等描述已经过时。当前实现为地图首页、十二地点和真实 `/narration`、`/chat` 接口。判断当前状态时先看本目录的部署、检查记录与 HANDOVER。

收到的原包和整理前源码快照保留在本地 `archives/`，不提交 Git。公开仓库不包含运行密钥、本地索引、虚拟环境、node_modules 或临时构建目录。

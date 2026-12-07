# iLuoyang · 洛阳文化漫游

CSS5120 小组课程项目，使用 Next.js、React 和 TypeScript 实现文化导览网页。

当前可体验：四景区展开首页、全站导航、图文导览，以及奉先寺、宋四郎墓壁画、白马寺国际佛殿区、老君山金顶道观群的沉浸体验。奉先寺保留远观／近观双视角；AI 问答目前仍为预设演示。组员接手请先读 [交接指南](docs/HANDOVER.md)。

## 文件位置

| 位置 | 内容 | 上传 GitHub |
| --- | --- | --- |
| `backend/` | 独立 Python/FastAPI RAG 后端、双语语料与测试 | 是；密钥、虚拟环境和生成索引除外 |
| `extensions/` | 资料研究子代理规范与实际运行记录 | 是 |
| `prototype/` | 网站源码、测试、实际使用的场景图片 | 是；依赖和构建缓存除外 |
| `docs/` | Proposal、PRD、课程要求和素材调研 | 是 |
| `.github/workflows/` | GitHub Pages 自动部署 | 是 |
| `references/videos/` | 参考视频及本地录屏 | 否 |
| `references/images/` | 本地参考图片 | 否 |
| `archives/` | 旧版 ZIP 备份 | 否 |
| `tmp/`、`prototype/tmp/` | 分析过程和临时文件 | 否 |

网站实际使用的背景和实拍图片位于 `prototype/public/panoramas/`、`prototype/public/scenes/`，会随源码上传；素材说明见 `prototype/public/scenes/CREDITS.md`。它们不是待排除的参考素材。

## 本地运行

在 PowerShell 中：

```powershell
cd prototype
npm install
npm run dev
```

已安装过依赖时只需运行 `npm run dev`。打开终端给出的地址。

## RAG 后端与前后端分工

文档统一入口：[RAG 文档目录](docs/rag/README.md)。

正式前端源码及其静态资源已集中在 `prototype/`，后端独立放在 `backend/`，无需移动前端目录。`docs/` 保留共同的产品、研究与整合说明；研究代理记录位于 `extensions/cultural-researcher/`。

RAG 已支持四景区12地点的讲解与自由问答，提供独立聊天验证页；主站前端仍待接入后端。后端配置、运行与索引构建见 [backend/README.md](backend/README.md)，接口对接见 [RAG_BACKEND_INTEGRATION.md](docs/rag/RAG_BACKEND_INTEGRATION.md)。`backend/static/` 只是后端验证页面，不是另一套正式前端。

GitHub Pages 工作流继续只构建 `prototype/`。Python 后端需要另行部署；推送代码不表示后端已经上线。`.env`、虚拟环境、本地索引及原始日志不上传。

## 项目资料

- [RAG 历史任务提示词（仅作演进记录，当前实现见RAG目录）](docs/rag/history/RAG_TASK_PROMPT.md)
- [Coding Agent 交接上下文：当前状态、设计决策、代码地图与验证记录](docs/HANDOVER.md)
- [当前 PRD v0.3：场景探索与文化讲解](docs/PRD_v0.3.md)
- [后续工作、分工与时间预算](docs/NEXT_STEPS.md)
- [课程要求](docs/GUIDELINE.md)
- [最初的 PRD](docs/PRD.md)
- [全景阶段 PRD 讨论稿](docs/PRD_VR_v0.2.md)
- [素材调研](docs/VR_MATERIALS.md)
- [奉先寺实现与试玩清单](prototype/IMMERSIVE.md)
- [网站结构与导航测试](prototype/README.md)
- [GitHub Pages 部署](docs/DEPLOYMENT.md)

原有 PRD 保留用于记录迭代，当前产品已经改为两张普通场景图片的小范围探索，实际状态以网站和实现说明为准。

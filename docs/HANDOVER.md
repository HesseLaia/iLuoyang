# iLuoyang 当前代码交接

更新：2026-12-07。先读本文件和 `INTEGRATION_REVIEW_2026-12-07.md`，再按当前任务读取源码。旧交接中的“未接入 RAG”不再成立。

## 当前结构

根目录 `prototype/` 为唯一前端，`backend/` 为唯一后端。首页 `prototype/app/page.tsx` 导出 `components/MapJourney.tsx`。流程：入场 → 洛阳总览 → 四景区地图 → 十二地点的沉浸页面 → 热点/朗读/AI 讲解。组员提供了双语数据、图片、书法字体和浏览器朗读。

`prototype/components/RagGuide.tsx` 负责 AI 弹窗、讲解、追问、取消、错误和来源；`lib/rag-client.ts` 处理 HTTP/校验，`lib/backend-location.ts` 处理前端与语料地点 ID。不要把 lianhua、lotus 或 ten-mile、gallery 当作不同实体。

后端 `app.py` 暴露 `/health`、`/locations`、`/guide-config`、`/narration`、`/chat`。`rag.py` 处理检索、回答和明确标注的模型补充，`official_info.py` 从预设官网提取参观信息，`guide.py` 提供固定官方入口及推荐问题。

## 保留的边界

- 现有图片、热点和地图是本次组员交付；不以审查之名重做视觉或替换素材。
- 知识库仍为 v7、45 个片段；本次合并未增加实际知识片段，JSON/研究文件的大量字节差异主要是换行差异。
- 模型补充是组员新增行为，必须保留“未经项目资料核验”标注与空来源，不能把它算成严格 RAG 命中。
- 门票、开放时间和预约不使用模型记忆补全；官网查询失败返回官方入口。查询日期不是生效日期。
- `providers.py` 保留官方 `api-st.siliconflow.cn` 允许名单和脱敏错误日志；不自动切换付费模型。
- 本地 `.env` 不提交。Render 维持海外向量入口、GitHub origin 的 CORS 和单 worker。
- `DEMO_MAX_REQUESTS` 默认 20，按进程累计且含失败请求；需要体验更大规模时显式调整。

## 已修复与验证

修复 Windows 官网日期路径缺少时区数据库的异常；补齐本机 5120–5122 CORS；Pages 构建注入后端地址并执行全部前端测试；请求总上限可配置。

后端 50 项、前端 40 项测试通过；TypeScript 和 `/iLuoyang` 生产构建通过；真实英文知识库回答返回 200 和两条来源；白马寺官网信息不可得路径返回结构化结果而非 500。后续修改如引入新行为，再补针对性检查。

## 备份与发布

旧源码：`archives/before-integration-2026-12-07/`。收到的原包：`archives/received/iLuoyang-merged-2026-12-06/`。两者都被 Git 忽略；不要作为第二套项目提交。前者的 `IMPORT_MANIFEST.json` 记录导入前后文件清单，快照不含密钥和依赖。

本次尚未提交或推送；操作步骤见 `DEPLOYMENT.md`。仓库 `.git` 在当前工具环境只读，不要反复绕过权限或做强制 reset/push。

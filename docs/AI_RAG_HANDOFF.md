> 2026-12-07 状态更新：地图前端与真实 RAG 已整合；运行和发布以[当前部署说明](DEPLOYMENT.md)为准。下文保留此前记录，个别“未接入/未部署”描述已过时。

# iLuoyang 小组交接 · AI 与 RAG 接入

## 运行项目

建议使用 Node.js 22。解压后进入 `prototype`，运行 `npm ci`，再运行 `npm run dev`，打开终端显示的本地网址。当前项目有四张景区地图、12 个沉浸导览地点，以及双语热点讲解和浏览器朗读。

- [当前 PRD](PRD_v0.4.md)
- [导览实现说明](../prototype/IMMERSIVE.md)
- [部署说明](DEPLOYMENT.md)
- [图片来源与处理说明](../prototype/public/scenes/CREDITS.md)

## 从哪里接入

| 文件 | 用途 |
| --- | --- |
| `prototype/app/immersive/ImmersiveScene.tsx` | 讲解面板与提问入口。当前 `ask()` 使用本地演示回答。 |
| `prototype/lib/guide-navigation.ts` | 景区与地点的稳定标识及路由。 |
| `prototype/lib/immersive-guides.ts` | 导览数据结构与部分中文讲解。其他地点通过同目录的各景区导览文件接入。 |
| `prototype/lib/immersive-language.ts` | 沉浸导览的界面与内容翻译。 |
| `prototype/next.config.ts` | 当前使用静态导出，AI 后端需独立运行，或由小组另行调整部署方式。 |

## 建议接入顺序

1. 先用奉先寺接通一个热点。把已有讲解和核对过的官方资料整理为可检索文本，每条记录附标题、网址、语言、景区和地点标识。
2. 将面板的演示答复替换为后端调用。建议提交 `placeId`、`stopId`、`pointId`、`language` 和问题文字。返回对应语言的回答和可点击的来源链接。API 密钥留在后端。
3. 验证游览中切换地点或语言时，旧回答不会出现在新场景。检查资料不足、请求失败、加载和重试提示，再覆盖其余地点。
4. 先用 `npm run typecheck` 和 `node --experimental-strip-types --test tests/*.test.cjs` 检查项目，再用中英文各试一次真实请求。测试地点匹配、来源准确性，以及没有可靠资料时的回答。

交接包包含源码、依赖清单、素材和文档。实时 AI、RAG 后端和知识库还未接入。公开部署前请核对图片和字体的使用授权。

# iLuoyang · 洛阳文化漫游

CSS5120 小组课程项目，使用 Next.js、React 和 TypeScript 实现文化导览网页。

当前可体验双语入场、四景区地图和 12 个沉浸式导览地点。AI 问答目前仍为预设演示。

## 文件位置

| 位置 | 内容 | 上传 GitHub |
| --- | --- | --- |
| `prototype/` | 网站源码、测试、实际使用的场景图片 | 是；依赖和构建缓存除外 |
| `docs/` | Proposal、PRD、课程要求和素材调研 | 是 |
| `.github/workflows/` | GitHub Pages 自动部署 | 是 |
| `references/videos/` | 参考视频及本地录屏 | 否 |
| `references/images/` | 本地参考图片 | 否 |
| `archives/` | 旧版 ZIP 备份 | 否 |
| `tmp/`、`prototype/tmp/` | 分析过程和临时文件 | 否 |

网站实际使用的两张图片位于 `prototype/public/panoramas/`，会随源码上传；它们不是待排除的参考素材。

## 本地运行

在 PowerShell 中：

```powershell
cd prototype
npm install
npm run dev
```

已安装过依赖时只需运行 `npm run dev`。打开终端给出的地址。

## 项目资料

- [当前 PRD v0.4：地图与沉浸式导览](docs/PRD_v0.4.md)
- [上一版 PRD v0.3：场景探索与文化讲解](docs/PRD_v0.3.md)
- [后续工作、分工与时间预算](docs/NEXT_STEPS.md)
- [课程要求](docs/GUIDELINE.md)
- [最初的 PRD](docs/PRD.md)
- [全景阶段 PRD 讨论稿](docs/PRD_VR_v0.2.md)
- [素材调研](docs/VR_MATERIALS.md)
- [奉先寺实现与试玩清单](prototype/IMMERSIVE.md)
- [网站结构与导航测试](prototype/README.md)
- [GitHub Pages 部署](docs/DEPLOYMENT.md)

历史 PRD 保留用于记录迭代，当前范围和验收清单见 PRD v0.4。

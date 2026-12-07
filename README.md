# iLuoyang

CSS5120 洛阳文化导览项目。当前版本已合并地图首页、四景区十二地点、双语热点、图片素材和 FastAPI RAG 后端。日常修改只在本目录的 `prototype/`、`backend/` 及对应文档中进行。

- 前端：GitHub Pages，https://hesselaia.github.io/iLuoyang/
- 后端：Render，https://iluoyang.onrender.com/
- [运行和部署](docs/DEPLOYMENT.md)
- [2026-12-07 合并检查、差异与目录整理](docs/INTEGRATION_REVIEW_2026-12-07.md)
- [全部文档入口](docs/README.md)

## 工作目录

| 路径 | 内容 | 是否提交 Git |
| --- | --- | --- |
| `prototype/` | Next.js 前端、地图、热点、双语数据、网页实际使用的图片与字体 | 是；依赖和构建产物除外 |
| `backend/` | FastAPI、RAG、官方信息查询、语料、脚本与测试 | 是；密钥、虚拟环境与索引除外 |
| `docs/` | 当前部署/交接、需求、检查记录、研究与历史资料 | 是 |
| `.github/` | GitHub Pages 构建与发布工作流 | 是 |
| `extensions/`、`skills/` | 课程使用的扩展定义及记录 | 是 |
| `archives/` | 整理前快照、收到的原包、旧版本 | 否 |
| `references/` | 原始参考素材、视频和未用于网页的资料 | 否 |
| `tmp/` | 临时检查和中间文件 | 否 |

不要把收到的整包作为第二套项目推送；不要给 `prototype/` 再初始化一个仓库。备份路径和恢复方式见检查记录。

## 本地启动（Windows）

Python 3.11+、Node.js 24。初次安装见部署文档；本机已有依赖可直接启动。

在仓库根目录启动后端：

```powershell
backend/.venv/Scripts/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

另一终端启动前端：

```powershell
cd prototype
npm run dev -- --port 5120
```

打开 http://127.0.0.1:5120/。本地浏览器默认调用 `http://127.0.0.1:8000`；部署时的后端地址由构建变量 `NEXT_PUBLIC_RAG_API_BASE_URL` 指定。

## 检查

```powershell
backend/.venv/Scripts/python -m unittest discover -s backend/tests -v
cd prototype
npm run typecheck
npm test
npm run build
```

## RAG 回答边界

历史文化优先检索项目知识库并附来源；资料不足时，合并版允许明确标注“未经项目资料核验”的模型补充。票价、开放时间和预约走预设官网查询，保留查询/发布日期；查不到时返回官方入口，不使用模型记忆猜测。模型补充不计作有检索证据支持的回答。

后端默认单进程、同时处理一个生成请求，每次进程启动最多接受 20 次生成尝试。可在 Render 用 `DEMO_MAX_REQUESTS` 调整上限；这不是按用户或每天刷新的额度，也不是持久化的成本控制。

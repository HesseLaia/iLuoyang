# 运行与部署

更新：2026-12-07。仓库根目录管理整个项目，Next.js 在 `prototype/`，FastAPI 在 `backend/`。不需要重新创建 GitHub 仓库或 remote。

## 本地首次准备

使用 Node.js 24 和 Python 3.11+。

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python -m pip install -r backend/requirements.lock.txt
Copy-Item backend/.env.example backend/.env
cd prototype
npm ci
```

只有尚无 `.env` 时才复制；本机已有配置时不要覆盖。将 DeepSeek 和硅基流动密钥填入 `backend/.env`，不要写进前端或提交 Git。

从仓库根目录构建索引并启动：

```powershell
backend/.venv/Scripts/python backend/scripts/build_index.py
backend/.venv/Scripts/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

另开终端：

```powershell
cd prototype
npm run dev -- --port 5120
```

默认本地允许 3000、5120、5121、5122 的 localhost/127.0.0.1 来源。显式配置的 `CORS_ORIGINS` 会替换默认值；新增端口需同时更新它。

## Render 后端（现有服务）

保持现有 `iluoyang` 服务，分支 `main`。Root Directory 留空。

| 配置 | 值 |
| --- | --- |
| Runtime | Python 3 |
| Python 版本 | 环境变量 `PYTHON_VERSION=3.11.11` |
| Build Command | `pip install -r backend/requirements.lock.txt && python backend/scripts/build_index.py` |
| Start Command | `python -m uvicorn backend.app:app --host 0.0.0.0 --port $PORT --workers 1` |
| Health Check | `/health` |

环境变量以 `backend/.env.example` 为清单；Render 不会读取你电脑上的 `.env`。

- `EMBEDDING_BASE_URL=https://api-st.siliconflow.cn/v1`。此官方备用入口已在此前部署中解决原入口对 Render 持续返回 429 的问题；保留现有配置。
- `EMBEDDING_MODEL=BAAI/bge-m3`，密钥继续用原硅基流动账号密钥。
- DeepSeek 配置沿用现有服务；所有模型密钥只保存在后端。
- `CORS_ORIGINS` 至少包含 `https://hesselaia.github.io`，不包含 `/iLuoyang/` 路径。需要本地前端访问时同时列出本地来源。
- `DEMO_MAX_REQUESTS` 默认 20，含失败的生成尝试。可按本次体验需要明确调高（如 200）；每次进程重启归零。继续保持单 worker；此限制不是共享或持久化账本。

索引在构建时生成，跟随该部署使用；更新语料后要重新构建。无需上传本地 `backend/artifacts/`。`/health` 为 200 且 `indexExists=true` 只证明服务和文件存在，仍需实际问答检查上游模型。

## GitHub Pages 前端

仓库 Settings → Pages 的 Source 保持 GitHub Actions。推送 `main` 后，`.github/workflows/pages.yml` 构建 `prototype/` 并发布。

构建变量 `NEXT_PUBLIC_RAG_API_BASE_URL` 读取仓库 Actions Variable；未设置时工作流使用当前后端 `https://iluoyang.onrender.com`。如以后换后端，在 Settings → Secrets and variables → Actions → Variables 中设置该变量，然后重建前端。它只是公开后端地址，不能放模型密钥。

工作流自动设置 `NEXT_PUBLIC_BASE_PATH=/iLuoyang`，执行全部前端测试，并上传 `prototype/.next-build`。本项目的 Next.js 16.4.6 在 `output: export` 与自定义 `distDir` 配合时，静态导出目录为 `.next-build`；本次生产构建已核实其中存在 `index.html`、`immersive/index.html` 和静态资源。

## 本次本地改动推送

先在项目根目录检查，再提交当前整合结果：

```powershell
git status --short
git diff --stat
git add README.md .github backend prototype docs extensions skills .gitignore
git diff --cached --stat
git commit -m "Integrate map frontend and RAG backend"
git fetch origin
git merge origin/main --no-edit
git push origin HEAD:main
```

若 merge 产生冲突，先解决再继续，不要强推。当前工作分支仍是原 RAG 分支；`HEAD:main` 表示把它的当前提交正常推向远端 main，不会自动切换本地分支。

`archives/`、`references/`、`tmp/`、`.env`、`.venv`、依赖和索引应被忽略。提交前确认 staged 清单没有上述内容。权限限制使本轮无法代为写入 `.git`；源码、检查和目录整理已经在当前目录完成。

## 发布后验证

1. 等 Render 新版后端和 Pages 新版前端均部署成功。
2. 打开首页，从地图进入各景区，检查图片、热点、中英文和返回导航。
3. 打开 AI 讲解，问一次中文、一次英文并点开来源。
4. 测试跨景区问题和票价问题；核实不同回答方式、官方入口和日期显示。
5. Render 免费实例若休眠需等待唤醒；演示前提前访问后端并实际试问一次。

本次本地通过测试、生产构建和一条真实英文 RAG 请求；尚未替用户推送或宣称新版线上验证通过。

# GitHub Pages 部署

本仓库根目录是 `GroupProject`，网站位于 `prototype/`。自动部署工作流已经指定在 `prototype/` 内安装依赖与构建，不要再单独给这个子文件夹建立另一层仓库。

## 第一次发布

1. 在 GitHub 创建空仓库，建议名称 `iLuoyang`。使用 GitHub Free 时选择 Public，以使用 GitHub Pages。不要预先生成 README、gitignore 或 license，避免与本地首次提交冲突。
2. 将本地项目提交并推送到仓库 `main` 分支。
3. 在 GitHub 仓库打开 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
4. 打开 **Actions → Deploy iLuoyang to GitHub Pages**。如果首次推送发生在设置 Pages 之前，可在此点击 **Run workflow** 重新运行。
5. 等待 build 和 deploy 都成功。从 **Settings → Pages** 或部署记录获取网站地址。

当前已创建的仓库：`https://github.com/HesseLaia/iLuoyang.git`。

本地仓库已初始化为 `main`。在电脑的 PowerShell 中运行以下命令，将已准备好的文件提交、上传：

```powershell
cd C:\Users\86137\Desktop\5120\GroupProject
git remote add origin https://github.com/HesseLaia/iLuoyang.git
git add .
git commit -m "Initial iLuoyang prototype"
git push -u origin main
```

若 Git 提示登录，按 Git Credential Manager 的提示完成 GitHub 登录，无需将密码或令牌发到聊天中。若提示 origin 已存在，使用 `git remote -v` 检查已有地址，勿盲目覆盖。

首次上传后，按上述步骤将 Pages 的 Source 设为 GitHub Actions。首次任务若因尚未启用 Pages 而失败，设置完成后在 Actions 页面重新运行。

成功后的预期地址：`https://hesselaia.github.io/iLuoyang/`；最终以 GitHub Pages 显示的地址为准。

默认仓库网站地址为 `https://你的用户名.github.io/仓库名/`。工作流会自动读取仓库名称作为路径前缀，图片、脚本和导航无需手动修改。后续每次推送到 `main` 会自动更新网站。

## 本地与线上

本地运行依然使用 `cd prototype`、`npm run dev`，默认不设置路径前缀。

网站采用静态导出，Pages 仅托管页面和静态资源。当前预设问答可正常展示，未来真实 AI 接入需要单独的后端；不能将 API 密钥放入前端或 `NEXT_PUBLIC_` 环境变量。

## 发布后抽查

- 首页四栏和图片是否显示。
- 龙门石窟 → 奉先寺 → 点亮 → 远观／近观切换是否正常。
- “全部景点”是否能切换到其他景区的图文内容。
- 直接刷新 `/immersive/`、`/explore/` 子页面是否正常。
- 手机打开链接时是否可操作。

参考视频、参考图片、旧 ZIP、临时分析、依赖和构建缓存均由根目录 `.gitignore` 排除。网页实际使用的两张场景图片和 `docs/` 会上传。

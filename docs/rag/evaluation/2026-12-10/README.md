# 2026-12-10 RAG评估：阅读入口与复现

本次已完成：冻结题目 → 真实接口首轮 → 检索排序对照 → 逐题证据审阅 → 两类提示词微调 → 6题定向复测 → 原始证据与中英文报告归档。

建议先看 [中文详细报告](REPORT_ZH.md)，写课程报告时看 [英文材料](REPORT_EN.md)，核对具体回答看 [逐题审阅](CASE_REVIEW.md)。所有“内容审阅”均由助手完成，不是独立人工评审。

| 文件 | 用途 |
| --- | --- |
| [PLAN.md](PLAN.md) | 首次运行前固定的设计与判定规则 |
| [题集](../../../../backend/data/project-eval-v1.json) | 16题、参考要点、证据组、允许路径；8中文/8英文 |
| [baseline/run.json](baseline/run.json) | 首轮16题完整请求、原始模型响应、真实检索、官网片段、token、时间 |
| [retest/run.json](retest/run.json) | 修改提示词后选定6题，保留独立记录 |
| 各轮code_snapshot、dataset.json、corpus_snapshot.json | 当时实际执行的代码、题集和语料；不能用当前文件替代历史版本 |
| [review.json](review.json) | 助手内容判断与理由；修改判断需有明确理由 |
| [CASE_REVIEW.md](CASE_REVIEW.md)、[case_review.csv](case_review.csv) | 原始答案和审阅合并展示，便于组员查看 |
| [summary.json](summary.json) | 从两轮原始记录自动计算的指标、分母、token和耗时 |
| [SOURCE_CHECKS.md](SOURCE_CHECKS.md) | 部分原始来源的外部核对及未核验范围 |
| [balance_observation.json](balance_observation.json) | 延迟结算后的一次账户余额观察，不是精确账单 |

## 代码改动与版本关系

生产逻辑仅改 `backend/rag.py`：加强物理细节、日期的证据约束；为简单身份/高度/寺名问题增加聚焦要求；官网回答加入requestedTopics并限制未问及的话题。没有改检索算法、语料或索引。50项现有后端测试通过。

首轮rag.py SHA-256：`fa9eaaa046b8b221f170d68bd158f631e263b3815999290cb6728d7d5e17bb62`。

复测rag.py SHA-256：`5e3667e9879839499270e4b7127cb1a9316957b8a58ff450cd20ffd0fa5ccec3`。

两个运行记录中的Git HEAD相同，因为改动尚未提交。代码快照和内容哈希才是区分这次运行的依据。评估脚本在两轮之间未改；离线汇总脚本是在两轮结束后添加，不改变模型输出。报告和快照在本地完成，未自动推送GitHub或部署Render。

## 不花API费用重建表格

在项目根目录PowerShell运行：

```powershell
backend/.venv/Scripts/python.exe backend/scripts/summarize_project_evaluation.py docs/rag/evaluation/2026-12-10
```

该命令只读取原始记录和review.json，重新生成summary.json、case_review.csv与CASE_REVIEW.md，不请求模型。调整review.json代表修改审阅结论，不应悄悄修改历史原始结果。

## 重新执行真实评估

需要项目已有依赖、有效的本地密钥、匹配的本地向量索引和网络。密钥从现有配置读取，不要把.env、密钥或Authorization头提交Git。向量索引仍在被忽略的 `backend/artifacts/`，本目录未额外归档约1MB向量矩阵；从新机器运行前需按后端说明构建匹配索引。模型输出有随机性，重跑不保证逐字相同，也可能遇到服务限流。

```powershell
# 每次使用全新的输出目录；脚本拒绝覆盖已有运行。
backend/.venv/Scripts/python.exe backend/scripts/evaluate_project.py --output docs/rag/evaluation/new-run

# C01依赖同轮真实K01，选它时应同时包含K01。
backend/.venv/Scripts/python.exe backend/scripts/evaluate_project.py --only K01,K05,N02,C01,O01,O02 --output docs/rag/evaluation/new-targeted-run

backend/.venv/Scripts/python.exe -m unittest discover -s backend/tests -q
```

前两条会产生真实API费用；现有结果已足够写本次报告，没有必要为了“数字好看”重复运行。脚本采用DeepSeek CNY余额检查，每次运行余额下降¥0.50后停止下一题，最多32次生成、32次向量调用。余额有延迟，保护不等于精确硬金额上限；改用别家生成服务时也需要修改余额接口。生产代码自身允许的引用修复仍可能增加一次调用，原始响应会保留。

只选C01而不选K01时，该题会明确记为跳过，不伪造历史。知识缺证/官网不可得路径按预设安全行为判断，不会为了报高分强制要求生成一个有来源的答案。

## 写report时避免的误写

- 写“小规模作者设计的诊断评估”，不要写“独立标准benchmark”。
- 写“10/10必要证据覆盖”和“8/8核心要点符合”，不要写“RAG准确率100%”。
- 写“13/13最终引用ID结构一致”，并保留一次首次引用格式失败与修复。
- 写“1次官网内容获取+1次安全降级”，不要写“2/2实时票务查询成功”。
- 写“助手逐题证据审阅”，不要写“人工专家评审”或“LLM-as-judge评分”。
- 写“16个独立用例、其中6个定向复测”，不要写“22个独立测试问题”。
- 不将两组不同组成的平均耗时直接当作优化提速证据。
- 不将本地TestClient结果称为Render或浏览器端上线验收。

> 2026-12-07 状态更新：地图前端与真实 RAG 已整合；运行和发布以[当前部署说明](../docs/DEPLOYMENT.md)为准。下文保留此前记录，个别“未接入/未部署”描述已过时。

# iLuoyang RAG 后端

更新：2026-12-05。四景区、12地点的独立 FastAPI 后端，支持开场讲解、全库自由问答、有限连续追问及票务／推荐问题配置。本次合并版已接入主站讲解浮层；尚未公开部署。本机运行目录已完成一次真实中文讲解验证；交接包不含私有密钥与索引。

- 生成：DeepSeek `deepseek-flash`；向量：硅基流动 `BAAI/bge-m3`，无付费 Pro 模型回退。
- 正式语料 v7 共45个中英片段；英文为项目译文，中文进入向量索引。索引按32条分批构建。
- 事实问答最多取3段，解释性问题最多5段；开场按地点选取，后续问答面向全库。
- 已通过30项核心/API/配置自动检查；真实小样本记录包含失败与限制，不当作普遍准确率。
- 主站AI按钮已整合，参见[主站接入说明](../docs/主站RAG接入说明_2026-12-06.md)。12地点ID、actions字段与票务核验边界见 [后端整合约定](../docs/rag/RAG_BACKEND_INTEGRATION.md)。

目录已分离：`prototype/` 是正式前端，`backend/` 是本后端，`extensions/cultural-researcher/` 是研究代理角色与记录。GitHub Pages 只构建前端，不能运行此 Python 服务。

## 运行

在仓库根目录使用 Python 3.11 及以上。本机 `python` 是 3.11，`py` 默认可能指向旧版本。

已有 `backend/.venv` 和配置时可直接启动：

```powershell
backend/.venv/Scripts/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

直接打开 http://127.0.0.1:8000/ 使用聊天体验页，无需填写接口参数。开发者仍可在 /docs 查看接口。

新环境首次安装：

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python -m pip install -r backend/requirements.lock.txt
```

如本机 venv 创建时 ensurepip 失败，虚拟环境目录已经存在，可用宿主 pip 安装，不必改全局依赖：

```powershell
python -m pip --python backend/.venv/Scripts/python.exe install pip
backend/.venv/Scripts/python -m pip install -r backend/requirements.lock.txt
```

仅首次复制 `.env.example` 到 `.env`，填写两个服务各自的密钥；不要覆盖已有配置或提交密钥。模型服务参数、超时、输出上限与允许的浏览器来源均通过环境变量配置。CORS origin 不包含路径。

```powershell
python backend/scripts/check_environment.py
python backend/scripts/probe_embedding.py
python backend/scripts/probe_chat.py
```

配置检查不调用网络；probe 才验证真实服务。probe_chat 每次最多一条 32 token 的生成请求。

## 语料与索引

`data/` 中的五份语料文件（`fengxian.seed.json`、`fengxian.additional.json`、`other-areas.json`、`location-supplement.json`、`visitor-info.json`）合并后计算 SHA256、检查来源与片段 ID。`guide-config.json` 是地点和快捷动作配置，`fengxian.eval.json` 是历史开发题集。源文件随仓库提供；向量索引及本地原始日志被 Git 忽略。

首次 clone 或修改资料后运行：

```powershell
python backend/scripts/build_index.py
```

索引位于 `backend/artifacts/fengxian.index.json`，记录语料版本、哈希、向量模型和维度。服务重启复用索引，不自动重新生成资料向量。旧索引与新资料不匹配会报 `index_stale`，需要显式重建。构建脚本每批最多32段，合并后原子写入；后续批次失败时保留原索引。

英文译文与专名可参与词法匹配；所以最终混合检索不能全部解释为纯跨语言向量效果。初版仅中文向量的真实记录独立保留。

## API

| 方法与路径 | 用途 |
| --- | --- |
| GET /locations | 四景区12地点的中英名称与ID，不调用模型 |
| GET /guide-config | 地点快捷入口／推荐问题，不调用模型 |
| GET /health | 本地状态、索引是否存在；不主动测试模型 |
| POST /chat | 全部已导入资料的自由问答；页面仅作上下文 |
| POST /narration | 当前地点自动讲解，独立 zh/en 参数 |

问答请求：

```json
{"areaId":"longmen","locationId":"fengxian","question":"Who is the central Buddha?","history":[]}
```

讲解请求：

```json
{"areaId":"longmen","locationId":"fengxian","narrationLanguage":"zh"}
```

历史每条包含 role、content、areaId、locationId，最多 6 条，每条最多 1000 字符。历史允许跨地点，地点字段说明当时页面，不限制聊天主题。明确新主题优先于历史和页面；自由问答按当前问题确定语言，不接收 uiLanguage；讲解单独指定 narrationLanguage。

返回 status（ok/insufficient_evidence）、text、answerLanguage、sources 和地点 ID。文本使用 [chunkId] 引用，来源 URL 从语料读取。校验引用标识与文本一致性、基本语言形式；不能因此断言每句事实已被严格蕴含验证。最多一次模型纠正请求，仍不合格则返回 HTTP 503 与稳定 errorCode。

不需要热点独立问答；热点参数暂只作语境保留。自由问答可检索全库，跨景区比较仍需要双方有相应资料。其余三处没有语料，初始讲解提示缺口，但不阻止继续询问奉先寺。票价、开放状态及生成画面中的具体损伤不可凭空推断。

## 验证

```powershell
backend/.venv/Scripts/python -m unittest discover -s backend/tests -v
python backend/scripts/test_retrieval.py
python backend/scripts/evaluate_fengxian.py --report my-evaluation.json
```

最后一条会真实调用模型。结果含输入、期望事实、实际检索 ID、回答、引用、用量和代码/语料哈希，保存至 artifacts。用例是小规模项目参考集，不是独立统计评估。

旧 `search_corpus.py` 仅针对 seed 的三个片段做词法基线；完整检索在 `rag.py`。旧 smoke 脚本可验证基础链路，完整测试以 evaluate_fengxian 为准。

## 当前部署边界

API 仅供本地演示：单进程并发 1 个生成流程，每次启动最多 20 次请求。该限制不跨重启或多实例，也不等于人民币费用上限。公开上线前需要网关限额及成本保护；不能在前端放私密 token 来代替这些控制。

依赖已在本机隔离环境安装并锁定。尚未准备容器、持久化索引发布或 Railway 部署，没有推送或修改主前端。后续扩展计划见资料文档。

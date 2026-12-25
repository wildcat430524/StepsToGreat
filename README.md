<div align="center">

![StepsToGreat · 打开一个文件夹，和 AI 开始第一课](./docs/assets/hero-zh.png)

<h1>StepsToGreat</h1>

<p><strong>带上自己的讲义和问题，让 AI 出一道题。答错了先拿提示，改完还能对照原答。下次打开同一个文件夹，就能接着学。</strong></p>

<p>
  <a href="https://github.com/wildcat430524/StepsToGreat/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/wildcat430524/StepsToGreat/check.yml?branch=main&style=flat-square&label=CI%20%E8%B4%A8%E6%A3%80" alt="内容质检"></a>
  <img src="https://img.shields.io/badge/version-v1.2.3-148A80?style=flat-square" alt="版本 v1.2.3">
  <img src="https://img.shields.io/badge/AI%20%E5%AE%A2%E6%88%B7%E7%AB%AF%E5%85%A5%E5%8F%A3-25%2B-2563EB?style=flat-square" alt="25 个客户端入口">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Code-MIT-4B5563?style=flat-square" alt="代码 MIT"></a>
  <a href="./LICENSE-DOCS"><img src="https://img.shields.io/badge/Docs-CC%20BY%204.0-6B7280?style=flat-square" alt="文档 CC BY 4.0"></a>
</p>

<p>
  <a href="#30-秒快速开始">快速开始</a> ·
  <a href="#苏格拉底教学闭环">教学闭环</a> ·
  <a href="#三维评估与防跳课">三维评估</a> ·
  <a href="#兼容-25-客户端入口">客户端兼容</a> ·
  <a href="#stepstogreat-开源生态">四种入口怎么选</a> ·
  <a href="./docs/readme-details.md">完整文档</a>
</p>

<p><strong>简体中文</strong> · <a href="./README.en.md">English</a></p>

</div>

---

## 为什么选择 StepsToGreat？

你知道 `-2` 是倒数第二项，看到 `items[-2:]` 却不确定会取出几项。拿这个问题开课，就能体验一轮学习。

- **先问清楚。** 可以直接问冒号有什么用，也可以只要一个提示。普通答疑不会改动学习进度。
- **自己做一次。** 每轮练 1–3 题。导师保留你的原话，分别检查概念理解、推理和表达规范，改过的答案可以和第一稿对照。
- **下次接着学。** 上次卡在哪里、为什么改答案，都能从课程和反馈里找到。换客户端也不用重讲一遍。

想先看看一轮课怎么上？读[五分钟演示课](./示例/演示学科/README.md)，或[比较四种学习入口](#stepstogreat-开源生态)。

---

## 30 秒快速开始

1. **获取学习文件夹**：[下载最新 ZIP](https://github.com/wildcat430524/StepsToGreat/archive/refs/heads/main.zip) 并解压（或 `git clone https://github.com/wildcat430524/StepsToGreat.git`）。
2. **用任意能读写本地文件的 AI 客户端打开整个目录**：支持 Codex、Claude Code、DSH、Cursor、Windsurf、Trae、Gemini CLI、Qoder、Cline 等。[查看接入指南](./教程/02-各工具接入指南.md)
3. **发一句你今天真想学的事**：

```text
请先读 AGENTS.md。我会 Python 循环，看到负数索引就容易混淆。
我想学会读列表切片，今天有 15 分钟。
```

> 可以在对话里直接回答，也可以把答案写进当前轮的 `01_学生回答.md`。正式作答时，导师会先原封不动保存你的原文、重读题目与答案，再给出整轮评估。

![StepsToGreat 工作区文件结构与一轮教学留档示意](./docs/assets/workspace-preview-zh.png)

---

## 苏格拉底教学闭环

导师根据 `AGENTS.md` 区分提问、要提示和提交作答。比如你说「我卡住了」，导师会先给一条线索，让你接着想。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/tutoring-loop-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/tutoring-loop-zh-light.png">
    <img src="./docs/assets/tutoring-loop-zh-light.png" alt="StepsToGreat 苏格拉底教学与评估闭环">
  </picture>
</p>

**一轮对话示例**

> **导师**　有三件商品 `["牛奶", "面包", "鸡蛋"]`。只看 `items[-2:]`，你觉得会留下哪几件？
>
> **学生**　面包。-2 是倒数第二件。
>
> **导师**　你找对了起点，`-2` 指向面包。冒号后面空着，表示从起点一直取到末尾。沿着清单往后走，面包之后还有哪一件？

- 想看完整多轮流转：[完整学习流程](./docs/learning-workflow.md) · [五分钟演示课](./示例/演示学科/README.md) · [状态机规范](./协议/04_状态机.md)

---

## 三维评估与防跳课

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/three-dimensions-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/three-dimensions-zh-light.png">
    <img src="./docs/assets/three-dimensions-zh-light.png" alt="三维独立评估与两层分离进度">
  </picture>
</p>

### 两层进度分开展示

模块进度统计**通过最终复评的知识单元**，本次清单只记录**当前小目标里已有作答证据验证的技能**：

**Python 列表 · 已掌握 1/4 个单元（示意）**

![Python 列表已掌握 4 个单元中的 1 个](./docs/assets/module-progress-compact-1-of-4.svg)

- [x] 找到负数索引对应的起点
- [ ] 独立预测省略终点时的切片结果

小目标完成时，导师会总结你现在能独立做什么，并给出自然停点。[进度规则](./协议/06_小目标进度.md)

### 10 套学科包，按想练的本领选

同样学摄影，想把人物拍清楚，可以先做一次对焦操作。想让封面留出标题的位置，可以交两种裁切，看看哪一版更合适。把目标直接告诉导师即可。[查看选用方法](./学科包/README.md)

| 学科包 | 维度 ③ 专项判据 | 典型场景 | 入口 |
| :--- | :--- | :--- | :--- |
| 💻 **编程** | 语法可编译与结构正确 | Python / Java / JS / SQL / 算法 | [`学科包/编程.md`](./学科包/编程.md) |
| 🗣️ **语言** | 语法、时态、搭配与表达规范 | 英语、日语等外语表达 | [`学科包/语言.md`](./学科包/语言.md) |
| 📖 **文科** | 论证结构、术语与出处引用 | 历史、哲学、法学、文学 | [`学科包/文科.md`](./学科包/文科.md) |
| 🔬 **理科** | 推导严谨性、符号与单位 | 数学、物理、化学、生物 | [`学科包/理科.md`](./学科包/理科.md) |
| 📝 **考试** | 题型格式与核心得分点覆盖 | 考研、考公、专业资格认证 | [`学科包/考试.md`](./学科包/考试.md) |
| 🎨 **创作** | 约定的交付要求和可读性 | 写作、插画、摄影、剪辑、设计 | [创作](./学科包/创作.md) |
| 🛠️ **操作** | 结果核验和边界保护 | 软件、设备、手工、日常流程 | [操作](./学科包/操作.md) |
| 🎵 **表现** | 连贯性、节拍或稳定性 | 乐器、演唱、舞蹈、运动 | [表现](./学科包/表现.md) |
| 💬 **沟通** | 表达是否得体，承诺是否明确 | 面试、演讲、协商、协作 | [沟通](./学科包/沟通.md) |
| 🔎 **探究** | 样本、单位和处理记录可复核 | 调查、实验设计、数据分析 | [探究](./学科包/探究.md) |

> 跨学科练习按主要目标定标准。学英语面试，能把话说对、能接住追问和发音清楚可以分开练。只有文字稿时，发音会保留为待核实。没有对应的包，可以参考[自定义模板](./学科包/_自定义学科包模板.md)约定本次练法。

---

## 用你自己的资料教

把讲义、Markdown 笔记或文本教材放进 `资料/`，告诉导师要学哪一节。导师会先定位 `资料/索引.md` 与对应章节中的前置条件和例外，再带着文件和小节出处来教。扫描版 PDF 建议先做 OCR；没有本地教材时，请提供可核对的一手来源。[资料说明](./资料/README.md) · [检索与引用方法](./docs/material-retrieval.md)

---

## 兼容 25+ 客户端入口

仓库只维护一份契约真相 [`AGENTS.md`](./AGENTS.md)，并由 `_tools/setup-agents.mjs` 自动生成 **25 个跳板文件**（`CLAUDE.md`、`CODEBUDDY.md`、`GEMINI.md`、`.cursor/rules/`、`.trae/rules/`、`.windsurf/rules/`、`.agents/rules/` 等），换工具学习无需复制规则。

<details>
<summary><strong>点击查看主流客户端接入方式与注意事项</strong></summary>

| 客户端类型 | 代表工具 | 接入方式 |
| :--- | :--- | :--- |
| **原生支持 AGENTS.md** | Codex CLI · DeepSeek Harness (DSH) · Cursor · Windsurf · Cline · Zed · Qoder · opencode | 直接打开根目录即可识别 |
| **自动跳板覆盖** | Claude Code (`CLAUDE.md`) · CodeBuddy / WorkBuddy (`CODEBUDDY.md`) · Gemini CLI (`GEMINI.md`) · Antigravity (`.agents/rules/`) · Qwen Code (`QWEN.md`) · Aider (`CONVENTIONS.md`) | 仓库已生成对应跳板，自动引向 `AGENTS.md` |
| **需手动开启开关** | Trae | 在设置中打开「将 AGENTS.md 包含在上下文中」 |

> 完整兼容表与校验方法见 [`docs/AGENT-COMPAT.md`](./docs/AGENT-COMPAT.md) 与 [`教程/01-五分钟上手.md`](./教程/01-五分钟上手.md)。

</details>

---

## StepsToGreat 开源生态

**选一个入口就能开始。** 已有能读写本地文件的 AI，就用本仓库的文件夹。想在原来的客户端里随时开课，可以装 Skill。喜欢对照课文写答案，可以用工作台。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/ecosystem-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/ecosystem-zh-light.png">
    <img src="./docs/assets/ecosystem-zh-light.png" alt="StepsToGreat 开源生态全景">
  </picture>
</p>

| 入口 | 使用场景 | 第一步 |
| :--- | :--- | :--- |
| **[StepsToGreat](#30-秒快速开始)** | 用能读写本地文件的 AI 直接开课 | [下载 ZIP](https://github.com/wildcat430524/StepsToGreat/archive/refs/heads/main.zip)，解压后用 AI 打开整个文件夹 |
| [Steps2Great-skill](https://github.com/wildcat430524/Steps2Great-skill) | 在支持 Agent Skills 的客户端里随时请教导师 | 在学习目录运行 `npx skills add wildcat430524/Steps2Great-skill` |
| [STG Desk](https://github.com/wildcat430524/STG-Desk) | 在 Windows 上离线读课、做题和复习 | [下载便携版](https://github.com/wildcat430524/STG-Desk/releases/latest)，打开学习文件夹或先试用演示 |
| [dsh-stg](https://github.com/wildcat430524/dsh-stg) | 留在 DeepSeek Harness 里边读边问 | [下载插件包](https://github.com/wildcat430524/dsh-stg/releases/latest)，在 DSH 安装后进入「学习」 |

**换工具前先保存。** 用另一款工具打开同一学习目录，就能接着看 Markdown 里的课程、作答和已写入的反馈。复制文件夹不会带走未保存的草稿或 DSH 对话。

选择同时包含 `AGENTS.md` 和 `我的学习/` 的那一层。换到新的 AI 客户端后，可以先发这句话核对进度。

> 请先读 AGENTS.md 和「我的学习/00-学习档案.md」的交接状态，核对本轮题目和已保存的作答。告诉我上次停在哪里、下一步做什么。先别批改或改动文件。

---

## 常见问题

<details>
<summary><strong>换客户端或跨天回来时怎样接着学？</strong></summary>

先保存，用新客户端打开包含 `我的学习/00-学习档案.md` 的根目录，发一句「继续」。导师会从档案顶部找到上次停下的位置。

</details>

<details>
<summary><strong>怎样固定自己的学习偏好（如「每次只出一道题」）？</strong></summary>

把个人偏好写进 [`我的学习/我的规则.md`](./我的学习/我的规则.md)。升级框架时按 [`docs/UPGRADE.md`](./docs/UPGRADE.md) 操作可完整保留规则、档案与原答。

</details>

<details>
<summary><strong>项目收费吗？</strong></summary>

协议、模板和配套工具完全开源免费；模型调用费用取决于你所选 AI 客户端与模型服务商的计费规则。[更多问题全文](./docs/readme-details.md#常见问题全文)

</details>

---

## 验证、文档与贡献

- **自动化校验**：CI 覆盖跳板一致性、`validate-state.mjs`（12 条不变式 + 夹具回归）、资料检索、行为评测、路由预算与严格模式 Mermaid 渲染校验。本地运行 `npm run verify`。[行为评测方法](./docs/behavior-evaluation.md) · [仿真案例](./docs/simulations/) · [端到端报告](./docs/E2E-RUN-REPORT.md)
- **设计深入阅读**：[完整说明](./docs/readme-details.md) · [10 篇架构决策记录](./docs/adr/) · [导师核心协议](./协议/00_导师协议.md) · [AGENTS.md](./AGENTS.md)
- **欢迎贡献**：用自己的教材跑一轮，遇到漏判、引用失真或无法续学，欢迎提 Issue 附上可复现例子；也欢迎贡献新学科包或新 AI 工具跳板！觉得有帮助的话，请点一颗 ⭐ Star 支持。[贡献指南](./CONTRIBUTING.md) · [反馈问题](https://github.com/wildcat430524/StepsToGreat/issues)

---

## 许可证

代码采用 [MIT](./LICENSE)，教学协议、学科包、教程与模板采用 [CC BY 4.0](./LICENSE-DOCS)。转载教学文档请保留署名与出处。

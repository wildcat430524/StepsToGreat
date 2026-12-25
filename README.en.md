<div align="center">

![StepsToGreat · Open a folder and start your first lesson](./docs/assets/hero-en.png)

<h1>StepsToGreat</h1>

<p><strong>Bring your notes and a question. Your AI tutor gives you a short exercise, saves your first attempt and picks up where you left off next time.</strong></p>

<p>
  <a href="https://github.com/wildcat430524/StepsToGreat/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/wildcat430524/StepsToGreat/check.yml?branch=main&style=flat-square&label=CI%20check" alt="Content check"></a>
  <img src="https://img.shields.io/badge/version-v1.2.3-148A80?style=flat-square" alt="Version v1.2.3">
  <img src="https://img.shields.io/badge/AI%20Client%20Pointers-25%2B-2563EB?style=flat-square" alt="25+ Client Pointers">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/Code-MIT-4B5563?style=flat-square" alt="Code MIT"></a>
  <a href="./LICENSE-DOCS"><img src="https://img.shields.io/badge/Docs-CC%20BY%204.0-6B7280?style=flat-square" alt="Docs CC BY 4.0"></a>
</p>

<p>
  <a href="#30-second-quick-start">Quick Start</a> ·
  <a href="#socratic-tutoring-loop">Tutoring Loop</a> ·
  <a href="#3-dimension-mastery-gates">Mastery Gates</a> ·
  <a href="#25-client-entry-points">Clients</a> ·
  <a href="#stepstogreat-ecosystem">Compare tools</a> ·
  <a href="./docs/readme-details.en.md">Full Guide</a>
</p>

<p><a href="./README.md">简体中文</a> · <strong>English</strong></p>

</div>

---

## Why StepsToGreat?

You can explain what `-2` means, but can you predict what `items[-2:]` returns? Try a short exercise and see where your reasoning changes.

- **Ask a question.** Get a direct explanation or a hint. A quick question doesn’t change your study record.
- **Practice.** Answer one to three questions. The tutor keeps your original wording and checks your understanding, reasoning and use of the subject’s conventions.
- **Come back later.** Open the folder in another compatible client. Your lesson and feedback are there even if the chat is gone.

Explore the [five-minute sample lesson](./示例/演示学科/README.md) or [compare the four tools](#stepstogreat-ecosystem).

---

## 30-Second Quick Start

1. **Get the study folder**: [Download ZIP](https://github.com/wildcat430524/StepsToGreat/archive/refs/heads/main.zip) and extract it (or `git clone https://github.com/wildcat430524/StepsToGreat.git`).
2. **Open the whole folder** in any AI client with local file read/write access (Codex, Claude Code, DSH, Cursor, Windsurf, Trae, Gemini CLI, Cline, Qoder, etc.). [Client setup guide](./教程/02-agent-setup-guide.en.md)
3. **Tell the tutor what you want to learn today**:

```text
Please read AGENTS.md first. I know Python loops and get confused by negative indices.
I want to read list slices. I have 15 minutes today.
```

> Answer right in chat or edit the current round's `01_学生回答.md` directly. For formal practice, the tutor preserves your original answer verbatim, re-reads both question and work, and grades the whole round together.

![StepsToGreat workspace layout and single-round dialogue preview](./docs/assets/workspace-preview-en.png)

---

## Socratic Tutoring Loop

The tutor follows `AGENTS.md` to distinguish a request for a hint from an answer you want reviewed.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/tutoring-loop-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/tutoring-loop-en-light.png">
    <img src="./docs/assets/tutoring-loop-en-light.png" alt="StepsToGreat Socratic Tutoring & Mastery Loop">
  </picture>
</p>

**Example exchange:**

> **Tutor**　There are three items in `["milk", "bread", "eggs"]`. What would `items[-2:]` keep?
>
> **Learner**　Bread. −2 is the second item from the end.
>
> **Tutor**　You found the starting point. `-2` points to bread. The blank after the colon tells the slice to go all the way to the end. What comes after bread?

- Explore further: [Full learning workflow](./docs/learning-workflow.en.md) · [Five-minute walkthrough](./示例/演示学科/README.md) · [State machine](./协议/04_状态机.en.md)

---

## 3-Dimension Mastery Gates

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/three-dimensions-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/three-dimensions-en-light.png">
    <img src="./docs/assets/three-dimensions-en-light.png" alt="3-Dimension Mastery Gates and Two-Layer Progress">
  </picture>
</p>

### Two Separate Layers of Progress

Module progress counts units that have passed **final assessment**. The micro-goal checklist tracks skills verified by **actual answer evidence** in the current block:

**Python lists · 1 of 4 units mastered (illustration)**

![One out of four Python list units mastered](./docs/assets/module-progress-compact-1-of-4.svg)

- [x] Find the starting position of a negative index
- [ ] Independently predict the result of a slice with no end index

When you complete a goal, the tutor summarizes what you can now do and gives a clean stopping point. [Progress rules](./协议/06_小目标进度.en.md)

### 10 subject packs for different kinds of practice

For photography, you might try focusing on a moving subject or compare two crops that leave room for a cover headline. Tell the tutor which result you want. [How practice is chosen](./学科包/README.en.md)

| Subject Pack | Dimension ③ Check | Typical Topics | File |
| :--- | :--- | :--- | :--- |
| 💻 **Programming** | Compilable syntax & structure | Python, Java, JS, SQL, Algorithms | [`学科包/编程.en.md`](./学科包/编程.en.md) |
| 🗣️ **Language** | Grammar, tense, collocation & usage | English, Japanese, Foreign Languages | [`学科包/语言.en.md`](./学科包/语言.en.md) |
| 📖 **Humanities** | Argument structure, terms & citation | History, Philosophy, Law, Literature | [`学科包/文科.en.md`](./学科包/文科.en.md) |
| 🔬 **STEM** | Step derivations, symbols & units | Calculus, Physics, Chemistry, Biology | [`学科包/理科.en.md`](./学科包/理科.en.md) |
| 📝 **Exams** | Rubric format & scoring coverage | Standardized & certification exams | [`学科包/考试.en.md`](./学科包/考试.en.md) |
| 🎨 **Creative work** | Delivery and readability | Writing, illustration, photography, editing, design | [Creative work](./学科包/创作.en.md) |
| 🛠️ **Practical skills** | Outcome checks and constraints | Software, equipment, crafts, everyday procedures | [Practical skills](./学科包/操作.en.md) |
| 🎵 **Performance** | Timing, control or consistency | Music, singing, dance, sports | [Performance](./学科包/表现.en.md) |
| 💬 **Communication** | Register and clear commitments | Interviews, presentations, negotiation, teamwork | [Communication](./学科包/沟通.en.md) |
| 🔎 **Inquiry** | Traceable data, units and methods | Surveys, experimental design, data analysis | [Inquiry](./学科包/探究.en.md) |

> In an interview in another language you can practice phrasing, handling a follow-up and pronunciation separately. With a transcript alone, pronunciation stays unverified. For other fields use the [custom template](./学科包/_自定义学科包模板.md) to agree on criteria for your task.

---

## Teach From Your Own Material

Place your lecture notes, Markdown chapters, or textbooks inside `资料/` and tell the tutor which section to study. It reads `资料/索引.md` and the exact section—including edge cases and exceptions—and cites the file and heading as it teaches. Run OCR on scanned PDFs first, or point the tutor to a verifiable primary source. [Materials guide](./资料/README.md) · [Retrieval & citation guide](./docs/material-retrieval.md)

---

## 25+ Client Entry Points

StepsToGreat keeps a single contract in [`AGENTS.md`](./AGENTS.md) and auto-generates **25 client pointers** (`CLAUDE.md`, `CODEBUDDY.md`, `GEMINI.md`, `.cursor/rules/`, `.trae/rules/`, `.windsurf/rules/`, `.agents/rules/`, etc.) via `_tools/setup-agents.mjs`.

<details>
<summary><strong>Supported AI clients and setup notes</strong></summary>

| Integration Type | Supported Tools | Notes |
| :--- | :--- | :--- |
| **Native `AGENTS.md`** | Codex CLI · DeepSeek Harness (DSH) · Cursor · Windsurf · Cline · Zed · Qoder · opencode | Zero config — open the root folder |
| **Generated Pointers** | Claude Code (`CLAUDE.md`) · CodeBuddy (`CODEBUDDY.md`) · Gemini CLI (`GEMINI.md`) · Antigravity (`.agents/rules/`) · Qwen Code (`QWEN.md`) · Aider (`CONVENTIONS.md`) | Redirects straight to `AGENTS.md` |
| **Opt-in Toggle** | Trae | Enable "Include AGENTS.md in context" in rule settings |

> Full matrix in [`docs/AGENT-COMPAT.md`](./docs/AGENT-COMPAT.md) and [`教程/01-five-minute-setup.en.md`](./教程/01-five-minute-setup.en.md).

</details>

---

## StepsToGreat Ecosystem

**Pick one tool to start.** Use this folder with a file-aware AI client, add the Skill to an existing client, or use a workbench to read and answer side by side.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/ecosystem-en-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/ecosystem-en-light.png">
    <img src="./docs/assets/ecosystem-en-light.png" alt="StepsToGreat Ecosystem Overview">
  </picture>
</p>

| Entry point | Choose it if you want to… | First step |
| :--- | :--- | :--- |
| **[StepsToGreat](#30-second-quick-start)** | Study with an AI client that can read and write local files | [Download the ZIP](https://github.com/wildcat430524/StepsToGreat/archive/refs/heads/main.zip), unzip it and open the folder in your client. |
| [Steps2Great-skill](https://github.com/wildcat430524/Steps2Great-skill/blob/main/README.en.md) | Use a tutor in a client that supports Agent Skills | Run `npx skills add wildcat430524/Steps2Great-skill` in your study folder. |
| [STG Desk](https://github.com/wildcat430524/STG-Desk/blob/main/README.en.md) | Read, write answers and review offline on Windows | [Download the portable app](https://github.com/wildcat430524/STG-Desk/releases/latest) and open a folder or try the demo. |
| [dsh-stg](https://github.com/wildcat430524/dsh-stg/blob/main/README.en.md) | Ask questions beside the lesson inside DeepSeek Harness | [Download the plugin](https://github.com/wildcat430524/dsh-stg/releases/latest), install it in DSH and open **Learn**. |

**Save before switching tools.** Open the same study folder to pick up your lessons, answers and feedback saved in Markdown. Unsaved drafts and DSH conversations stay outside the folder.

Open the folder containing both `AGENTS.md` and `我的学习/`. In a new AI client, try this first.

> Read AGENTS.en.md and the handoff in 我的学习/00-学习档案.md. Check the current questions and saved answers. Tell me where I left off and what to do next. Please wait before grading or editing files.

---

## FAQ

<details>
<summary><strong>How do I continue in another AI client?</strong></summary>

Save your work. Open the folder containing `我的学习/00-学习档案.md` with a compatible client and say “continue”. The tutor reads the last checkpoint from that file.

</details>

<details>
<summary><strong>How do I save personal study rules (e.g., "one question at a time")?</strong></summary>

Add your preferences to [`我的学习/我的规则.en.md`](./我的学习/我的规则.en.md). Follow [`docs/UPGRADE.md`](./docs/UPGRADE.md) when upgrading to preserve rules, profiles, and answers.

</details>

<details>
<summary><strong>Is it free?</strong></summary>

Yes—the protocol, templates, and tools are completely open source. Model usage is billed only by the AI client or provider you choose. [Full FAQ](./docs/readme-details.en.md#full-faq)

</details>

---

## Verification, Docs & Contributing

- **Automated Checks**: CI verifies pointer parity, state machine integrity (`validate-state.mjs` enforcing **these 12 invariants** across fixtures), material retrieval, behavior evals, routing contracts, and strict headless Mermaid rendering. Run `npm run verify` locally. [Evaluation method](./docs/behavior-evaluation.md) · [Simulations](./docs/simulations/) · [E2E report](./docs/E2E-RUN-REPORT.md)
- **Deep Dive**: [Expanded guide](./docs/readme-details.en.md) · [10 ADRs](./docs/adr/) · [Tutor protocol](./协议/00_导师协议.en.md) · [AGENTS.md](./AGENTS.md)
- **Contribute**: Try a round with your own textbook! If grading, citation, or resuming breaks, open an issue with a reproducible example—or submit a new subject pack or client pointer. If StepsToGreat helps you learn, consider leaving a ⭐ Star! [Contributing](./CONTRIBUTING.md) · [Report an issue](https://github.com/wildcat430524/StepsToGreat/issues)

---

## License

Code is licensed under [MIT](./LICENSE). Protocols, subject packs, tutorials, and templates are licensed under [CC BY 4.0](./LICENSE-DOCS). Keep attribution when redistributing teaching material.

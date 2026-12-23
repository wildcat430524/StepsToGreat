#!/usr/bin/env node
/**
 * regression-state.mjs —— 状态校验器的回归测试（把弱模型实测抓到的缺陷钉住）
 *
 * 为什么不满足于「跑一次真工作区看看」：
 *   本文件的每个用例都是**弱模型真实踩出来的坑**的精简复现。
 *   有了它们，改动 validate-state.mjs 后能立刻知道有没有把已修的缺陷放回去。
 *
 * 用例一览（每个用例 = 一段造出来的档案/回答文档 + 期望的判定）：
 *   T1  I11 时序缺口：回答文档有重复小节，但 📊 是「⏳ 待作答」
 *       → 必须 FAILED（曾经 PASSED —— I11 被写在 isMastered 循环内，只有已掌握的课才查）
 *   T2  I11 基本盘：📊 标已掌握 + 重复小节 → 必须 FAILED
 *   T3  I6 备注写法：备注写 `证据：`<路径>.md`「最终复评结果」（说明）`
 *       → 必须 PASSED（必须能把路径从说明文字里抠出来；曾经误报「证据文件不存在」）
 *   T4  干净通过：合规档案 + 唯一复评区 → 必须 PASSED
 *   T5  空模板 → 必须判「空模板」（不误判为失败）
 *
 * 用法：
 *   node tests/regression-state.mjs            # 全跑
 *   node tests/regression-state.mjs --json     # 机器可读
 *   VALIDATOR_UNDER_TEST=<路径> node tests/regression-state.mjs   # 指定被测校验器
 *
 * 退出码：0 = 全部符合预期 / 1 = 有用例不符合预期
 */

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const VALIDATOR = process.env.VALIDATOR_UNDER_TEST || join(ROOT, '_tools', 'validate-state.mjs');
const JSON_OUT = process.argv.includes('--json');
const TMP = join(HERE, '.tmp-regression');

const LESSON_REL = '我的学习/学科/Python/01-变量/01_学生回答.md';
const TEACH_REL = '我的学习/学科/Python/01-变量/01_教学引导.md';

/** 合规的回答文档：唯一复评区 + 三段式 */
const ANSWER_CLEAN = [
  '# Python | 01_学生回答',
  '',
  '## 主题：变量',
  '',
  '## 第一轮 · 问题 1',
  '**你的回答：**',
  '',
  '```',
  'x = 1',
  '```',
  '',
  '---',
  '',
  '## 最终复评结果',
  '',
  '**复评日期**：2026-09-22',
  '',
  '| 题号 | 概念理解 | 逻辑正确 | 语法可编译 | 结论 |',
  '|------|----------|----------|----------|------|',
  '| 1 | ✅ | ✅ | ✅ | 通过 |',
  '',
  '**最终结论**：变量已掌握。',
  '',
  '---',
  '',
  '## 正确答案与解析',
  '',
  '### 问题 1',
  '**你的原答案**：把 `x = 1` 写成了 `x == 1`',
  '**问题在哪里**：`==` 是比较，`=` 才是赋值，会得到布尔值而不是存下数字。',
  '**我改成**：`x = 1`',
  '',
].join('\n');

/** 重复小节 + 残留占位 —— I11 要拦的东西 */
const ANSWER_DUP = [
  ANSWER_CLEAN,
  '---',
  '',
  '## 最终复评结果',
  '（整课所有轮次通过后由导师填写）',
  '',
  '---',
  '',
  '## 正确答案与解析',
  '（评估完成后由导师填写）',
  '',
].join('\n');

/** 空模板档案（含「（尚未开始）」，校验器应判 NEW） */
const PROFILE_BLANK = [
  '# 00_学习档案（Learning Profile）',
  '',
  '## 📋 学生信息',
  '',
  '| 项目 | 内容 |',
  '|------|------|',
  '| **学习开始日期** | （尚未开始） |',
  '| **当前学科** | （尚未开始） |',
  '| **使用的学科包** | （尚未开始） |',
  '| **先前基础** | （尚未开始） |',
  '| **学习方式** | （尚未开始） |',
  '| **目标** | （尚未开始） |',
  '| **每天可投入** | （尚未开始） |',
  '',
  '## 🚦 当前交接状态',
  '',
  '| 项目 | 当前状态 |',
  '|------|----------|',
  '| **当前学科** | （尚未开始） |',
  '| **当前课次** | （尚未开始） |',
  '| **最近完成** | （尚未开始） |',
  '| **教学文档** | （尚未开始） |',
  '| **回答文档** | （尚未开始） |',
  '| **当前进度** | （尚未开始） |',
  '| **接手后的第一步** | （尚未开始） |',
  '| **推进条件** | （尚未开始） |',
  '',
  '## 📊 知识点掌握情况（权威掌握表）',
  '',
  '| 知识点 | 状态 | 评估日期 | 备注 |',
  '|--------|------|----------|------|',
  '| <知识点> | ⏳ 待作答 | <yyyy-mm-dd> | <文档已建，答案为空> |',
  '',
  '## ⏳ 待办：复评与复习（唯一待办表）',
  '',
  '| 事项 | 触发条件 | 安排 | 证据入口 | 状态 |',
  '|------|----------|------|----------|------|',
  '| <事项> | <为什么挂起> | <什么时候做> | <路径> | ⚠️ 挂起（不阻塞主线） |',
  '',
  '## 📚 课次 ↔ 文档索引',
  '',
  '| 课次 | 知识点 | 教学文档 | 回答文档 |',
  '|------|--------|----------|----------|',
  '| #1 | <知识点> | <路径> | <路径> |',
  '',
].join('\n');

/**
 * 造一份「已开课」的档案。
 * - status/note 控制 📊 那一行
 * - teach/answerDoc 覆盖 🚦 的路径写法（测「待建」这类自述）
 * - indexLesson=false 表示 📚 里不登记课次（摸底阶段就是这样：课还没排出来）
 */
function profile({ status, note, teach = TEACH_REL, answerDoc = LESSON_REL, indexLesson = true }) {
  return [
    '# 00_学习档案（Learning Profile）',
    '',
    '## 📋 学生信息',
    '',
    '| 项目 | 内容 |',
    '|------|------|',
    '| **学习开始日期** | 2026-09-22 |',
    '| **当前学科** | Python |',
    '| **使用的学科包** | 编程.md |',
    '| **先前基础** | 零基础 |',
    '| **学习方式** | Socratic 引导 + 掌握学习法 |',
    '| **目标** | 处理 Excel |',
    '| **每天可投入** | 30 分钟 |',
    '',
    '## 🚦 当前交接状态',
    '',
    '| 项目 | 当前状态 |',
    '|------|----------|',
    '| **当前学科** | Python |',
    '| **当前课次** | #1 变量 |',
    '| **最近完成** | — |',
    `| **教学文档** | ${teach} |`,
    `| **回答文档** | ${answerDoc} |`,
    '| **当前进度** | 已通过 |',
    '| **接手后的第一步** | 发下一课 |',
    '| **推进条件** | 三维全通过 |',
    '',
    '## 📊 知识点掌握情况（权威掌握表）',
    '',
    '| 知识点 | 状态 | 评估日期 | 备注 |',
    '|--------|------|----------|------|',
    `| 变量与 print | ${status} | 2026-09-22 | ${note} |`,
    '',
    '## ⏳ 待办：复评与复习（唯一待办表）',
    '',
    '| 事项 | 触发条件 | 安排 | 证据入口 | 状态 |',
    '|------|----------|------|----------|------|',
    '| — | — | — | — | — |',
    '',
    '## 📚 课次 ↔ 文档索引',
    '',
    '| 课次 | 知识点 | 教学文档 | 回答文档 |',
    '|------|--------|----------|----------|',
    ...(indexLesson ? [`| #1 | 变量与 print | ${TEACH_REL} | ${LESSON_REL} |`] : []),
    '',
  ].join('\n');
}

const CASES = [
  {
    id: 'T1',
    name: 'I11 时序缺口：重复小节 + 📊 仍是「⏳ 待作答」→ 必须 FAILED',
    why: '曾经 PASSED —— I11 写在 isMastered 循环内，未标已掌握的课从不检查',
    answer: ANSWER_DUP,
    profile: profile({ status: '⏳ 待作答', note: '文档已建，答案为空' }),
    expect: /FAILED/,
    expectMention: /\[I11\]/,
  },
  {
    id: 'T2',
    name: 'I11 基本盘：重复小节 + 📊 已掌握 → 必须 FAILED',
    why: '上游那次弱模型测试就是这个失误（写了两份互相矛盾的复评区）',
    answer: ANSWER_DUP,
    profile: profile({ status: '✅ 已掌握', note: LESSON_REL }),
    expect: /FAILED/,
    expectMention: /\[I11\]/,
  },
  {
    id: 'T3',
    name: 'I6 备注写法：带标签 + 反引号 + 后缀说明 → 必须 PASSED',
    why: '弱模型就是这样写备注的，曾被误报「证据文件不存在」',
    answer: ANSWER_CLEAN,
    profile: profile({
      status: '✅ 已掌握',
      note: '证据：`' + LESSON_REL + '`「最终复评结果」（2 处代改 + 1 次追问换 2 角度讲通）',
    }),
    expect: /PASSED/,
  },
  {
    id: 'T4',
    name: '干净通过：合规档案 + 唯一复评区 → 必须 PASSED',
    why: '基本盘：修复不能把正常情况判失败',
    answer: ANSWER_CLEAN,
    profile: profile({ status: '✅ 已掌握', note: LESSON_REL }),
    expect: /PASSED/,
  },
  {
    id: 'T5',
    name: '空模板 → 必须判「空模板」（不误判为失败）',
    why: '还没开始使用不该被判失败',
    answer: undefined,
    profile: PROFILE_BLANK,
    expect: /状态：NEW（空模板）|BLANK/,
  },
  {
    id: 'T6',
    name: '🚦 自述「待建/待发布」→ 必须是提示，不是失败',
    why: '弱模型诚实标注「文件还没建」，曾被判 I3「指向不存在的文件」—— 等于惩罚诚实',
    answer: undefined,
    profile: profile({
      status: '⏳ 待作答',
      note: '文档已建，答案为空',
      teach: '待发布（摸底通过后建 我的学习/学科/Python/01-变量/01_教学引导.md）',
      answerDoc: '我的学习/学科/Python/01-变量/01_学生回答.md（待建，学生作答后创建）',
      indexLesson: false, // 摸底阶段 📚 里还没有课次，这才是真实形态
    }),
    expect: /状态：PASSED/,
    // 同时必须给出提示，不能默默放行
    expectMention: /仍是占位值/,
  },
  {
    id: 'T7',
    name: '🚦 写了个不存在的路径但不自称「待建」→ 必须 FAILED',
    why: '放宽「待建」不能把真正忘填/写错路径的情形一起放过（防过度放宽）',
    answer: ANSWER_CLEAN,
    profile: profile({
      status: '✅ 已掌握',
      note: LESSON_REL,
      answerDoc: '我的学习/学科/Python/01-变量/根本不存在.md',
    }),
    expect: /FAILED/,
    expectMention: /\[I3\]/,
  },
];

// 协议/03_落档事件表.en.md §5–7。文件仍用跨客户端约定的中文路径。
const englishGuide = '[Guide](./学科/Python/01-变量/01_教学引导.md)';
const englishAnswers = '[Answers](./学科/Python/01-变量/01_学生回答.md#final-re-assessment)';
const englishProfile = `# Profile
## 📋 Student info
| Item | Value |
| --- | --- |
| **Current subject** | Python |
| **Protocol version** | 1 |
## 🚦 Handoff Status
| Item | Current state |
| --- | --- |
| **Current subject** | Python |
| **Other active subjects** | English |
| **Current lesson** | Python #1 Variables |
| **Teaching guide** | ${englishGuide} |
| **Answer document** | ${englishAnswers} |
## 📊 Mastery table
| Topic | Status | Assessed | Notes |
| --- | --- | --- | --- |
| Variables | ✅ Mastered | 2026-09-22 | Passed on revision |
## ⏳ To-do
| Item | Trigger | Scheduled | Evidence entry | Status |
| --- | --- | --- | --- | --- |
| Spaced review #1 | In a week | 2026-09-29 | ${englishAnswers} | Pending |
## 📚 Lesson index
| Lesson | Topic | Teaching guide | Answer document | Status |
| --- | --- | --- | --- | --- |
| Python #1 | Variables | ${englishGuide} | ${englishAnswers} | ✅ Mastered |
`;
const englishAnswer = `# Variables
## Round 1
### Question 1
What value does x hold in x = 1?

**My answer**

1

## Final Re-assessment
**Re-assessment date**: 2026-09-22
| # | Conceptual understanding | Logical correctness | Formal correctness | Verdict |
| --- | --- | --- | --- | --- |
| 1 | ✅ | ✅ | — N/A | Pass |

**Final verdict**: Variables mastered.
## Correct Answers & Analysis
The assignment gives x the value 1.
`;
const fencedAnswer = ['**Student answer · 2026-09-22**', '', '````text', '```', englishAnswer, '````', ''].join('\n');

function setup(testCase) {
  rmSync(TMP, { recursive: true, force: true });
  const lessonDir = join(TMP, '我的学习', '学科', 'Python', '01-变量');
  mkdirSync(lessonDir, { recursive: true });
  writeFileSync(join(TMP, '我的学习', '00-学习档案.md'), testCase.profile, 'utf8');
  writeFileSync(join(lessonDir, '01_教学引导.md'), '# 01 变量\n\n概念…\n', 'utf8');
  if (testCase.answer !== undefined) {
    writeFileSync(join(lessonDir, '01_学生回答.md'), testCase.answer, 'utf8');
  }
}

const results = [];
CASES.push({
  id: 'T8', name: '高于支持的协议版本必须拒绝',
  why: '镜像新协议不能让旧工具静默放行', answer: ANSWER_CLEAN,
  profile: profile({ status: '✅ 已掌握', note: LESSON_REL }).replace('## 🚦', '| **协议版本** | 2 |\n\n## 🚦'),
  expect: /FAILED/, expectMention: /\[I12\]/,
});
CASES.push({
  id: 'T9', name: '路径名称含 pending 仍必须检查文件是否存在',
  why: '待建说明不能把包含相同单词的普通文件路径当成占位', answer: ANSWER_CLEAN,
  profile: profile({ status: '✅ 已掌握', note: LESSON_REL,
    answerDoc: '我的学习/学科/Python/01-变量/pending-missing.md' }),
  expect: /FAILED/, expectMention: /\[I3\]/,
});
CASES.push({
  id: 'T10', name: '直接复制 模板/学习档案模板.md 初始化 → 必须判「空模板」',
  why: '学习档案模板用 <学科名>/#NN <课名> 占位而非「尚未开始」，曾被误判成已开课并报 I3 提示',
  answer: undefined,
  profile: readFileSync(join(ROOT, '模板', '学习档案模板.md'), 'utf8'),
  expect: /状态：NEW（空模板）|BLANK/,
});
CASES.push({
  id: 'T11', name: '英文协议的档案、索引与复评表 → 识别真实课次和掌握记录',
  why: '忽略英文列也会显示 PASSED，必须检查实际解析结果',
  profile: englishProfile, answer: englishAnswer,
  expect: /状态：PASSED/, expectMention: /学科：Python .*当前课次：Python #1 Variables\s+已掌握知识点：1/,
}, {
  id: 'T12', name: '英文档案的复评表有不通过维度 → I7',
  why: '学科包可替换第三维度名称，编程题的可编译性也要检查',
  profile: englishProfile, answer: englishAnswer.replace('Formal correctness', 'Compilability').replace('— N/A', '❌'),
  expect: /FAILED/, expectMention: /\[I7\]/,
}, {
  id: 'T13', name: '中文档案和英文复评区可混用，围栏内的作答不算第二份复评',
  why: '桌面端以动态长度围栏保存学生原文，内容可能含标题',
  profile: profile({ status: '✅ 已掌握', note: LESSON_REL }), answer: fencedAnswer + englishAnswer,
  expect: /状态：PASSED/, expectMention: /已掌握知识点：1/,
}, {
  id: 'T14', name: '学生作答里的复评示例不能充当真实掌握证据',
  why: '仅有围栏中的复评表时必须明确报缺失',
  profile: englishProfile, answer: fencedAnswer,
  expect: /FAILED/, expectMention: /\[I6\]/,
}, {
  id: 'T15', name: '中英文复评小节重复，未评估时也需报错',
  why: '两个客户端写入不同语言的表头仍是同一个小节',
  profile: englishProfile.replace('✅ Mastered', '⏳ Awaiting answer'), answer: englishAnswer + '\n## 最终复评结果\n',
  expect: /FAILED/, expectMention: /\[I11\]/,
}, {
  id: 'T16', name: '无图标英文交接表的失效链接与新协议版本不能被跳过',
  why: '普通标题、Markdown 链接和英文版本字段需要同时生效',
  profile: englishProfile.replace('🚦 Handoff Status', 'Current handoff').replace(englishGuide, '[Guide](missing.md)')
    .replace('Protocol version** | 1', 'Protocol version** | 2'),
  answer: ANSWER_CLEAN, expect: /FAILED/, expectMention: [/\[I3\]/, /\[I12\]/],
}, {
  id: 'T17', name: '英文档案保留校验范围与提前推进约束',
  why: '必须检查英文索引、待办链接、评估日期和上轮尚未提交的记录',
  profile: englishProfile.replace('Python #1 Variables', 'Python #3 Loops')
    .replace('2026-09-22', '2026-02-31').replace('Spaced review #1 | In a week | 2026-09-29 | ' + englishAnswers,
      'Spaced review #1 | In a week | 2026-09-29 | missing.md')
    .replace('## ⏳', '| Intro | Awaiting answer | — | — |\n## ⏳')
    .concat('| Python #2 | Intro | missing.md | — | — |\n'),
  answer: englishAnswer, expect: /FAILED/, expectMention: [/\[I4\]/, /\[I8\]/, /\[I9\]/, /\[I5\]/],
}, {
  id: 'T18', name: '当前课被重复列入待办，复评锚点不等于复习任务',
  why: '证据链接指向 #final-re-assessment 时要看事项描述是否真的是复习',
  profile: englishProfile.replace('Spaced review #1', 'Answer this lesson'),
  answer: englishAnswer, expect: /FAILED/, expectMention: /\[I10\]/,
}, {
  id: 'T19', name: '未掌握与部分掌握不会触发整课复评检查',
  why: '英文状态包含 mastered 时须区分正反语义，保留尚未填写的复评模板',
  profile: englishProfile.replace('✅ Mastered', '⚠️ Partially mastered')
    .replace('## ⏳', '| Intro | Not mastered | — | — |\n## ⏳'),
  answer: '## Final Re-assessment\n(filled in by the tutor after every round of the lesson has passed)',
  expect: /状态：PASSED/, expectMention: /已掌握知识点：0/,
}, {
  id: 'T20', name: '英文保留模板和失效路径同时出现时不能整体跳过',
  why: 'Not started 和空字段仍需和真实交接状态一起判断',
  profile: englishProfile.replace('Python |', '(not started) |').replace(englishGuide, '[Guide](missing.md)')
    .replace(/^.*\| Variables \|.*$/gm, ''),
  answer: englishAnswer, expect: /FAILED/, expectMention: /\[I3\]/,
}, {
  id: 'T21', name: '档案里的注释和围栏样例不能取代真实交接',
  why: '注释与围栏里的路径有效，实际交接里缺少回答文档',
  profile: ['<!--', englishProfile, '-->', '~~~markdown', englishProfile, '~~~',
    englishProfile.replace(englishAnswers, '[Answers](missing.md)')].join('\n'),
  answer: englishAnswer, expect: /FAILED/, expectMention: /\[I3\]/,
});
// Custom criteria have stable column numbers even when none of the names occur in the legacy vocabulary.
// The profile legend historically used a bare checkmark in the mastery table.
// Count it as a claim only here. All final-review evidence rules still apply.
for (const [id, name, answer, rule] of [
  ['T33', '旧掌握表的单个勾选必须核对完整复评', ANSWER_CLEAN],
  ['T34', '旧勾选不掩盖缺失的最终结论', ANSWER_CLEAN.replace('**最终结论**：变量已掌握。', ''), 'I6'],
  ['T35', '旧勾选不掩盖未通过的执行项', ANSWER_CLEAN.replace('✅ | ✅ | ✅', '✅ | ⚠️ | ✅'), 'I7'],
  ['T36', '导师填写提示含句号仍不能留在已完成档案', ANSWER_CLEAN.replace('## 正确答案与解析', '## 正确答案与解析\n\n（整课所有轮次通过后由导师填写。）'), 'I11'],
]) {
  CASES.push({
    id, name, why: '掌握声明不可跳过证据核验', answer,
    profile: profile({status: '✅', note: LESSON_REL}),
    expect: rule ? /FAILED/ : /状态：PASSED/,
    expectMention: rule ? new RegExp('\\[' + rule + '\\]') : /已掌握知识点：1/,
  });
}

const performance = ANSWER_CLEAN.replace('概念理解 | 逻辑正确 | 语法可编译', '① 目标辨别 | ② 动作配合 | ③ 完成质量');
const inquiry = englishAnswer.replace('Conceptual understanding | Logical correctness | Formal correctness',
  '① Question and measure | ② Inference | ③ Traceability').replace('— N/A', '✅');
for (const [id, name, answer, expected] of [
  ['T22', '表现类的三个自定义维度均已核实', performance],
  ['T23', '创作取舍尚未核实，不能只看熟悉的维度名', ANSWER_CLEAN
    .replace('概念理解 | 逻辑正确 | 语法可编译', '① 意图与受众 | ② 创作取舍 | ③ 交付规范')
    .replace('✅ | ✅ | ✅', '✅ | ⚠️ 待核实 | ✅'), 'I7'],
  ['T24', '英文探究任务可以用有编号的本地判据', inquiry],
  ['T25', '核验依据缺失不能用破折号跳过', inquiry.replace('✅ | Pass', '— ⚠️ pending | Pass'), 'I7'],
  ['T26', '自定义列序号重复时拒绝不完整的三维表', performance.replace('② 动作配合', '① 动作配合'), 'I6'],
  ['T27', '无适用维度的一行不能证明掌握', performance.replace('✅ | ✅ | ✅', '— | — 不适用 | N/A'), 'I7'],
  ['T28', '费曼轮保留只评第一维的豁免', performance.replace('✅ | ✅ | ✅', '✅ | — 不适用 | — 不适用')],
  ['T29', '同一维有通过和待核实标记时不能算通过', performance.replace('✅ | 通过', '✅ / ⚠️ 待核实 | 通过'), 'I7'],
  ['T30', '旧表头中未命中关键字的第二维同样要核实', ANSWER_CLEAN
    .replace('逻辑正确 | 语法可编译', '动作配合 | 完成质量')
    .replace('✅ | ✅ | ✅', '✅ | ⚠️ | ✅'), 'I7'],
  ['T31', '残缺的编号不能退回旧的关键字判定', performance.replace('② 动作配合', '逻辑正确'), 'I6'],
  ['T32', '所有列都没有维度依据时不能根据表格宽度认定掌握', performance
    .replace('① 目标辨别 | ② 动作配合 | ③ 完成质量', '作者 | 日期 | 备注'), 'I6'],
]) {
  CASES.push({
    id, name, why: '新学科的复评表必须能识别所有适用维度，缺少证据不得推进',
    profile: profile({ status: '✅ 已掌握', note: LESSON_REL }), answer,
    expect: expected ? /FAILED/ : /状态：PASSED/,
    expectMention: expected ? new RegExp('\\[' + expected + '\\]') : /已掌握知识点：1/,
  });
}
for (const c of CASES) {
  setup(c);
  let out = '';
  let code = 0;
  try {
    out = execFileSync(process.execPath, [VALIDATOR, '--root', TMP], { encoding: 'utf8', cwd: ROOT });
  } catch (error) {
    out = String(error.stdout ?? error.message);
    code = error.status ?? 1;
  }
  const statusOk = c.expect.test(out);
  const mentionOk = c.expectMention === undefined || [c.expectMention].flat().every((pattern) => pattern.test(out));
  results.push({
    id: c.id,
    name: c.name,
    why: c.why,
    pass: statusOk && mentionOk,
    expected: String(c.expect),
    exit: code,
    output: out.trim(),
  });
}

rmSync(TMP, { recursive: true, force: true });

if (JSON_OUT) {
  console.log(JSON.stringify({ validator: VALIDATOR, results }, null, 2));
} else {
  console.log(`状态校验器回归测试：${CASES.length} 个用例`);
  console.log(`被测校验器：${VALIDATOR}\n`);
  for (const r of results) {
    console.log(`${r.pass ? '✅' : '❌'} ${r.id}  ${r.name}`);
    if (!r.pass) {
      console.log(`     期望匹配：${r.expected}`);
      console.log(`     为什么钉这条：${r.why}`);
      console.log('     实际输出：');
      for (const line of r.output.split('\n')) console.log('       ' + line);
    }
  }
  const failed = results.filter((r) => !r.pass).length;
  console.log(
    `\n${failed === 0 ? `✅ 全部 ${CASES.length} 个用例符合预期` : `❌ ${failed}/${CASES.length} 个用例不符合预期`}`,
  );
}

process.exit(results.some((r) => !r.pass) ? 1 : 0);

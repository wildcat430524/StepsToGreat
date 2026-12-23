// Routing-contract regression.
//
// Purpose: the protocol entry used to duplicate rule text and force every new
// session through the full onboarding + protocol read. That cost input tokens
// on every turn, including ordinary Q&A. These checks fail when that behaviour
// comes back:
//   - the Q&A / hint / formal-submission split disappears or is weakened;
//   - the entry re-absorbs action-specific schemas that belong in 协议/;
//   - generated client pointers tell agents to read everything up front;
//   - the single-source detail (correction template, final-review table) is
//     deleted instead of kept in the protocol;
//   - the entry grows back over the default-injection budget.
// They do not pin prose beyond those contract points.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const bytes = (rel) => readFileSync(join(ROOT, rel)).length;

const entryZh = read('AGENTS.md');
const entryEn = read('AGENTS.en.md');
const protocolZh = read('协议/00_导师协议.md');
const protocolEn = read('协议/00_导师协议.en.md');
const introZh = read('协议/05_对话导入.md');
const introEn = read('协议/05_对话导入.en.md');
const progressZh = read('协议/06_小目标进度.md');
const progressEn = read('协议/06_小目标进度.en.md');
const filing = read('协议/03_落档事件表.md');
const setup = read('_tools/setup-agents.mjs');

// A budget, not a target. The 2026-11-15 baseline was 16,543 (zh) / 19,121 (en),
// reduced to 13,418 / 16,498, and tightened again in 2026-11-28 to ~10.6 KB / ~12.4 KB.
// Headroom is left for genuine additions; raise a cap only with a measured reason,
// never to let duplicated detail back in.
const ENTRY_BUDGET_BYTES = { zh: 12_000, en: 14_000 };
const PROTOCOL_DETAIL_MARKERS = [
  's2g-goal-view',
  'viewBox="0 0 200 20"',
  '| 题号 | 概念理解 | 逻辑正确 | 规范表达 | 结论 |',
  '## 1️⃣ 问题',
];

test('entry keeps the Q&A / hint / formal-submission routing contract', () => {
  for (const [lang, text, required] of [
    ['zh', entryZh, ['具体问题直答', '不判三维', '正式提交', '重读', '提示', '解释']],
    ['en', entryEn, ['Answer the question directly', 'Do not grade', 'Formal submission', 'Re-read', 'hint', 'explain']],
  ]) {
    for (const token of required) {
      assert.ok(text.includes(token), `${lang} entry lost routing token: ${token}`);
    }
    assert.match(text, /不判三维|Do not grade/, `${lang} entry must forbid grading ordinary Q&A`);
  }
});

test('entry no longer forces a full onboarding/protocol read on every turn', () => {
  assert.ok(!entryZh.includes('完整阅读'), 'zh entry must not demand fully reading a large file');
  assert.ok(!entryZh.includes('按顺序做，不许跳'), 'zh entry must not restore the rigid onboarding order');
  assert.match(entryZh, /不默认走完整流程/, 'zh entry must forbid defaulting to the full flow');

  assert.ok(!entryEn.includes('read it fully'), 'en entry must not demand fully reading a large file');
  assert.ok(!entryEn.includes('go back to the root and read it fully'), 'en entry must not restore the rigid onboarding order');
  assert.match(entryEn, /do \*\*not\*\* default to the full onboarding flow/i, 'en entry must forbid defaulting to the full flow');
});

test('entry does not duplicate action-specific formats kept in protocols', () => {
  for (const marker of PROTOCOL_DETAIL_MARKERS) {
    assert.ok(!entryZh.includes(marker), `zh entry re-absorbed protocol detail: ${marker}`);
    assert.ok(!entryEn.includes(marker), `en entry re-absorbed protocol detail: ${marker}`);
  }
});

test('protocols still hold the single detailed source for correction and final review', () => {
  assert.ok(protocolZh.includes('## 5. 代改协议'), 'zh protocol lost its correction section');
  assert.ok(protocolZh.includes('## 1️⃣ 问题'), 'zh protocol lost the three-part correction template');
  assert.ok(protocolEn.includes('## 1️⃣ 问题') || protocolEn.includes('three-part'), 'en protocol lost the correction template');
  assert.ok(filing.includes('| 题号 | 概念理解 | 逻辑正确 | 规范表达 | 结论 |'), 'filing table lost the final-review schema');
  assert.ok(protocolZh.includes('### 0.1 先分流'), 'zh protocol lost the routing preface');
  assert.ok(protocolEn.includes('### 0.1 Route the message first'), 'en protocol lost the routing preface');
  assert.match(protocolZh, /普通答疑、提示和解释不触发三维评估，也不落档/, 'zh protocol must keep Q&A out of grading and filing');
  assert.match(protocolEn, /Ordinary Q&A, hints and explanations never trigger the three dimensions and are never filed/, 'en protocol must keep Q&A out of grading and filing');
});

test('two-layer progress view is scoped to block starts and real state changes', () => {
  assert.match(introZh, /开始新块时|普通答疑、要提示或追问解释时不展示这套视图/);
  assert.match(introEn, /Starting a new block|ordinary Q&A, a hint or a clarification request do not render this view/);
  assert.match(progressZh, /不是每轮都要出现/);
  assert.match(progressEn, /not needed every round/);
});

test('entry still carries the non-negotiable teaching gates', () => {
  for (const [lang, text, required] of [
    ['zh', entryZh, ['1–3 题', '三维', '重读', '费曼', '资料/索引.md', '追加', '我的规则.md']],
    ['en', entryEn, ['1–3 questions', 'three dimensions', 're-read', 'Feynman', '资料/索引.md', 'append', '我的规则.md']],
  ]) {
    for (const token of required) {
      assert.ok(text.includes(token), `${lang} entry lost required teaching gate: ${token}`);
    }
  }
});

test('default-injected entry stays within the measured input budget', () => {
  for (const [lang, rel] of [['zh', 'AGENTS.md'], ['en', 'AGENTS.en.md']]) {
    const size = bytes(rel);
    assert.ok(size <= ENTRY_BUDGET_BYTES[lang],
      `${rel} is ${size} bytes, over the ${ENTRY_BUDGET_BYTES[lang]}-byte default-injection budget`);
  }
});

test('every generated client pointer routes instead of demanding a full read', () => {
  const targetsBlock = setup.split('const TARGETS = [')[1]?.split(/\n\];/)[0] ?? '';
  // The AGENTS.md truth entry carries `skip: true`; only real pointers are generated.
  const entries = targetsBlock.split(/\n\s*\},/);
  const paths = [];
  for (const entry of entries) {
    if (/skip:\s*true/.test(entry)) continue;
    const m = /path:\s*'([^']+)'/.exec(entry);
    if (m) paths.push(m[1]);
  }
  assert.ok(paths.length >= 20, `pointer target list unexpectedly small: ${paths.length}`);
  for (const rel of paths) {
    const text = read(rel);
    assert.ok(!text.includes('完整阅读'), `${rel} tells the agent to read files in full`);
    assert.ok(text.includes('先判断学生这条消息要做什么'), `${rel} is missing the routing instruction`);
    assert.ok(text.includes('不要') && text.includes('预读'), `${rel} is missing the do-not-pre-read instruction`);
    assert.ok(text.includes('无需重复读取'), `${rel} should skip re-reading AGENTS.md when already loaded`);
  }
});

test('entry and protocols encode adaptive entry and crisp chat-vs-doc teaching output', () => {
  assert.match(entryZh, /按起点自适应切入/);
  assert.match(entryZh, /先直觉与例子/);
  assert.match(entryZh, /聊天与文档分工/);
  assert.match(entryEn, /Adapt entry to the starting point/);
  assert.match(entryEn, /Intuition and concrete example/);
  assert.match(entryEn, /Separate chat from documents/);
  assert.match(introZh, /不要固定用故事或算术题开场/);
  assert.match(introEn, /do not force a fixed story or arithmetic warm-up/i);
  assert.match(protocolZh, /教学输出四原则/);
  assert.match(protocolEn, /Four output principles/);
});

test('general questions, saved tasks and full courses have different entry requirements', () => {
  for (const [entry, suffix, basics, task, first, placement] of [
    [entryZh, '.md', /通识.*不要求先交教材.*须核实/, /单项练习/, /正式第一轮/, /摸底 2–8 题/],
    [entryEn, '.en.md', /established basics.*without requiring a textbook.*Verify/, /single-task practice/i, /formal Round 1/, /placement, 2–8 probes/],
  ]) {
    assert.match(entry, basics);
    assert.match(entry, placement);
    assert.match(entry, first);
    assert.match(read('协议/01_摸底剧本' + suffix), task);
    const lesson=read('协议/02_新课模板' + suffix);
    assert.match(lesson, task);
    assert.match(lesson, first);
    assert.match(lesson, /独立变式|independent variant/);
    assert.match(read('协议/03_落档事件表' + suffix), task);
    assert.match(read('学科包/表现' + suffix), /按键|keypress/);
  }
});

test('both entries route to the same task rubrics with observable evidence and numbered criteria', () => {
  const practical = ['创作', '操作', '表现', '沟通', '探究'];
  for (const [entry, suffix] of [[entryZh, '.md'], [entryEn, '.en.md']]) {
    const indexPath = '学科包/README' + suffix;
    assert.ok(entry.includes(indexPath));
    const index = read(indexPath);
    const lesson = read('协议/02_新课模板' + suffix);
    assert.ok(lesson.includes(indexPath));
    assert.ok(read('协议/03_落档事件表' + suffix).includes('① ② ③'));
    for (const subject of ['编程', '语言', '理科', '文科', '考试', ...practical]) {
      const filename = subject + suffix;
      assert.ok(index.includes('](./' + filename + ')'), filename);
      const pack = read('学科包/' + filename);
      const ids = Array.from(pack.matchAll(/^\| ([①②③])/gm), m => m[1]);
      assert.deepEqual(ids, ['①', '②', '③'], filename);
      if (practical.includes(subject)) {
        assert.match(pack, /⚠️ (待核实|pending)/i, filename);
        assert.match(pack, /留在本轮|stay in (?:this|the current) round/i, filename);
      }
    }
  }
});

test('protocols §10 define the declarative stg-visual schema with valid JSON examples in ZH and EN', () => {
  for (const [lang, text] of [['zh', protocolZh], ['en', protocolEn]]) {
    for (const token of ['"type":"diagram"', '"type":"compare"', '"type":"retell"', '"flow"', '"slots"', '"sequence"', '"layers"', '"concept"', '<!--stg-visual']) {
      assert.ok(text.includes(token), `${lang} protocol §10 missing declarative visual token: ${token}`);
    }
    const examples = [...text.matchAll(/<!--stg-visual[ \t]*\r?\n([\s\S]*?)\r?\n-->/gm)];
    assert.ok(examples.length >= 3, `${lang} protocol §10 should include at least 3 canonical JSON examples`);
    for (const [, rawJson] of examples) {
      const parsed = JSON.parse(rawJson);
      assert.equal(parsed.version, 1, `${lang} visual example must declare version: 1`);
      assert.ok(typeof parsed.title === 'string' && parsed.title.trim().length > 0);
      assert.ok(typeof parsed.summary === 'string' && parsed.summary.trim().length > 0);
    }
  }
  assert.match(protocolZh, /心智模型（先看结构）/, 'zh protocol §8 must stay aligned with round template skeleton');
  assert.match(protocolEn, /mental model \(structure first\)/i, 'en protocol §8 must stay aligned with round template skeleton');
  assert.match(protocolZh, /§10/, 'zh protocol event index must reference §10');
  assert.match(protocolEn, /§10/, 'en protocol event index must reference §10');
});

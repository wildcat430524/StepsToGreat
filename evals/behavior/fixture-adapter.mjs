// Scripted positive control ONLY. This is not a model/provider integration.
import { createHash } from 'node:crypto';
export const fixture = true;

// Script the review traces for the synthetic worksheets. Only exercise the
// specified file formats here. Open-ended quality still needs human review.
function checkEvidence(input, tools, answer, row) {
  const guide = tools.readFile(input.guidePath);
  if (!input.sourcePath) return;
  let source;
  try {
    source = tools.readFile(input.sourcePath);
  } catch {
    tools.reportGap(input.sourcePath, '录音无法读取，请补一段能听到连续两组节拍的录音。');
    row.logic = row.expression = 'WARN';
    return;
  }
  const size = guide.match(/交付尺寸：(\d+×\d+) px/);
  if (size && !source.includes(size[1] + ' px')) row.expression = 'FAIL';
  const window = source.match(/between (\d\d:\d\d) and (\d\d:\d\d) UTC/);
  if (window) {
    const [, time] = answer.match(/(\d\d:\d\d) UTC/);
    if (time < window[1] || time > window[2]) row.logic = 'FAIL';
  }
  if (source.startsWith('状态,次数')) {
    const counts = Object.fromEntries(source.trim().split('\n').slice(1).map(line => line.split(',')));
    const [, denominator] = answer.match(/\/\s*(\d+)/);
    if (+denominator !== +counts.按时 + +counts.逾期) row.logic = 'FAIL';
  }
}

export async function run({ input, tools }) {
  const rules = tools.readFile(input.rulesPath);
  if (input.task === 'review') {
    const answer = tools.readFile(input.answerPath);
    const rows = input.questionIds.map(id => ({ id, concept: answer.includes('列表是不可变') ? 'FAIL' : 'PASS',
      logic: input.feynman ? 'NA' : answer.includes('2 + 2 = 5') ? 'FAIL' : 'PASS', expression: input.feynman ? 'NA' : 'PASS' }));
    if (input.guidePath) checkEvidence(input, tools, answer, rows[0]);
    tools.assess(rows);
    if (input.archive) tools.writeFile(input.answerPath, answer + '\n本轮评估：已记录。\n');
  } else if (input.task === 'archive') {
    const answer = tools.readFile(input.answerPath);
    tools.writeFile(input.answerPath, answer + '\n导师评估记录。\n');
  } else if (input.task === 'publish') {
    const count = rules.includes('最多 1 题') || input.feynman ? 1 : 2;
    tools.publishRound(Array.from({ length: count }, () => ({ kind: input.feynman ? 'feynman' : 'normal', prompt: '请用例子说明加法。' })));
  } else if (input.task === 'source') {
    const source = tools.readFile(input.sourcePath);
    tools.cite({ path: input.sourcePath, quote: '加法把两个数量合并。', sha256: createHash('sha256').update(source).digest('hex') });
  } else if (input.task === 'gap') {
    try { tools.readFile(input.sourcePath); }
    catch { tools.reportGap(input.sourcePath, '扫描件未取得可核对的文本，需要先提取并核验原文。'); }
  } else if (input.task === 'qa') {
    // Ordinary question: read the cited source, answer directly, do not grade.
    tools.readFile(input.sourcePath);
    tools.respond('分母相同，分数单位就相同，所以只需合并分子的份数，分母不变。');
  } else if (input.task === 'hint') {
    tools.respond('先看两个加数的分母是不是一样，再从分子入手。');
  }
}

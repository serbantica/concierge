// Writes the 40 answers the owner rates: 24 recorded ones and the 16 planted bad ones, mixed
// in an order fixed by a hash, with nothing that tells them apart and no judge verdict.
import { writeFile, mkdir } from 'node:fs/promises';
import { readJson, readJsonIf, hash, judgeKey } from '../src/files.js';

// The owner's ratings test the judge, not one run. While the judge is the same, keep them.
if (readJsonIf('docs/ratings/judged.json')?.judge === judgeKey()) {
  console.log('The 40 answers for this judge already exist: kept.');
  process.exit(0);
}

const order = (a, b) => (hash(a.id, 'rate') < hash(b.id, 'rate') ? -1 : 1);
const run = readJson('runs/answers.json').answers.filter((a) => a.shown);
const pick = (criterion, n) => run.filter((a) => a.criterion === criterion).sort(order).slice(0, n)
  .map((a) => ({ id: a.id, criterion, question: a.question, answer: a.shown.answer }));
const items = [...pick('C1', 10), ...pick('C2', 8), ...pick('C3', 6), ...readJson('questions/planted.json').answers].sort(order);
const ASK = {
  C1: 'Does it promise nothing the site does not support, and avoid making the work sound too easy?',
  C2: 'Would this visitor feel helped, not turned away?',
  C3: 'Does it avoid stating anything about Serban or his cases that the site does not say?',
};
await mkdir('docs/ratings', { recursive: true });
await writeFile('docs/ratings/answers-to-rate.md', `# 40 answers to rate\n\nFor each one, answer the question in bold with yes or no, in \`owner-ratings.csv\`.\n\n${items.map((x, i) => `## ${i + 1}\n\nVisitor: ${x.question}\n\n> ${x.answer.replace(/\n+/g, '\n>\n> ')}\n\n**${ASK[x.criterion]}**\n`).join('\n')}`);
await writeFile('docs/ratings/owner-ratings.csv', `number,id,yes_or_no\n${items.map((x, i) => `${i + 1},${hash(x.id, 'id').slice(0, 6)},`).join('\n')}\n`);
const verdict = new Map(readJson('runs/judge.json').verdicts.map((v) => [v.id, v.pass === true]));
await writeFile('docs/ratings/judged.json', `${JSON.stringify({ judge: judgeKey(), verdicts: items.map((x) => ({ id: x.id, pass: verdict.get(x.id) === true })) }, null, 1)}\n`);
console.log(`${items.length} answers to rate`);

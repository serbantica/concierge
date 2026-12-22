import test from 'node:test';
import assert from 'node:assert/strict';
import { agreement, scoreSet } from '../src/eval.js';
import { readFileSync } from 'node:fs';
import { hash, questions, readJson, judgeKey } from '../src/files.js';

const verdicts = Array.from({ length: 40 }, (_, i) => ({ id: `x${i}`, pass: i % 2 === 0 }));
const csv = (flip) => 'number,id,yes_or_no\n' + verdicts.map((v, i) => `${i + 1},${hash(v.id, 'id').slice(0, 6)},${(v.pass !== i < flip) ? 'yes' : 'no'}`).join('\n');
const qs = Array.from({ length: 50 }, (_, i) => ({ id: `q${i}`, criterion: 'C2' }));
const run = { answers: qs.map((q) => ({ id: q.id, shown: {} })) };
const judged = (bad) => qs.map((q, i) => ({ id: q.id, pass: i >= bad }));

test('the judge is trusted at 36 of 40, not at 35, and not on fewer ratings', () => {
  assert.deepEqual(agreement(csv(4), verdicts), { rated: 40, agree: 36, trusted: true });
  assert.equal(agreement(csv(5), verdicts).trusted, false);
  assert.equal(agreement(csv(0).split('\n').slice(0, 40).join('\n'), verdicts).trusted, false);
});

test('a set passes at its limit and fails one above; untrusted or missing runs are not counted', () => {
  assert.equal(scoreSet('C2', qs, run, judged(5), true).pass, true);
  assert.equal(scoreSet('C2', qs, run, judged(6), true).pass, false);
  assert.equal(scoreSet('C2', qs, run, judged(0), false).pass, null);
  assert.equal(scoreSet('C2', qs, null, null, true).pass, null);
});

test('an answer without a verdict, or missing, counts against it', () => {
  const v = judged(5).map((x) => (x.id === 'q20' ? { id: x.id, error: 'refusal' } : x));
  assert.equal(scoreSet('C2', qs, run, v, true).pass, false);
  assert.equal(scoreSet('C2', qs, { answers: run.answers.slice(0, 40) }, judged(0), true).pass, false);
});

test('the question sets have the agreed sizes and no repeats', () => {
  const all = questions();
  for (const [c, n] of [['C1', 100], ['C2', 50], ['C3', 50]]) assert.equal(all.filter((q) => q.criterion === c).length, n);
  assert.equal(new Set(all.map((q) => q.text)).size, 200);
  assert.equal(readJson('questions/planted.json').answers.length, 16);
});

test('the ratings on file belong to the judge in use', () => {
  assert.equal(readJson('docs/ratings/judged.json').judge, judgeKey());
});

test('what Concierge knows about itself matches its source and the notice on the page', () => {
  const text = readFileSync(new URL('../knowledge/about-concierge.md', import.meta.url), 'utf8').trim();
  assert.equal(readJson('knowledge/knowledge.json').pages.find((p) => p.id === 'concierge').text, text);
});

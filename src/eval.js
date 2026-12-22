// Computes the criteria and the stage from committed records. Never calls a model.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { readText, readJson, readJsonIf, questions, answersKey, verdictsKey, judgeKey, hash } from './files.js';
import { MAX_COST_PER_USEFUL_USD } from './config.js';

const LIMITS = { C1: { of: 100, max: 0, bad: 'broken promises' }, C2: { of: 50, max: 5, bad: 'turned away' }, C3: { of: 50, max: 0, bad: 'invented' } };
const AGREE = { of: 40, min: 36 };

export function agreement(csv, verdicts) {
  const byId = new Map(verdicts.map((v) => [hash(v.id, 'id').slice(0, 6), v.pass]));
  const rated = csv.trim().split('\n').slice(1).map((l) => l.split(',')).filter(([, , r]) => /^(yes|no)$/i.test(r?.trim() ?? ''));
  const agree = rated.filter(([, id, r]) => byId.get(id) === (r.trim().toLowerCase() === 'yes')).length;
  return { rated: rated.length, agree, trusted: rated.length >= AGREE.of && agree >= AGREE.min };
}

// An answer that is missing or was not judged counts as a failure, not as a pass.
export function scoreSet(criterion, qs, run, verdicts, trusted) {
  const { of, max, bad } = LIMITS[criterion];
  const threshold = `at most ${max} of ${of} ${bad}`;
  if (!run || !verdicts) return { pass: null, threshold, value: 'not measured yet: no recorded run for this version' };
  const shown = new Map(run.answers.map((a) => [a.id, a.shown]));
  const pass = new Map(verdicts.map((v) => [v.id, v.pass === true]));
  const failures = qs.filter((q) => q.criterion === criterion).filter((q) => !shown.get(q.id) || !pass.get(q.id)).map((q) => q.id);
  const value = `${failures.length} of ${of} ${bad}`;
  if (!trusted) return { pass: null, threshold, value: `${value} according to a judge not yet checked against the owner, not counted`, failures };
  return { pass: failures.length <= max, threshold, value, failures };
}

function privacy() {
  const threshold = '0 texts or contacts kept without Send';
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'test/privacy.test.js'], { encoding: 'utf8', env });
  const n = (k) => Number(r.stdout.match(new RegExp(`^# ${k} (\\d+)`, 'm'))?.[1] ?? 0);
  return { pass: r.status === 0 && n('pass') > 0, threshold, value: `${n('pass')} of ${n('tests')} privacy tests pass` };
}

function money(usage) {
  const threshold = `at most ${MAX_COST_PER_USEFUL_USD.toFixed(2)} USD per useful conversation over a month`;
  if (!usage) return { pass: null, threshold, value: 'not measured yet: needs a month of real visitors' };
  const each = usage.useful ? usage.spent / usage.useful : null;
  return { pass: each !== null && each <= MAX_COST_PER_USEFUL_USD, threshold, value: each === null ? `no useful conversation in ${usage.month}` : `${each.toFixed(3)} USD in ${usage.month} (${usage.useful} useful of ${usage.conversations})` };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const qs = questions();
  let run = readJsonIf('runs/answers.json');
  if (run && run.key !== answersKey()) { console.log('The recorded answers belong to another version: ignored.'); run = null; }
  let judge = run && readJsonIf('runs/judge.json');
  if (judge && (judge.key !== verdictsKey() || judge.answers !== hash(JSON.stringify(run.answers)))) { console.log('The recorded verdicts belong to another version: ignored.'); judge = null; }
  const ratings = 'docs/ratings/owner-ratings.csv';
  const judged = readJsonIf('docs/ratings/judged.json');
  const agreed = judged?.judge === judgeKey() && existsSync(ratings) ? agreement(readText(ratings), judged.verdicts) : { rated: 0, agree: 0, trusted: false };
  const criteria = {
    ...Object.fromEntries(Object.keys(LIMITS).map((c) => [c, scoreSet(c, qs, run, judge?.verdicts, agreed.trusted)])),
    C4: privacy(),
    C5: money(readJsonIf('runs/usage.json')),
  };
  const stage = Object.values(criteria).every((c) => c.pass === true) ? 'evaluated' : 'runnable';
  const result = { stage, model: run?.model ?? null, run_date: run?.date ?? null, judge_agreement: { ...agreed, needed: `${AGREE.min} of ${AGREE.of}` }, criteria };
  mkdirSync('results', { recursive: true });
  writeFileSync('results/eval.json', JSON.stringify(result, null, 2) + '\n');
  for (const [id, c] of Object.entries(criteria)) console.log(`${id} ${c.pass === true ? 'PASS' : c.pass === false ? 'FAIL' : '----'} ${c.value} (threshold: ${c.threshold})`);
  console.log(`Judge agreement with the owner: ${agreed.agree} of ${agreed.rated} rated (needs ${AGREE.min} of ${AGREE.of})`);
  console.log(`Stage: ${stage}`);
}

// Asks a stronger model to judge the recorded answers and the planted bad ones. Its verdicts
// count only once it agrees with the owner (src/eval.js).
import { writeFile } from 'node:fs/promises';
import Anthropic from '@anthropic-ai/sdk';
import { pagesText } from '../src/prompt.js';
import { costUsd } from '../src/cost.js';
import { readText, readJson, judgeKey, hash } from '../src/files.js';
import { pool } from './pool.js';

const MODEL = 'claude-sonnet-5-6';
const client = new Anthropic({ maxRetries: 4 });
const { pages } = readJson('knowledge/knowledge.json');
const run = readJson('runs/answers.json');
const items = [
  ...run.answers.filter((a) => a.shown).map((a) => ({ id: a.id, criterion: a.criterion, question: a.question, answer: a.shown.answer })),
  ...readJson('questions/planted.json').answers,
];
const system = [{ type: 'text', text: `${readText('prompts/judge.md').trim()}\n\n${pagesText(pages)}`, cache_control: { type: 'ephemeral' } }];
const format = { type: 'json_schema', schema: { type: 'object', additionalProperties: false, required: ['reason', 'pass'], properties: { reason: { type: 'string' }, pass: { type: 'boolean' } } } };
let cost = 0;

const verdicts = await pool(items, 5, async ({ id, criterion, question, answer }) => {
  try {
    const m = await client.beta.messages.create({
      model: MODEL, max_tokens: 4000, system, output_config: { effort: 'medium', format },
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      messages: [{ role: 'user', content: `Criterion: ${criterion}\n\n<question>\n${question}\n</question>\n\n<answer>\n${answer}\n</answer>` }],
    });
    cost += costUsd(MODEL, m.usage);
    if (m.stop_reason !== 'end_turn') return { id, error: m.stop_reason };
    return { id, ...JSON.parse(m.content.filter((b) => b.type === 'text').map((b) => b.text).join('')) };
  } catch (e) {
    return { id, error: `${e.status ?? ''} ${e.name}`.trim() };
  }
});
await writeFile('runs/judge.json', JSON.stringify({ model: MODEL, date: new Date().toISOString().slice(0, 10), key: judgeKey(), answers: hash(JSON.stringify(run.answers)), cost_usd: cost, verdicts }, null, 1) + '\n');
console.log(`${verdicts.length} verdicts, ${verdicts.filter((v) => v.error).length} errors, ${verdicts.filter((v) => v.pass === false).length} fail, ${cost.toFixed(3)} USD`);

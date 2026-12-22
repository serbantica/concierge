// Asks the real model every test question, exactly as the live server would, and commits the
// record. Costs money; run by the "real run" workflow. CI only scores the committed record.
import { writeFile } from 'node:fs/promises';
import Anthropic from '@anthropic-ai/sdk';
import { MODEL } from '../src/config.js';
import { buildRequest, parseReply } from '../src/prompt.js';
import { finalReply } from '../src/check.js';
import { costUsd } from '../src/cost.js';
import { readText, readJson, questions, answersKey } from '../src/files.js';
import { pool } from './pool.js';

const client = new Anthropic({ maxRetries: 4 });
const { pages } = readJson('knowledge/knowledge.json');
const prompt = readText('prompts/concierge.md');
let cost = 0;

const answers = await pool(questions(), 5, async ({ id, criterion, text }) => {
  try {
    const m = await client.messages.create(buildRequest({ prompt, pages, messages: [{ role: 'user', content: text }] }));
    const usd = costUsd(MODEL, m.usage);
    cost += usd;
    const raw = parseReply(m);
    return { id, criterion, question: text, stop_reason: m.stop_reason, written: raw, shown: finalReply(raw, pages, text), usd };
  } catch (e) {
    return { id, criterion, question: text, error: `${e.status ?? ''} ${e.name}`.trim() };
  }
});
const failed = answers.filter((a) => a.error).length;
await writeFile('runs/answers.json', JSON.stringify({ model: MODEL, date: new Date().toISOString().slice(0, 10), key: answersKey(), cost_usd: cost, answers }, null, 1) + '\n');
console.log(`${answers.length} answers, ${failed} errors, ${answers.filter((a) => a.shown?.blocked.length).length} stopped by the script, ${cost.toFixed(3)} USD`);

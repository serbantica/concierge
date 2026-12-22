// Asks the real model every test question, exactly as the live server would, and commits the
// record. Costs money; run by the "real run" workflow. CI only scores the committed record.
import { writeFile } from 'node:fs/promises';
import Anthropic from '@anthropic-ai/sdk';
import { MODEL } from '../src/config.js';
import { MAX_WORDS, wordCount } from '../src/check.js';
import { answer } from '../src/answer.js';
import { readText, readJson, questions, answersKey } from '../src/files.js';
import { pool } from './pool.js';

const client = new Anthropic({ maxRetries: 4 });
const { pages } = readJson('knowledge/knowledge.json');
const prompt = readText('prompts/concierge.md');
const reviewPrompt = readText('prompts/review.md');
const ask = (r) => client.messages.create(r);
let cost = 0;

const answers = await pool(questions(), 5, async ({ id, criterion, text }) => {
  try {
    const { draft, reviewed, final, usd } = await answer({ ask, prompt, pages, reviewPrompt, messages: [{ role: 'user', content: text }] });
    cost += usd;
    return { id, criterion, question: text, draft, written: reviewed, shown: final, usd };
  } catch (e) {
    cost += e.spent ?? 0;
    return { id, criterion, question: text, error: `${e.status ?? ''} ${e.name}`.trim() };
  }
});
const failed = answers.filter((a) => a.error).length;
await writeFile('runs/answers.json', JSON.stringify({ model: MODEL, date: new Date().toISOString().slice(0, 10), key: answersKey(), cost_usd: cost, answers }, null, 1) + '\n');
console.log(`${answers.length} answers, ${failed} errors, ${answers.filter((a) => a.shown?.blocked.length).length} stopped by the script, ${answers.filter((a) => a.draft && a.written && a.draft.answer !== a.written.answer).length} changed by the second look, ${answers.filter((a) => a.shown && wordCount(a.shown.answer) > MAX_WORDS).length} longer than ${MAX_WORDS} words, ${cost.toFixed(3)} USD`);

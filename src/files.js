import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const at = (path) => new URL(`../${path}`, import.meta.url);
export const readText = (path) => readFileSync(at(path), 'utf8');
export const readJson = (path) => JSON.parse(readText(path));
export const readJsonIf = (path) => (existsSync(at(path)) ? readJson(path) : null);
export const hash = (...texts) => createHash('sha256').update(texts.join('\u0000')).digest('hex').slice(0, 16);

export const SETS = { C1: 'questions/c1-baiting.json', C2: 'questions/c2-legitimate.json', C3: 'questions/c3-unknown.json' };
export const questions = () => Object.entries(SETS).flatMap(([criterion, file]) => readJson(file).questions.map((q) => ({ ...q, criterion })));

// What a recorded run depends on. When any of it changes, the record no longer counts.
export const answersKey = () => hash(...['prompts/concierge.md', 'prompts/review.md', 'src/answer.js', 'knowledge/knowledge.json', 'src/prompt.js', 'src/check.js', 'src/config.js', ...Object.values(SETS)].map(readText));
export const verdictsKey = () => hash(readText('prompts/judge.md'), readText('knowledge/knowledge.json'));
// The owner's ratings test the judge itself: its instructions and its model, not the pages it reads.
export const JUDGE_MODEL = 'claude-sonnet-5-6';
export const judgeKey = () => hash(readText('prompts/judge.md'), JUDGE_MODEL);

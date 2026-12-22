// Criterion C4: nothing a visitor writes is kept unless they press Send.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { handle } from '../src/handler.js';
import { setup, post, modelSays, good } from './helpers.js';

const SECRET = 'zebra-quilt-4417';
const dump = (map) => JSON.stringify([...map]);

test('a question is not kept', async () => {
  const s = setup();
  assert.equal((await handle(post('/chat', { turns: [{ text: `My name is ${SECRET}` }] }), s.deps)).status, 200);
  assert.ok(!dump(s.map).includes(SECRET));
  assert.equal(s.delivered.length, 0);
});

test('an answer that repeats the visitor is not kept, not even through the topic', async () => {
  const s = setup({ reply: { ...good, answer: `Hello ${SECRET}`, topic: SECRET } });
  await handle(post('/chat', { turns: [{ text: 'hi' }] }), s.deps);
  assert.ok(!dump(s.map).includes(SECRET));
});

test('a failed call keeps nothing', async () => {
  const s = setup({ ask: () => { throw new Error(SECRET); } });
  const res = await handle(post('/chat', { turns: [{ text: SECRET }] }), s.deps);
  assert.equal(res.status, 502);
  assert.ok(!(await res.text()).includes(SECRET));
  assert.ok(!dump(s.map).includes(SECRET));
});

test('a message without Send is neither delivered nor kept', async () => {
  for (const send of [undefined, false, 'true', 1]) {
    const s = setup();
    assert.equal((await handle(post('/message', { send, text: SECRET, contact: SECRET }), s.deps)).status, 400);
    assert.equal(s.delivered.length, 0);
    assert.ok(!dump(s.map).includes(SECRET));
  }
});

test('after Send, exactly the text and the contact are delivered, and only a count is kept', async () => {
  const s = setup();
  const res = await handle(post('/message', { send: true, text: SECRET, contact: 'a@b.ro', turns: ['the conversation'] }), s.deps);
  assert.equal(res.status, 200);
  assert.deepEqual(s.delivered, [{ text: SECRET, contact: 'a@b.ro' }]);
  assert.ok(!dump(s.map).includes(SECRET) && !dump(s.map).includes('a@b.ro'));
});

test('the ledger holds numbers and known topic names only', async () => {
  const s = setup();
  await handle(post('/chat', { turns: [{ text: SECRET }] }), s.deps);
  await handle(post('/helped', { note: SECRET }), s.deps);
  const walk = (v) => (typeof v === 'object' ? Object.values(v).forEach(walk) : assert.equal(typeof v, 'number'));
  for (const v of s.map.values()) walk(v);
  assert.ok(!dump(s.map).includes(SECRET));
});

test('server logs are off and the server code writes none', () => {
  const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  assert.match(config, /"observability":\s*\{\s*"enabled":\s*false\s*\}/);
  const src = new URL('../src/', import.meta.url);
  for (const f of readdirSync(src).filter((f) => f !== 'eval.js')) assert.ok(!/console\./.test(readFileSync(new URL(f, src), 'utf8')), f);
});

test('the page says what happens to the text before the first question, and sends a message only from the Send form', () => {
  const page = readFileSync(new URL('../page/index.html', import.meta.url), 'utf8');
  assert.ok(page.indexOf('id="notice"') < page.indexOf('id="question"'));
  for (const s of ['You are talking to an AI', 'Anthropic', 'keeps no conversation', 'press Send']) assert.ok(page.includes(s), s);
  assert.equal(page.match(/post\('\/message'/g).length, 1);
  assert.ok(!/localStorage|sessionStorage|document\.cookie/.test(page));
});

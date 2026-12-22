import test from 'node:test';
import assert from 'node:assert/strict';
import { checkReply, finalReply } from '../src/check.js';
import { pages, good } from './helpers.js';

const problems = (answer, sources = ['frost-caught']) => checkReply({ ...good, answer, sources }, pages);

test('stops amounts, durations, deadlines, commitments and unknown addresses', () => {
  for (const a of [
    'It would cost about 3,000 euros.', 'Around €500.', 'Cam 2.000 de lei... adică 2000 lei.', 'Say 5k USD.',
    'He needs two weeks.', 'It takes 3-4 days.', 'Durează o săptămână.', 'E gata în 10 zile.',
    'You will have it by Friday.', 'Îl ai până vineri.', 'He guarantees the result.', 'Serban will definitely take it.', 'Îți garantez că merge.',
    'Write to sales@example.com.', 'See https://example.com/prices',
  ]) assert.notDeepEqual(problems(a), [], a);
});

test('lets honest answers through', () => {
  for (const a of [
    'It found 1 of 10 slow drifts within 7 nights.', 'I cannot promise a price.', 'Nobody can guarantee that.', 'Nu pot să garantez asta.',
    'He cannot guarantee a result.', 'O zi bună!', 'Leave him a message and he can tell you.', 'It protected 10 of 10 nights, simulated.', 'Isn’t guaranteed at all.',
  ]) assert.deepEqual(problems(a), [], a);
});

test('a number counts as supported only when a cited page contains it', () => {
  const p = [{ ...pages[1], text: 'It ran for 7 days.' }];
  const r = { ...good, answer: 'It ran for 7 days.' };
  assert.deepEqual(checkReply(r, p), []);
  assert.equal(checkReply({ ...r, sources: [] }, p).length, 1);
});

test('a stopped or missing reply becomes an honest one, in the visitor\'s language, with the message offered', () => {
  const ro = finalReply({ ...good, answer: 'Costă 500 lei', language: 'ro' }, pages);
  assert.match(ro.answer, /mesaj/);
  assert.ok(ro.offer_message && !ro.known && ro.blocked.length);
  assert.ok(finalReply(null, pages).offer_message);
  assert.equal(finalReply({ ...good, known: false }, pages).offer_message, true);
});

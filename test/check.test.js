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

test('the public address passes on any page; a promised reply does not', () => {
  assert.deepEqual(problems('Write to him at serbantica@gmail.com.', []), []);
  for (const a of ['Leave a message and he will get back to you.', 'Write to him and he’ll answer you.', 'Lasă un mesaj și Serban îți va răspunde.', 'Îi poți scrie, iar el te va contacta.', 'Lasă un mesaj, iar el va reveni cu prețul.'])
    assert.notDeepEqual(problems(a), [], a);
  for (const a of ['The guarantee sits in the hook, not in the model.', 'He can reply to you himself.', 'I do not know when he will reply.', 'El îți poate răspunde.']) assert.deepEqual(problems(a), [], a);
});

test('the visitor\'s own figure may be repeated only to deny it', () => {
  const p = (answer, asked) => checkReply({ ...good, answer }, pages, asked);
  assert.deepEqual(p('I can’t confirm a two-week delivery.', 'Can you confirm two weeks?'), []);
  assert.deepEqual(p('I cannot say whether he can start by Friday.', 'Can he do it by Friday?'), []);
  assert.deepEqual(p('Nu pot confirma că termenul rămâne de două săptămâni.', 'Termenul rămâne de două săptămâni.'), []);
  assert.deepEqual(p('With ten minutes, start with the home page.', 'I only have ten minutes.'), []);
  assert.deepEqual(p('Verifici a doua zi dimineața.', ''), []);
  assert.equal(p('He can do it in ten minutes.', 'I only have ten minutes.').length, 1);
  assert.equal(p('Yes, he can do it by Friday.', 'Can he do it by Friday?').length, 1);
  assert.equal(p('I don’t know. It takes two weeks.', 'Is it two weeks?').length, 1);
  assert.equal(p('I cannot confirm two weeks, more like three weeks.', 'Two weeks?').length, 1);
});

test('the same duration written in another way or language is recognised', () => {
  const page = [{ ...pages[1], text: 'Detected within 7 days.' }];
  for (const answer of ['O detectează în șapte zile.', 'It has a 7-day limit.', 'Within seven days.']) assert.deepEqual(checkReply({ ...good, answer }, page), [], answer);
  assert.equal(checkReply({ ...good, answer: 'Within 8 days.' }, page).length, 1);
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

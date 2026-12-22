// The server's logic, without anything specific to Cloudflare or to the model's SDK, so the
// tests run it whole. deps: { ask, ledger, deliver, allow, sign, prompt, pages, origin }
import { MODEL, MAX_TOKENS, MAX_QUESTIONS, MAX_QUESTION_CHARS, MAX_MESSAGE_CHARS, MAX_CONTACT_CHARS } from './config.js';
import { buildRequest, parseReply } from './prompt.js';
import { finalReply } from './check.js';
import { costUsd, worstCaseUsd } from './cost.js';

const isText = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const MAX_ANSWER_CHARS = 8000;

// The conversation lives in the visitor's browser and is sent back with each question. Answers
// carry a signature, so nobody can put words in Concierge's mouth and build on them.
async function readConversation(turns, sign) {
  if (!Array.isArray(turns) || turns.length === 0 || turns.length % 2 === 0) return null;
  if (turns.length > 2 * MAX_QUESTIONS - 1) return null;
  const messages = [];
  let before = '';
  for (const [i, t] of turns.entries()) {
    if (i % 2 === 0) {
      if (!isText(t?.text, MAX_QUESTION_CHARS)) return null;
      messages.push({ role: 'user', content: t.text });
      before += `\nQ:${t.text}`;
    } else {
      if (!isText(t?.text, MAX_ANSWER_CHARS) || t.sig !== (await sign(`${before}\nA:${t.text}`))) return null;
      messages.push({ role: 'assistant', content: t.text });
      before += `\nA:${t.text}`;
    }
  }
  return { messages, before };
}

export async function handle(request, deps) {
  const headers = {
    'access-control-allow-origin': deps.origin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'cache-control': 'no-store',
    vary: 'origin',
  };
  const reply = (status, body) => Response.json(body, { status, headers });
  const { pathname } = new URL(request.url);

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method === 'GET' && pathname === '/stats') return reply(200, await deps.ledger.stats());
  if (request.method !== 'POST' || !['/chat', '/helped', '/message'].includes(pathname)) return reply(404, { error: 'not found' });
  if (request.headers.get('origin') !== deps.origin) return reply(403, { error: 'origin' });
  if (!(await deps.allow(request))) return reply(429, { error: 'slow down' });

  let body;
  try { body = await request.json(); } catch { return reply(400, { error: 'json' }); }
  if (pathname === '/chat') return chat(body, deps, reply);
  if (pathname === '/message') return message(body, deps, reply);
  await deps.ledger.useful();
  return reply(200, { ok: true });
}

async function chat(body, deps, reply) {
  const conversation = await readConversation(body?.turns, deps.sign);
  if (!conversation) return reply(400, { error: 'conversation' });
  const req = buildRequest({ prompt: deps.prompt, pages: deps.pages, messages: conversation.messages });
  const held = worstCaseUsd(MODEL, JSON.stringify(req.system).length + JSON.stringify(req.messages).length, MAX_TOKENS);
  const slot = await deps.ledger.reserve(held);
  if (!slot.ok) return reply(200, { closed: true });

  let answer;
  try {
    answer = await deps.ask(req);
  } catch (e) {
    // The service refused the call: nothing was spent. No answer at all: assume it was.
    await deps.ledger.settle({ key: slot.key, held, spent: e?.status ? 0 : held });
    return reply(502, { error: 'model' });
  }
  const final = finalReply(parseReply(answer), deps.pages, conversation.messages.filter((m) => m.role === 'user').map((m) => m.content).join('\n'));
  await deps.ledger.settle({
    key: slot.key, held, spent: costUsd(MODEL, answer.usage),
    first: conversation.messages.length === 1, topic: final.topic, blocked: final.blocked.length > 0,
  });
  return reply(200, {
    answer: final.answer,
    sources: deps.pages.filter((p) => final.sources.includes(p.id)).map(({ title, url }) => ({ title, url })),
    offer_message: final.offer_message,
    sig: await deps.sign(`${conversation.before}\nA:${final.answer}`),
  });
}

async function message(body, deps, reply) {
  // The page sends this only from the Send button, under the exact text shown.
  if (body?.send !== true) return reply(400, { error: 'not sent by the visitor' });
  if (!isText(body.text, MAX_MESSAGE_CHARS) || !isText(body.contact, MAX_CONTACT_CHARS)) return reply(400, { error: 'message' });
  if (!(await deps.ledger.takeMessageSlot()).ok) return reply(429, { error: 'full' });
  try {
    await deps.deliver({ text: body.text.trim(), contact: body.contact.trim() });
  } catch {
    return reply(502, { error: 'delivery' });
  }
  if (body.already_useful !== true) await deps.ledger.useful();
  return reply(200, { ok: true });
}

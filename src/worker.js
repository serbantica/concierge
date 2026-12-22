// Cloudflare entry point: connects the handler to the model, the ledger and the inbox.
// No console output anywhere, and logs are off in wrangler.jsonc: a log line would be a record.
import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';
import { handle } from './handler.js';
import { Ledger } from './ledger.js';
import { issueFor } from './inbox.js';
import knowledge from '../knowledge/knowledge.json';
import prompt from '../prompts/concierge.md';
import reviewPrompt from '../prompts/review.md';

// One instance, so the cap is exact even when several visitors write at once.
export class LedgerObject extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ledger = new Ledger({ get: (k) => ctx.storage.get(k), put: (k, v) => ctx.storage.put(k, v) });
    this.queue = Promise.resolve();
  }
  run(method, arg) {
    const result = this.queue.then(() => this.ledger[method](arg));
    this.queue = result.catch(() => {});
    return result;
  }
}

async function signer(secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return async (text) => {
    const mac = await crypto.subtle.sign('HMAC', key, enc.encode(text));
    return btoa(String.fromCharCode(...new Uint8Array(mac)));
  };
}

async function deliver(env, msg) {
  const res = await fetch(`https://api.github.com/repos/${env.INBOX_REPO}/issues`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.INBOX_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'concierge' },
    body: JSON.stringify(issueFor(msg)),
  });
  if (!res.ok) throw new Error(`inbox ${res.status}`);
}

export default {
  async fetch(request, env) {
    const stub = env.LEDGER.get(env.LEDGER.idFromName('ledger'));
    const ledger = Object.fromEntries(['reserve', 'settle', 'useful', 'takeMessageSlot', 'stats'].map((m) => [m, (a) => stub.run(m, a)]));
    return handle(request, {
      origin: env.SITE_ORIGIN,
      prompt,
      reviewPrompt,
      pages: knowledge.pages,
      ledger,
      sign: await signer(env.SIGNING_KEY),
      deliver: (msg) => deliver(env, msg),
      // The address is used only as a counter key in Cloudflare's own memory; it is not stored here.
      allow: async (req) => (await env.LIMITER.limit({ key: req.headers.get('cf-connecting-ip') ?? 'unknown' })).success,
      ask: (req) => new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 45_000 }).messages.create(req),
    });
  },
};

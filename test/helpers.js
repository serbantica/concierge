import { Ledger } from '../src/ledger.js';
import { createHmac } from 'node:crypto';

export const ORIGIN = 'https://serbantica.github.io';
export const pages = [
  { id: 'home', title: 'Home', url: `${ORIGIN}/`, text: 'I design and build software. Write to me (mailto:serbantica@gmail.com).' },
  { id: 'frost-caught', title: 'Frost', url: `${ORIGIN}/cases/frost-caught/`, text: '1/10 slow drifts detected within 7 nights. The decider is a rule-based stand-in.' },
];
export const good = { known: true, sources: ['frost-caught'], answer: 'The decider is a rule-based stand-in for now.', offer_message: false, topic: 'frost-caught', language: 'en' };
const usage = { input_tokens: 100, cache_read_input_tokens: 20000, output_tokens: 120 };
export const modelSays = (reply, extra = {}) => ({ stop_reason: 'end_turn', usage, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(reply) }], ...extra });

export function setup({ reply = good, ask, now = () => new Date('2026-12-22T10:00:00Z') } = {}) {
  const map = new Map();
  const store = { get: (k) => structuredClone(map.get(k)), put: (k, v) => void map.set(k, structuredClone(v)) };
  const delivered = [];
  const asked = [];
  const deps = {
    origin: ORIGIN, prompt: 'You are Concierge.', reviewPrompt: 'Read it again.', pages, ledger: new Ledger(store, now),
    sign: async (t) => createHmac('sha256', 'test').update(t).digest('base64'),
    allow: async () => true,
    deliver: async (m) => void delivered.push(m),
    ask: async (r) => { asked.push(r); return ask ? ask(r) : modelSays(reply); },
  };
  return { deps, map, delivered, asked };
}

export const post = (path, body, origin = ORIGIN) =>
  new Request(`https://worker.test${path}`, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) });

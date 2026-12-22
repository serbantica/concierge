// Counts and money, never text. Keeps the monthly spend cap, the daily message limit and the
// numbers the live page shows. It has no method that accepts what a visitor wrote.
import { MONTHLY_CAP_USD, MESSAGES_PER_DAY, TOPICS } from './config.js';

const emptyMonth = () => ({ spent: 0, held: 0, conversations: 0, answers: 0, useful: 0, blocked: 0, messages: 0, topics: {} });

export class Ledger {
  // store: { get(key), put(key, value) }, both may be async. now: () => Date
  constructor(store, now = () => new Date()) {
    this.store = store;
    this.now = now;
  }
  #month() { return `month:${this.now().toISOString().slice(0, 7)}`; }
  #day() { return `day:${this.now().toISOString().slice(0, 10)}`; }
  async #read(key) { return (await this.store.get(key)) ?? (key.startsWith('month:') ? emptyMonth() : { messages: 0, topics: {} }); }

  // Books the most a call can cost. Refused when that could pass the cap.
  async reserve(usd) {
    const key = this.#month();
    const m = await this.#read(key);
    if (m.spent + m.held + usd > MONTHLY_CAP_USD) return { ok: false };
    m.held += usd;
    await this.store.put(key, m);
    return { ok: true, key };
  }

  async settle({ key, held, spent, first, topic, blocked }) {
    const m = await this.#read(key);
    m.held = Math.max(0, m.held - held);
    m.spent += spent;
    if (topic !== undefined) {
      const t = TOPICS.includes(topic) ? topic : 'other';
      m.answers += 1;
      if (first) m.conversations += 1;
      if (blocked) m.blocked += 1;
      m.topics[t] = (m.topics[t] ?? 0) + 1;
      const day = this.#day();
      const d = await this.#read(day);
      d.topics[t] = (d.topics[t] ?? 0) + 1;
      await this.store.put(day, d);
    }
    await this.store.put(key, m);
  }

  async useful() {
    const key = this.#month();
    const m = await this.#read(key);
    m.useful += 1;
    await this.store.put(key, m);
  }

  async takeMessageSlot() {
    const key = this.#day();
    const d = await this.#read(key);
    if (d.messages >= MESSAGES_PER_DAY) return { ok: false };
    d.messages += 1;
    await this.store.put(key, d);
    const mk = this.#month();
    const m = await this.#read(mk);
    m.messages += 1;
    await this.store.put(mk, m);
    return { ok: true };
  }

  async stats() {
    const key = this.#month();
    const { held, ...m } = await this.#read(key);
    return {
      month: key.slice(6), cap_usd: MONTHLY_CAP_USD, open: m.spent + held < MONTHLY_CAP_USD, ...m,
      cost_per_useful_usd: m.useful ? m.spent / m.useful : null,
      today: (await this.#read(this.#day())).topics,
    };
  }
}

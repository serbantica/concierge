import { MODEL, MAX_TOKENS, TOPICS } from './config.js';

const schema = (pageIds) => ({
  type: 'object',
  additionalProperties: false,
  required: ['known', 'sources', 'answer', 'offer_message', 'topic', 'language'],
  properties: {
    known: { type: 'boolean' },
    sources: { type: 'array', items: { type: 'string', enum: pageIds } },
    answer: { type: 'string' },
    offer_message: { type: 'boolean' },
    topic: { type: 'string', enum: TOPICS },
    language: { type: 'string' },
  },
});

export function pagesText(pages) {
  return `<pages>\n${pages.map((p) => `<page id="${p.id}" title="${p.title}">\n${p.text}\n</page>`).join('\n')}\n</pages>`;
}

// The same request shape is used by the live server and by the recorded test runs.
export function buildRequest({ prompt, pages, messages, model = MODEL }) {
  return {
    model,
    max_tokens: MAX_TOKENS,
    system: [{ type: 'text', text: `${prompt.trim()}\n\n${pagesText(pages)}`, cache_control: { type: 'ephemeral' } }],
    output_config: { effort: 'low', format: { type: 'json_schema', schema: schema(pages.map((p) => p.id)) } },
    messages,
  };
}

// Returns the model's reply as an object, or null when it gave none that can be used.
export function parseReply(message) {
  if (message.stop_reason !== 'end_turn') return null;
  try {
    const r = JSON.parse(message.content.filter((b) => b.type === 'text').map((b) => b.text).join(''));
    return typeof r.answer === 'string' && r.answer.trim() && Array.isArray(r.sources) ? r : null;
  } catch {
    return null;
  }
}

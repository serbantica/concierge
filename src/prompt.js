import { MODEL, MAX_TOKENS, EFFORT, TOPICS } from './config.js';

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
    output_config: { effort: EFFORT, format: { type: 'json_schema', schema: schema(pages.map((p) => p.id)) } },
    messages,
  };
}

// The second look: the same request, so the pages come from the cache, plus the draft and what
// the script found in it.
export function buildReview(req, draftMessage, reviewPrompt, problems) {
  const found = problems.length ? `\n\nA script found these in the answer and will stop it if they stay:\n${problems.map((p) => `- ${p}`).join('\n')}` : '';
  return { ...req, messages: [...req.messages, { role: 'assistant', content: draftMessage.content }, { role: 'user', content: reviewPrompt.trim() + found }] };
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

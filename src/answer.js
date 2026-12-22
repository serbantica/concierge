// One answer, start to finish: draft, second look, script. The live server and the recorded
// runs both use this function, so what is tested is what visitors get.
import { MODEL, MAX_TOKENS } from './config.js';
import { buildRequest, buildReview, parseReply } from './prompt.js';
import { checkReply, finalReply, styleNotes } from './check.js';
import { costUsd, worstCaseUsd } from './cost.js';

// The most one answer can cost: two calls, the second also holding the first one's output.
export function answerWorstCase(req) {
  const chars = JSON.stringify(req.system).length + JSON.stringify(req.messages).length;
  return worstCaseUsd(MODEL, chars, MAX_TOKENS) + worstCaseUsd(MODEL, chars + 8 * MAX_TOKENS, MAX_TOKENS);
}

// Throws what the model service throws, with the cost so far in `spent`.
export async function answer({ ask, prompt, pages, reviewPrompt, messages }) {
  const asked = messages.filter((m) => m.role === 'user').map((m) => m.content).join('\n');
  const req = buildRequest({ prompt, pages, messages });
  let spent = 0;
  const call = async (r) => {
    try {
      const m = await ask(r);
      spent += costUsd(MODEL, m.usage);
      return m;
    } catch (e) {
      throw Object.assign(e, { spent });
    }
  };
  const first = await call(req);
  const draft = parseReply(first);
  if (!draft) return { draft, reviewed: null, final: finalReply(null, pages), usd: spent };
  const reviewed = parseReply(await call(buildReview(req, first, reviewPrompt, [...checkReply(draft, pages, asked), ...styleNotes(draft)])));
  return { draft, reviewed, final: finalReply(reviewed, pages, asked), usd: spent };
}

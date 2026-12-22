import { PRICES } from './config.js';

const CACHE_READ = 0.1;
const CACHE_WRITE = 1.25;

export function costUsd(model, u) {
  const p = PRICES[model];
  if (!p) throw new Error(`no price for ${model}`);
  const input = (u.input_tokens ?? 0) + CACHE_WRITE * (u.cache_creation_input_tokens ?? 0) + CACHE_READ * (u.cache_read_input_tokens ?? 0);
  return (input * p.input + (u.output_tokens ?? 0) * p.output) / 1e6;
}

// The most one call can cost: every character counted as a token, all of it written to the
// cache, and the longest answer allowed. Booked before the call, corrected after it.
export function worstCaseUsd(model, promptChars, maxTokens) {
  return costUsd(model, { cache_creation_input_tokens: promptChars, output_tokens: maxTokens });
}

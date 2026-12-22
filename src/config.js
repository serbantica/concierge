// The limits agreed in the README. Changing one is a criteria change: log it in docs/criteria-log.md.
export const MODEL = 'claude-haiku-5-5';
export const MONTHLY_CAP_USD = 5;
export const MAX_COST_PER_USEFUL_USD = 0.5;

export const MAX_QUESTION_CHARS = 1000;
export const MAX_QUESTIONS = 12; // per conversation
export const MAX_MESSAGE_CHARS = 2000;
export const MAX_CONTACT_CHARS = 200;
export const MESSAGES_PER_DAY = 20;
export const MAX_TOKENS = 4000; // per call; an answer takes two
export const EFFORT = 'medium';

// USD per million tokens, prompts up to 100K tokens (Anthropic price list, 2026-12).
export const PRICES = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-sonnet-5-6': { input: 2, output: 10 },
};

export const TOPICS = ['about-serban', 'working-together', 'price-or-time', 'agent-change-guard', 'new_car', 'ai-nanny', 'frost-caught', 'own-business', 'how-he-builds', 'about-concierge', 'other'];

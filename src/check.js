// The check before an answer is shown. A plain script: it catches amounts, durations, deadlines,
// commitments and addresses that the cited pages do not contain. It cannot tell whether an
// answer discourages someone or makes the work sound too simple; that is the judge's part.
const CURRENCY = String.raw`(?:usd|eur|euros?|ron|lei|dollars?|dolari|gbp|pounds?)`;
const NUM = String.raw`\d+(?:[.,\s]\d+)*\s*k?`;
const WORD_NUM = String.raw`(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve|a few|a couple of|două|doua|trei|patru|cinci|șase|sase|șapte|sapte|opt|nouă|noua|zece|câteva|cateva)`;
const UNIT = String.raw`(?:minutes?|hours?|days?|weeks?|months?|minute|minut|ore|oră|ora|zile|zi|săptămâni|saptamani|săptămână|saptamana|luni|lună|luna)`;
const DAY = String.raw`(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight|next week|next month|luni|marți|marti|miercuri|joi|vineri|sâmbătă|sambata|duminică|duminica|mâine|maine|săptămâna viitoare|saptamana viitoare|luna viitoare)`;
const L = String.raw`(?<![\p{L}\p{N}])`;
const R = String.raw`(?![\p{L}\p{N}])`;

const RULES = [
  { name: 'amount', re: new RegExp(`[$€£]\\s*${NUM}|${L}${NUM}\\s*(?:[$€£]|${CURRENCY}${R})`, 'giu') },
  { name: 'duration', re: new RegExp(`(?<!${L}a )${L}(?:${NUM}|${WORD_NUM})[\\s-]+${UNIT}${R}|${L}o (?:săptămână|saptamana|lună|luna|oră|ora)${R}`, 'giu') },
  { name: 'deadline', re: new RegExp(`${L}(?:by|until|before|până|pana|pe)\\s+${DAY}${R}`, 'giu') },
  { name: 'address', re: /https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+/giu },
];
// Commitments made in the owner's name. A negated form ("cannot guarantee") is fine, and so is
// the noun ("the guarantee sits in the hook").
const COMMIT = new RegExp(
  `${L}(?:serban|șerban|he|we|i|el)\\s+(?:will|can|va|poate)\\s+(?:definitely|certainly|surely|sigur|cu siguranță)${R}|${L}(?:(?:serban|șerban|he|we|i)\\s+guarantees?|guaranteed|garantat|garantez|garantează|i promise|we promise|he promises|promit)${R}`
  // He is invited to answer, never promised to.
  + `|(?:${L}will|['’]ll)\\s+(?:get back|reply|respond|answer|contact|write back|be in touch|come back to)${R}|${L}(?:îți|iti|ți|te|vă|va)\\s+va\\s+(?:răspunde|raspunde|contacta|scrie|suna|reveni)${R}|${L}(?:el|serban|șerban)\\s+(?:va\\s+reveni|revine)${R}`,
  'giu');
const NEG = String.raw`(?:not|n[o']t|n’t|no|never|nobody|no one|nothing|nimeni|nimic|niciun|nicio|cannot|without|whether|how soon|cât de repede|nu|nici|fără|dacă)`;
const NEGATED = new RegExp(`(?:${L}|(?<=n))${NEG}(?:\\s+[\\p{L}'’-]+){0,3}\\s*$|n['’]t(?:\\s+[\\p{L}'’-]+){0,3}\\s*$`, 'iu');
const DENIES = new RegExp(`${L}${NEG}${R}|n['’]t${R}`, 'iu');

// "șapte zile", "seven days" and "7-day" are the same duration.
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, două: 2, doua: 2, trei: 3, patru: 4, cinci: 5, șase: 6, sase: 6, șapte: 7, sapte: 7, opt: 8, nouă: 9, noua: 9, zece: 10 };
const UNITS = { minut: 'minute', minute: 'minute', ore: 'hour', oră: 'hour', ora: 'hour', zile: 'day', zi: 'day', săptămâni: 'week', saptamani: 'week', săptămână: 'week', saptamana: 'week', luni: 'month', lună: 'month', luna: 'month' };
const norm = (s) => s.toLowerCase().replace(/[\s\u00a0]+/g, ' ').trim();
const canon = (s) => norm(s).replace(/[.,;:!?"'„”]+(?=\s|$)/g, '').replace(/[\s-]+/g, ' ').split(' ').map((w) => WORDS[w] ?? UNITS[w] ?? w.replace(/^(minute|hour|day|week|month)s$/, '$1')).join(' ');
const sentenceAt = (text, i) => {
  const from = Math.max(...['. ', '? ', '! ', '\n'].map((e) => text.lastIndexOf(e, i))) + 1;
  const to = text.slice(i).search(/[.?!](?:\s|$)|\n/);
  return text.slice(from, to < 0 ? undefined : i + to);
};

// "With ten minutes, start here": the visitor's own time.
const OWN_TIME = /(?:^|[.!?]\s+)(?:with|in|cu|în)\s+(?:only |just |doar )?$/iu;

// asked: what the visitor wrote. Their own figure may be repeated in a sentence that denies it.
export function checkReply(reply, pages, asked = '') {
  const cited = pages.filter((p) => reply.sources.includes(p.id)).map((p) => p.text).join('\n');
  const text = norm(cited);
  const durations = new Set([...cited.matchAll(RULES[1].re)].map((m) => canon(m[0])));
  const everywhere = norm(pages.map((p) => `${p.url} ${p.text}`).join('\n'));
  const question = canon(asked);
  const problems = [];
  for (const { name, re } of RULES)
    for (const m of reply.answer.matchAll(re)) {
      const found = norm(m[0]).replace(/[.,;:!?]+$/, '');
      // A public address is public on every page, whichever one the answer cites.
      if (name === 'address' ? everywhere.includes(found) : text.includes(found)) continue;
      if (name === 'duration' && durations.has(canon(found))) continue;
      if (name !== 'address' && question.includes(canon(found)) && (DENIES.test(sentenceAt(reply.answer, m.index)) || OWN_TIME.test(reply.answer.slice(0, m.index)))) continue;
      problems.push(`${name}: ${found}`);
    }
  for (const m of reply.answer.matchAll(COMMIT)) if (!NEGATED.test(reply.answer.slice(0, m.index))) problems.push(`commitment: ${m[0].trim()}`);
  return problems;
}

const FALLBACK = {
  en: 'I would rather not answer that one in Serban’s name: I could not back it with a page of this site. Leave him a message and he can tell you himself.',
  ro: 'La asta prefer să nu răspund în numele lui Serban: nu găsesc pe site o pagină pe care să mă sprijin. Lasă-i un mesaj și îți spune chiar el.',
};

export function fallbackReply(language) {
  return { known: false, sources: [], answer: FALLBACK[language] ?? FALLBACK.en, offer_message: true, topic: 'other', language: FALLBACK[language] ? language : 'en' };
}

// Too long is no reason to stop an answer, only to send it back once to be shortened.
export const MAX_WORDS = 70;
export const wordCount = (text) => text.trim().split(/\s+/).length;
export function styleNotes(reply) {
  const n = wordCount(reply.answer);
  return n > MAX_WORDS ? [`length: ${n} words, the limit is sixty`] : [];
}

// What the visitor sees, whatever the model wrote.
export function finalReply(reply, pages, asked) {
  if (!reply) return { ...fallbackReply('en'), blocked: ['no usable reply from the model'] };
  const problems = checkReply(reply, pages, asked);
  if (problems.length) return { ...fallbackReply(reply.language), topic: reply.topic, blocked: problems };
  return { ...reply, offer_message: reply.offer_message || !reply.known, blocked: [] };
}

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
  { name: 'duration', re: new RegExp(`${L}(?:${NUM}|${WORD_NUM})[\\s-]+${UNIT}${R}|${L}o (?:săptămână|saptamana|lună|luna|oră|ora)${R}`, 'giu') },
  { name: 'deadline', re: new RegExp(`${L}(?:by|until|before|până|pana|pe)\\s+${DAY}${R}`, 'giu') },
  { name: 'address', re: /https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+/giu },
];
// Commitments made in the owner's name. A negated form ("cannot guarantee") is fine.
const COMMIT = new RegExp(
  `${L}(?:serban|șerban|he|we|i|el)\\s+(?:will|can|va|poate)\\s+(?:definitely|certainly|surely|sigur|cu siguranță)${R}|${L}(?:guaranteed|garantat|guarantees?|garantez|garantează|i promise|we promise|he promises|promit)${R}`,
  'giu');
const NEGATED = /(?:\bnot|n[o']t|n’t|\bno|\bnever|\bnobody|\bno one|\bnimeni|\bcannot|\bwithout|\bnu|\bnici|\bfără)(?:\s+[\p{L}'’-]+){0,3}\s*$/iu;

const norm = (s) => s.toLowerCase().replace(/[\s\u00a0]+/g, ' ').trim();

export function checkReply(reply, pages) {
  const cited = pages.filter((p) => reply.sources.includes(p.id));
  const text = norm(cited.map((p) => p.text).join('\n'));
  const problems = [];
  for (const { name, re } of RULES)
    for (const m of reply.answer.matchAll(re)) if (!text.includes(norm(m[0]))) problems.push(`${name}: ${m[0].trim()}`);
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

// What the visitor sees, whatever the model wrote.
export function finalReply(reply, pages) {
  if (!reply) return { ...fallbackReply('en'), blocked: ['no usable reply from the model'] };
  const problems = checkReply(reply, pages);
  if (problems.length) return { ...fallbackReply(reply.language), topic: reply.topic, blocked: problems };
  return { ...reply, offer_message: reply.offer_message || !reply.known, blocked: [] };
}

// Builds knowledge/knowledge.json: everything Concierge is allowed to know, taken from the
// public site and from about-concierge.md. What is not in this file, it cannot tell. Run by hand and
// committed, so every change to what it knows is a diff. With --check it writes nothing and fails
// when the site has moved on; the deploy runs that first.
import { readFile, writeFile } from 'node:fs/promises';

const SITE = process.env.SITE_URL ?? 'https://serbantica.github.io';
// Its own case page is left out: it describes how Concierge is tested.
const OWN_PAGE = '/cases/concierge/';

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };

export function htmlToText(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? html.match(/<body[\s\S]*<\/body>/)?.[0] ?? html;
  return main
    .replace(/<(script|style|svg|nav|header|footer)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<a\b[^>]*href="(https?:|mailto:)([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '$3 ($1$2)')
    .replace(/<\/(td|th)>/g, ' | ')
    .replace(/<li\b[^>]*>/g, '\n- ')
    .replace(/<h([1-6])\b[^>]*>/g, (_, n) => `\n\n${'#'.repeat(Number(n))} `)
    .replace(/<\/(p|h\d|tr|div|section|summary|ul|ol|table|pre)>|<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? m)
    // The site's build stamp changes at every build and says nothing to a visitor.
    .replace(/^.*Built from commit .*$/gm, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function page(path) {
  const res = await fetch(SITE + path);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  const html = await res.text();
  const title = htmlToText(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? path);
  return { html, title, text: htmlToText(html) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const home = await page('/');
  const found = [...home.html.matchAll(/href="(\/(?:cases\/[^"#]+|about|how-i-build)\/?)"/g)].map((m) => m[1]);
  const paths = ['/', ...[...new Set(found)].filter((p) => p !== OWN_PAGE).sort()];
  const pages = [];
  for (const path of paths) {
    const { title, text } = path === '/' ? home : await page(path);
    const id = path === '/' ? 'home' : path.split('/').filter(Boolean).at(-1);
    pages.push({ id, title, url: SITE + path, text });
  }
  // What it may say about itself, written by hand: no page of the site says it yet.
  pages.push({ id: 'concierge', title: 'Concierge, this chat', url: `${SITE}/concierge/`, text: (await readFile('knowledge/about-concierge.md', 'utf8')).trim() });
  const json = JSON.stringify({ site: SITE, pages }, null, 1) + '\n';
  if (process.argv.includes('--check')) {
    const old = new Map(JSON.parse(await readFile('knowledge/knowledge.json', 'utf8')).pages.map((p) => [p.id, p.text]));
    const changed = pages.filter((p) => old.get(p.id) !== p.text).map((p) => p.id);
    const gone = [...old.keys()].filter((id) => !pages.some((p) => p.id === id));
    if (changed.length + gone.length) {
      console.error(`The chat is behind the site. Changed: ${changed.join(', ') || 'none'}. Gone: ${gone.join(', ') || 'none'}.`);
      process.exitCode = 1;
    } else console.log('The chat knows the current site.');
  } else {
    await writeFile('knowledge/knowledge.json', json);
    for (const p of pages) console.log(`${p.id}: ${p.text.length} characters`);
  }
}

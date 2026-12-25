#!/usr/bin/env node
// Validates the Lantern Tales story library.
// Usage: node scripts/check-stories.mjs            -> checks all 10 categories (full QA)
//        node scripts/check-stories.mjs honesty     -> checks one category file only
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CATS = ['honesty','courage','kindness','sharing','respect','patience','friendship','humility','gratitude','wisdom'];
const SETTINGS = ['home','courtyard','village','forest','river','pond','field','mountain','hilltop','cave','sea','desert','market','palace','temple','ashram','garden','sky','school'];
const TIMES = ['dawn','day','evening','night'];
const WEATHER = ['clear','cloudy','rain','wind','mist','snow','storm'];
const TYPES = ['folk','original','mythology'];

const only = process.argv[2];
const list = only ? [only] : CATS;
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const words = t => t.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
const sentences = t => t.split(/(?<=[.!?…])\s+|[\u201c\u201d"]/).map(norm).filter(s => s.split(' ').length >= 7);

const titles = new Map(), pageTexts = new Map(), sentenceSeen = new Map(), ids = new Set();
let storyCount = 0;
const summary = [];

if (!only) {
  const index = JSON.parse(readFileSync(join(root, 'stories/index.json'), 'utf8'));
  const got = index.categories.map(c => c.id);
  if (JSON.stringify(got) !== JSON.stringify(CATS)) err('index.json', `categories should be ${CATS.join(',')} but are ${got.join(',')}`);
}

for (const cat of list) {
  const file = join(root, 'stories', `${cat}.json`);
  if (!existsSync(file)) { err(cat, 'file missing'); continue; }
  let data;
  try { data = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { err(cat, 'invalid JSON: ' + e.message); continue; }
  if (data.id !== cat) err(cat, `id should be "${cat}"`);
  if (!data.name || !data.blurb || !data.emoji) err(cat, 'needs name, emoji, blurb');
  const stories = data.stories || [];
  if (stories.length !== 6) err(cat, `has ${stories.length} stories, needs exactly 6`);
  stories.forEach((s, si) => {
    const w = `${cat}/${s.id || '#' + si}`;
    storyCount++;
    if (!s.id || ids.has(s.id)) err(w, 'missing or duplicate id'); ids.add(s.id);
    for (const k of ['title','emoji','type','source','summary','question']) if (!s[k] || typeof s[k] !== 'string') err(w, `missing ${k}`);
    if (!TYPES.includes(s.type)) err(w, `type must be one of ${TYPES}`);
    if (s.type === 'mythology' && !/(Ramayana|Mahabharata|Bhagavata|Purana|Upanishad|folk tradition)/i.test(s.source || '')) err(w, 'mythology source should name the text and/or folk tradition');
    if (s.question && !s.question.trim().endsWith('?')) err(w, 'question must end with ?');
    const t = norm(s.title || '');
    if (titles.has(t)) err(w, `title duplicates ${titles.get(t)}`); titles.set(t, w);
    const pages = s.pages || [];
    if (pages.length !== 10) err(w, `has ${pages.length} pages, needs 10`);
    let total = 0;
    pages.forEach((p, pi) => {
      const pw = `${w} p${pi + 1}`;
      if (!p.text || typeof p.text !== 'string') { err(pw, 'missing text'); return; }
      if (/\b(lorem|placeholder|TODO|TBD|xxx)\b|\{\{|\$\{/i.test(p.text)) err(pw, 'placeholder text');
      const pwc = words(p.text); total += pwc;
      if (pwc < 45 || pwc > 110) err(pw, `page has ${pwc} words (keep 45-110)`);
      const nt = norm(p.text);
      if (pageTexts.has(nt)) err(pw, `page text duplicates ${pageTexts.get(nt)}`); pageTexts.set(nt, pw);
      for (const sen of sentences(p.text)) {
        const prev = sentenceSeen.get(sen);
        if (prev && !prev.startsWith(w + ' ')) err(pw, `sentence repeated from ${prev}: "${sen.slice(0, 60)}"`);
        else if (!prev) sentenceSeen.set(sen, pw);
      }
      const sc = p.scene;
      if (!sc) { err(pw, 'missing scene'); return; }
      if (!SETTINGS.includes(sc.setting)) err(pw, `bad setting "${sc.setting}"`);
      if (!TIMES.includes(sc.time)) err(pw, `bad time "${sc.time}"`);
      if (!WEATHER.includes(sc.weather)) err(pw, `bad weather "${sc.weather}"`);
      if (!Array.isArray(sc.chars) || sc.chars.length < 1 || sc.chars.length > 5) err(pw, 'chars must be 1-5 emoji');
      if (!Array.isArray(sc.props) || sc.props.length > 5) err(pw, 'props must be 0-5 emoji');
      if (!sc.alt || words(sc.alt) < 5) err(pw, 'scene.alt must describe the picture');
      if (pi > 0 && pages[pi - 1].scene) {
        const a = pages[pi - 1].scene, key = x => JSON.stringify([...(x || [])].sort());
        const diffs = ['setting','time','weather'].filter(k => a[k] !== sc[k]).length
          + (key(a.chars) !== key(sc.chars)) + (key(a.props) !== key(sc.props));
        if (diffs < 2) err(pw, 'scene too similar to previous page (change at least 2 of setting/time/weather/chars/props)');
      }
    });
    if (pages.length && (total < 650 || total > 850)) err(w, `story has ${total} words, needs 650-850`);
    summary.push(`${w.padEnd(28)} ${String(total).padStart(4)} words  ${s.type.padEnd(9)} ${s.title}`);
  });
}

console.log(summary.join('\n'));
console.log(`\n${list.length} categor${list.length === 1 ? 'y' : 'ies'}, ${storyCount} stories checked.`);
if (errors.length) { console.log(`\n${errors.length} problem(s):\n` + errors.map(e => ' - ' + e).join('\n')); process.exit(1); }
console.log('All story checks passed.');

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGLISH_KEY, LANG_KEY, enterSite } from '../src/lib/siteLanguage.mjs';

// The source as Layout.astro inlines it, so the test also fails if it starts using anything outside its body.
const inlined = new Function(`return (${enterSite.toString()})`)();

// invited: this device last saw an account that LangLoop lets in.
function visit({ path = '/', saved = null, referrer = '', type = 'navigate', invited = true }) {
  const store = new Map([...(saved ? [[LANG_KEY, saved]] : []), ...(invited ? [[ENGLISH_KEY, '1']] : [])]);
  const marks = new Set();
  const listeners = {};
  let replaced = null;
  const win = {
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
    performance: { getEntriesByType: () => [{ type }] },
    document: { referrer, documentElement: { toggleAttribute: (name, on) => (on ? marks.add(name) : marks.delete(name)) } },
    location: { origin: 'https://site.test', replace: href => { replaced = href; } },
    addEventListener: (name, fn) => { listeners[name] = fn; }
  };
  inlined(win, { lang: path.startsWith('/en/') ? 'en' : 'de', isGermanHome: path === '/', key: LANG_KEY, englishKey: ENGLISH_KEY });
  return { replaced, store, listeners, saved: store.get(LANG_KEY), shown: marks.has('data-english') };
}

test('opening / from outside goes to the language used last', () => {
  assert.equal(visit({ saved: 'en' }).replaced, '/en/');
  assert.equal(visit({ saved: 'en', referrer: 'https://www.google.com/' }).replaced, '/en/');
  assert.equal(visit({ saved: 'de' }).replaced, null);
  assert.equal(visit({}).replaced, null);
});

test('without an invited account nothing leads to the English side', () => {
  const other = visit({ saved: 'en', invited: false });
  assert.equal(other.replaced, null);
  assert.equal(other.shown, false);
  assert.equal(other.saved, 'de');
  assert.equal(visit({ saved: 'de' }).shown, true);
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /:root:not\(\[data-english\]\) :is\(\.lang-switch, \.lang-row\) \{ display: none; \}/);
});

test('going to / inside the site, going back and reloading never leave German', () => {
  for (const arrival of [{ referrer: 'https://site.test/en/' }, { type: 'back_forward' }, { type: 'reload' }]) {
    const result = visit({ saved: 'en', ...arrival });
    assert.equal(result.replaced, null, JSON.stringify(arrival));
    assert.equal(result.saved, 'de', JSON.stringify(arrival));
  }
});

test('only / redirects: every other German address opens as before', () => {
  for (const path of ['/review/', '/lesson1-wort/', '/mindmap/']) {
    const result = visit({ path, saved: 'en' });
    assert.equal(result.replaced, null);
    assert.equal(result.saved, 'de');
  }
});

test('English pages are remembered, also when the back button brings a page back whole', () => {
  const english = visit({ path: '/en/', saved: 'de' });
  assert.equal(english.replaced, null);
  assert.equal(english.saved, 'en');
  const german = visit({ saved: 'de' });
  german.store.set(LANG_KEY, 'en');
  german.listeners.pageshow({ persisted: true });
  assert.equal(german.store.get(LANG_KEY), 'de');
});

test('blocked storage leaves the site usable', () => {
  const broken = () => { throw new Error('blocked'); };
  let replaced = null;
  const win = { localStorage: { getItem: broken, setItem: broken }, document: { referrer: '', documentElement: { toggleAttribute() {} } }, location: { origin: 'x', replace: href => { replaced = href; } }, addEventListener() {} };
  assert.equal(inlined(win, { lang: 'de', isGermanHome: true, key: LANG_KEY, englishKey: ENGLISH_KEY }), false);
  assert.equal(replaced, null);
});

test('the switch is on both home pages and never over a card', () => {
  const read = path => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
  assert.match(read('pages/index.astro'), /<HomeHeader side="de"/);
  assert.match(read('pages/en/index.astro'), /<HomeHeader side="en"/);
  for (const page of ['pages/en/index.astro', 'pages/en/review.astro']) assert.match(read(page), /<Layout [^>]*side="en"/);
  // The session screen is each review's last return: progress in the middle, no switch.
  for (const file of ['ReviewApp', 'EnglishReviewApp']) {
    const source = read(`components/${file}.jsx`);
    assert.doesNotMatch(source.slice(source.lastIndexOf('  return (')), /LanguageSwitch/);
  }
});

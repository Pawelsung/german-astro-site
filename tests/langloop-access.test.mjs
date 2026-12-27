import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// These modules need React, Firebase and Vite, none of which run here. Their imports are cut out and the names they
// bring in come from `stubs` instead, so what is tested is the file itself.
let loads = 0;
function loadWithStubs(file, stubs = {}) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8')
    .replace(/^import .*$/gm, '')
    .replaceAll('import.meta.env', '({})');
  globalThis.testStubs = stubs;
  return import(`data:text/javascript,${encodeURIComponent(`const { ${Object.keys(stubs)} } = globalThis.testStubs; // ${++loads}\n${source}`)}`);
}

// One mounted hook: `seen` is every state it set, `signIn` is Firebase reporting an account (or null).
function hookStubs() {
  const seen = [];
  const stubs = {
    useState: initial => [initial, next => seen.push(typeof next === 'function' ? next(seen.at(-1)) : next)],
    useEffect: effect => { effect(); },
    useRef: current => ({ current }),
    getFirebaseServices: () => ({ auth: {} }),
    onAuthStateChanged: (auth, report) => { stubs.signIn = report; return () => {}; }
  };
  return { seen, stubs, signIn: user => stubs.signIn(user) };
}

const user = (uid, asked = []) => ({ uid, email: `${uid}@x.test`, getIdToken: async fresh => { asked.push(fresh); return 'token'; } });
const settle = () => new Promise(resolve => setTimeout(resolve, 0));

// Answers every request with the next of `answers`: [status, body].
function fakeFetch(t, answers) {
  const real = globalThis.fetch;
  globalThis.fetch = async () => { const [status, body] = answers.shift(); return new Response(JSON.stringify(body), { status }); };
  t.after(() => { globalThis.fetch = real; });
}

test('a broken answer is an error, never an empty word list', async t => {
  const { listSavedWords } = await loadWithStubs('lib/langloopClient.js');
  fakeFetch(t, [[200, { words: [{ id: 'a' }] }], [200, { words: [] }], [200, {}], [200, 'maintenance']]);
  assert.deepEqual(await listSavedWords(user('me')), [{ id: 'a' }]);
  assert.deepEqual(await listSavedWords(user('me')), []);
  await assert.rejects(listSavedWords(user('me')), { code: 'BAD_RESPONSE' });
  await assert.rejects(listSavedWords(user('me')), { code: 'BAD_RESPONSE' });
});

test('a stale ID token is renewed once before a 401 counts as a refusal', async t => {
  const { listSavedWords } = await loadWithStubs('lib/langloopClient.js');
  const asked = [];
  fakeFetch(t, [[401, {}], [200, { words: [] }], [401, {}], [401, {}]]);
  assert.deepEqual(await listSavedWords(user('me', asked)), []);
  assert.deepEqual(asked, [false, true]);
  await assert.rejects(listSavedWords(user('me')), { status: 401 });
});

test('a clip comes back as a file, a stale token is renewed once, and a refusal keeps its reason', async t => {
  const { speakText } = await loadWithStubs('lib/langloopClient.js');
  const asked = [];
  const sent = [];
  const answers = [new Response('{}', { status: 401 }), new Response('mp3', { headers: { 'Content-Type': 'audio/mpeg' } }),
    new Response(JSON.stringify({ error: { message: '明天再來。', code: 'DAILY_LIMIT' } }), { status: 429 })];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, options) => { sent.push([url, options.method, JSON.parse(options.body)]); return answers.shift(); };
  t.after(() => { globalThis.fetch = real; });
  const clip = await speakText(user('me', asked), 'figure out', 'en');
  assert.deepEqual([clip.type, await clip.text()], ['audio/mpeg', 'mp3']);
  assert.deepEqual(asked, [false, true]);
  assert.match(sent[0][0], /\/api\/site\/speak$/);
  assert.deepEqual(sent[1].slice(1), ['POST', { text: 'figure out', language: 'en' }]);
  await assert.rejects(speakText(user('me'), 'figure out', 'en'), { code: 'DAILY_LIMIT', status: 429 });
});

test('a clip refused twice is asked for twice, not for ever', async t => {
  const { speakText } = await loadWithStubs('lib/langloopClient.js');
  const asked = [];
  fakeFetch(t, [[401, {}], [401, {}], [200, {}]]);
  await assert.rejects(speakText(user('me', asked), 'figure out', 'en'), { status: 401 });
  assert.deepEqual(asked, [false, true]);
});

test('a long text gets a minute before the wait for its clip ends, since LangLoop pays for it either way', async t => {
  const { speakText } = await loadWithStubs('lib/langloopClient.js');
  const real = globalThis.fetch;
  globalThis.fetch = (url, { signal }) => new Promise((resolve, reject) => { signal.addEventListener('abort', () => reject(signal.reason)); });
  t.after(() => { globalThis.fetch = real; });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let ended = null;
  const clip = speakText(user('me'), 'figure out', 'en').catch(error => { ended = error.code; });
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(59999);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(ended, null);
  t.mock.timers.tick(1);
  await clip;
  assert.equal(ended, 'NETWORK');
});

test('an access answer that arrives after signing out is dropped', async t => {
  const { seen, stubs, signIn } = hookStubs();
  const { useLangLoopAccess } = await loadWithStubs('lib/langloopClient.js', stubs);
  let answer;
  const real = globalThis.fetch;
  globalThis.fetch = () => new Promise(resolve => { answer = () => resolve(new Response('{"allowed":true}')); });
  t.after(() => { globalThis.fetch = real; });
  useLangLoopAccess();
  signIn(user('me'));
  await settle();
  signIn(null);
  answer();
  await settle();
  assert.deepEqual(seen.map(state => state.status), ['loading', 'signed-out']);
});

test('signing out or changing account clears the English cards, and a late list is dropped', async t => {
  const { seen, stubs, signIn } = hookStubs();
  const lists = [];
  let forgotten = 0;
  Object.assign(stubs, {
    CARDS_LOADING: { status: 'loading', cards: [] },
    listSavedWords: () => {},
    forgetEnglishCards: () => { forgotten++; },
    loadEnglishCards: ({ user: owner, update, isCurrent }) => { lists.push({ isCurrent, arrive: () => update(() => ({ status: 'ok', cards: [owner.uid] })) }); }
  });
  globalThis.document = { addEventListener() {} };
  t.after(() => { delete globalThis.document; });
  const { useEnglishCards } = await loadWithStubs('hooks/useEnglishCards.js', stubs);
  useEnglishCards();
  signIn(user('first'));
  lists[0].arrive();
  assert.deepEqual(seen.at(-1), { status: 'ok', cards: ['first'] });
  signIn(user('second'));
  assert.deepEqual(seen.at(-1), stubs.CARDS_LOADING, 'the other account sees nothing of the first');
  lists[0].arrive();
  assert.deepEqual([seen.at(-1).status, lists[0].isCurrent(), lists[1].isCurrent()], ['loading', false, true]);
  signIn(null);
  lists[1].arrive();
  assert.deepEqual([seen.at(-1).status, seen.at(-1).cards, lists[1].isCurrent(), forgotten], ['signed-out', [], false, 1]);
});

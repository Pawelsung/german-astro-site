import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CLIP_WAITING, TAP_AGAIN, createGermanSpeechPlayer, recordingOrClip } from '../src/lib/germanSpeech.mjs';
import { MAX_VOICE_TEXT, VOICE_STORE, createVoiceClips } from '../src/lib/voiceClips.mjs';
import { settle, speakingPage } from './mount.mjs';

// Cache Storage: one Map per store, in the order the clips were kept.
function fakeStorage() {
  const stores = new Map();
  return {
    stores,
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        match: async path => store.get(path)?.clone(),
        put: async (path, response) => { store.set(path, response); },
        keys: async () => [...store.keys()],
        delete: async path => store.delete(path)
      };
    }
  };
}

function setup({ storage = fakeStorage(), fail = () => null, lang = 'en', clock = { now: 0 }, account = { on: true }, answer = text => new Blob([text], { type: 'audio/mpeg' }) } = {}) {
  const asked = [];
  let count = 0;
  const page = () => createVoiceClips({
    lang, storage: () => storage, now: () => clock.now, signedIn: () => account.on, toUrl: () => `blob:${++count}`,
    fetchClip: async text => { asked.push(text); const error = fail(text); if (error) throw error; return answer(text); }
  });
  return { asked, storage, clock, account, page, clipFor: page() };
}

test('a text is paid for once: replays, double taps and the next visit use the kept clip', async () => {
  const { asked, clipFor, page } = setup();
  const first = clipFor('figure out');
  assert.equal(clipFor('figure out'), first, 'a second tap while it loads waits for the same clip');
  const url = await first;
  assert.equal(clipFor('figure out'), url, 'then it is there at once');
  await settle();
  await page()('figure out');
  assert.deepEqual(asked, ['figure out']);
});

test('the clip is kept under its language, so the same word in German is another clip', async () => {
  const { storage, clipFor, asked } = setup();
  await clipFor('Gift');
  await settle();
  await setup({ storage, lang: 'de' }).clipFor('Gift');
  await settle();
  assert.deepEqual([...storage.stores.get(VOICE_STORE).keys()], ['/voice/en/Gift', '/voice/de/Gift']);
  assert.deepEqual(asked, ['Gift']);
});

test('signed out or too long: LangLoop is not asked and the device can speak inside the tap', async () => {
  const { asked, clipFor, account } = setup();
  assert.equal(clipFor('x'.repeat(MAX_VOICE_TEXT + 1)), null);
  await clipFor('hello');
  account.on = false;
  assert.equal(clipFor('hello'), null);
  assert.deepEqual(asked, ['hello']);
});

test('after a failure LangLoop is left alone for a minute, but clips on the device still play', async () => {
  let down = false;
  const { asked, clipFor, clock, page } = setup({ fail: () => (down ? new Error('offline') : null) });
  await clipFor('kept');
  await settle();
  down = true;
  await assert.rejects(clipFor('one'));
  assert.equal(clipFor('one'), null);
  await assert.rejects(clipFor('two'));
  assert.deepEqual(asked, ['kept', 'one'], 'the second text did not wait for LangLoop again');
  assert.equal(typeof await page()('kept'), 'string');
  down = false;
  clock.now = 60001;
  assert.equal(typeof await clipFor('one'), 'string');
  assert.equal(typeof await clipFor('two'), 'string');
});

test('without Cache Storage, or with it full, the clip still plays', async () => {
  const broken = { open: async () => { throw new Error('private window'); } };
  assert.equal(typeof await setup({ storage: broken }).clipFor('hello'), 'string');
  assert.equal(typeof await setup({ storage: null }).clipFor('hello'), 'string');
  const full = { open: async () => ({ match: async () => undefined, put: async () => { throw new Error('quota'); } }) };
  assert.equal(typeof await setup({ storage: full }).clipFor('hello'), 'string');
  await settle();
});

test('only the newest 2000 clips are kept', async () => {
  const { storage, clipFor } = setup();
  const store = await storage.open(VOICE_STORE);
  for (let i = 0; i < 1999; i++) await store.put(`/voice/en/word%20${i}`, new Response('clip'));
  await clipFor('word 1999');
  await settle();
  assert.equal((await store.keys())[0], '/voice/en/word%200', 'the 2000th clip pushes nothing out');
  await clipFor('word 2000');
  await settle();
  const kept = await store.keys();
  assert.deepEqual([kept.length, kept[0], kept.at(-1)], [2000, '/voice/en/word%201', '/voice/en/word%202000']);
});

test('what cannot be played is never kept, and LangLoop is left alone for a minute', async () => {
  for (const broken of [new Blob([], { type: 'audio/mpeg' }), new Blob(['<!doctype html>'], { type: 'text/html' }), new Blob(['?'])]) {
    let answer = broken;
    const { asked, clipFor, clock, storage } = setup({ answer: () => answer });
    await assert.rejects(clipFor('hello'));
    await settle();
    assert.equal(storage.stores.get(VOICE_STORE).size, 0);
    assert.equal(clipFor('hello'), null);
    answer = new Blob(['mp3'], { type: 'audio/mpeg' });
    clock.now = 60001;
    assert.equal(typeof await clipFor('hello'), 'string');
    assert.equal(asked.length, 2);
  }
});

test('an empty clip on the device is replaced instead of staying silent for good', async () => {
  const { asked, storage, clipFor } = setup();
  const store = await storage.open(VOICE_STORE);
  await store.put('/voice/en/hello', new Response('', { headers: { 'Content-Type': 'audio/mpeg' } }));
  assert.equal(typeof await clipFor('hello'), 'string');
  await settle();
  assert.deepEqual(asked, ['hello']);
  assert.equal(await (await store.match('/voice/en/hello')).text(), 'hello');
});

test('a German text with a recording is never paid for, even before the list of recordings has loaded', async () => {
  const paid = [];
  const clipFor = key => { paid.push(key); return key === 'nobody' ? null : 'blob:1'; };
  const files = { Bau: '/audio/bau.mp3' };
  const loadFiles = async () => files;
  assert.equal(recordingOrClip('Bau', { files, loadFiles, clipFor }), '/audio/bau.mp3');
  assert.equal(await recordingOrClip('Bau', { files: null, loadFiles, clipFor }), '/audio/bau.mp3');
  assert.deepEqual(paid, []);
  assert.equal(recordingOrClip('der Bau', { files, loadFiles, clipFor }), 'blob:1');
  assert.equal(await recordingOrClip('der Bau', { files: null, loadFiles, clipFor }), 'blob:1');
  await assert.rejects(recordingOrClip('nobody', { files: null, loadFiles, clipFor }));
});

test('without the list of recordings nothing is paid for: it is not the same as an empty list', async () => {
  const clipFor = () => assert.fail('LangLoop was asked');
  let tries = 0;
  const loadFiles = async () => { tries++; throw new Error('offline'); };
  await assert.rejects(recordingOrClip('Bau', { files: null, loadFiles, clipFor }), /offline/);
  assert.equal(recordingOrClip('Bau', { files: false, loadFiles, clipFor }), null, 'told at once, so the device speaks inside the tap');
  assert.equal(tries, 2, 'and the list is asked for again');
  await settle();
  assert.equal(recordingOrClip('Bau', { files: {}, loadFiles, clipFor: () => 'blob:1' }), 'blob:1', 'an empty list is an answer');
});

test('a list of recordings that did not arrive is asked for again, one that did is not', async () => {
  const { loadAudioManifest } = await import('../src/lib/germanSpeech.mjs?fresh');
  let asked = 0;
  const answer = make => () => { asked++; return make(); };
  for (const broken of [
    async () => { throw new TypeError('Load failed'); },
    async () => new Response('down', { status: 503 }),
    async () => new Response('{"files":{}}', { status: 404 }),
    async () => new Response('<!doctype html>'),
    async () => new Response('{}')
  ]) await assert.rejects(loadAudioManifest(answer(broken)));
  assert.equal(asked, 5);
  const good = answer(async () => new Response('{"files":{"Bau":"bau.mp3"}}'));
  const first = loadAudioManifest(good);
  assert.equal(loadAudioManifest(good), first, 'two callers share one request');
  assert.deepEqual(await first, { Bau: '/audio/de-charon/bau.mp3' });
  await loadAudioManifest(good);
  assert.equal(asked, 6);
});

function speaker(resolveAudio) {
  const messages = [];
  const { env, ...seen } = speakingPage();
  return { ...seen, messages, player: createGermanSpeechPlayer(env, message => messages.push(message), { resolveAudio, lang: 'en-US' }) };
}

test('a clip that must be fetched starts its <audio> inside the tap, which iPhones require', async () => {
  let arrive;
  const { player, log, messages, ring } = speaker(() => new Promise(resolve => { arrive = resolve; }));
  player.speak('figure out');
  assert.deepEqual(log, ['silence']);
  ring();
  assert.equal(messages.at(-1), CLIP_WAITING);
  arrive('blob:1');
  await settle();
  assert.deepEqual(log, ['silence', 'blob:1']);
  assert.notEqual(messages.at(-1), CLIP_WAITING);
});

test('a quick clip shows no waiting notice', async () => {
  const { player, messages, timers } = speaker(() => Promise.resolve('blob:1'));
  player.speak('figure out');
  await settle();
  assert.equal(timers.size, 0);
  assert.ok(!messages.includes(CLIP_WAITING));
});

test('a late clip does not play over the next one, nor after the card is gone', async () => {
  const arrive = {};
  const { player, log } = speaker(text => new Promise(resolve => { arrive[text] = resolve; }));
  player.speak('one');
  player.speak('two');
  arrive.two('blob:two');
  arrive.one('blob:one');
  await settle();
  assert.deepEqual(log, ['silence', 'pause', 'silence', 'blob:two']);
  player.speak('three');
  player.stop();
  arrive.three('blob:three');
  await settle();
  assert.ok(!log.includes('blob:three'));
});

test('when no clip comes, the device reads the text, or asks for another tap when an iPhone keeps it silent', async () => {
  const { player, log, messages, timers, ring } = speaker(() => Promise.reject(new Error('offline')));
  player.speak('figure out');
  await settle();
  assert.deepEqual(log, ['silence', 'device: figure out']);
  assert.deepEqual([...timers.values()].map(([, ms]) => ms), [1500]);
  ring();
  assert.equal(messages.at(-1), TAP_AGAIN);
});

test('a browser without a voice of its own says so, and nothing of the earlier tap is left', async () => {
  const messages = [], arrive = [];
  const { env, log, timers } = speakingPage();
  delete env.speechSynthesis;
  const sources = [() => Promise.reject(new Error('offline')), () => new Promise(resolve => arrive.push(resolve)), () => null];
  const player = createGermanSpeechPlayer(env, message => messages.push(message), { resolveAudio: () => sources.shift()() });
  player.speak('one');
  await settle();
  assert.match(messages.at(-1), /不支援發音/);
  assert.equal(timers.size, 0, 'the waiting notice does not come after it');
  player.speak('two');
  player.speak('three');
  arrive[0]('blob:two');
  await settle();
  assert.ok(!log.includes('blob:two'));
  assert.match(messages.at(-1), /不支援發音/);
});

test('a device voice that starts inside the tap gets its usual six seconds', () => {
  const { player, messages, timers, ring } = speaker(() => null);
  player.speak('figure out');
  assert.deepEqual([...timers.values()].map(([, ms]) => ms), [6000]);
  ring();
  assert.notEqual(messages.at(-1), TAP_AGAIN);
});

test('the 10 ms of silence is a valid WAV file', () => {
  const [, head, middle, count, tail] = readFileSync(new URL('../src/lib/germanSpeech.mjs', import.meta.url), 'utf8')
    .match(/data:audio\/wav;base64,([\w+/]+)\$\{'(\w+)'\.repeat\((\d+)\)\}([\w=]+)`/);
  const wav = Buffer.from(head + middle.repeat(count) + tail, 'base64');
  assert.equal(wav.toString('latin1', 0, 4) + wav.toString('latin1', 8, 16), 'RIFFWAVEfmt ');
  assert.equal(wav.readUInt32LE(4), wav.length - 8);
  assert.equal(wav.readUInt32LE(40), wav.length - 44);
  assert.ok(wav.subarray(44).every(sample => sample === 0x80));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as speech from '../src/lib/germanSpeech.mjs';
import * as queue from '../src/lib/reviewQueue.mjs';
import * as review from '../src/lib/reviewStore.mjs';
import * as saved from '../src/lib/savedCards.mjs';
import * as plan from '../src/lib/savedReview.mjs';
import { createVoiceClips } from '../src/lib/voiceClips.mjs';
import { all, load, mount, ofClass, ofType, settle, speakingPage } from './mount.mjs';

const { CLIP_WAITING, TAP_AGAIN } = speech;

function fakeGlobals(t, values) {
  Object.assign(globalThis, values);
  t.after(() => { for (const name of Object.keys(values)) delete globalThis[name]; });
}

// useGermanSpeech on a page whose list of recordings answers with `lists`, one per request.
async function germanPage(t, { lists, clipFor }) {
  const { env, ...seen } = speakingPage();
  fakeGlobals(t, { window: env });
  let asked = 0;
  const { useGermanSpeech } = await load('hooks/useGermanSpeech.js', { ...speech, loadAudioManifest: () => lists[Math.min(asked++, lists.length - 1)]() });
  const hook = mount(() => useGermanSpeech({ clipFor }));
  return { ...seen, hook, asked: () => asked };
}
// Both answer only at the next settle().
const recordings = async () => { await settle(); return { gehen: '/audio/gehen.mp3' }; };
const offline = async () => { await settle(); throw new Error('offline'); };

test('German: a recording first, then LangLoop, and nothing is paid for while the list of recordings is missing', async t => {
  const paid = [];
  const { hook, log, asked } = await germanPage(t, { lists: [offline, offline, recordings], clipFor: key => { paid.push(key); return 'blob:1'; } });
  hook.out.speak('gehen'); // the list is still on its way: the tap waits for it, then the device reads
  await settle();
  assert.deepEqual(log.splice(0), ['silence', 'device: gehen']);
  hook.out.speak('gehen');
  assert.deepEqual(log.splice(0), ['device: gehen'], 'the next tap is read inside the tap');
  assert.equal(asked(), 3);
  assert.deepEqual(paid, []);
  await settle();
  hook.out.speak('gehen');
  hook.out.speak('der Bau');
  assert.deepEqual(log.filter(entry => entry !== 'pause'), ['/audio/gehen.mp3', 'blob:1'], 'the list came back meanwhile');
  assert.deepEqual(paid, ['der Bau']);
  assert.equal(asked(), 3);
});

test('German pages without LangLoop read what has no recording with the device, and do not wait for the list', async t => {
  const { hook, log, ring } = await germanPage(t, { lists: [recordings] });
  hook.out.speak('gehen');
  assert.deepEqual(log.splice(0), ['device: gehen']);
  await settle();
  hook.out.speak('gehen');
  hook.out.speak('der Bau');
  assert.deepEqual(log.filter(entry => entry !== 'pause'), ['/audio/gehen.mp3', 'device: der Bau']);
  assert.equal(hook.out.speechMessage, '', 'that it is about to speak is not a notice');
  ring();
  assert.match(hook.out.speechMessage, /尚未啟動/);
});

test('German: stop takes the notice away and a clip on its way stays silent; so does leaving the page', async t => {
  const arrive = [];
  const { hook, log, ring } = await germanPage(t, { lists: [recordings], clipFor: () => new Promise(resolve => arrive.push(resolve)) });
  await settle();
  for (const [leaving, leave] of [['card', () => hook.out.stop()], ['page', () => hook.unmount()]]) {
    hook.out.speak('der Bau');
    ring();
    assert.equal(hook.out.speechMessage, CLIP_WAITING);
    leave();
    if (leaving === 'card') assert.equal(hook.out.speechMessage, '');
    arrive.pop()('blob:late');
    await settle();
  }
  assert.ok(!log.includes('blob:late'));
});

test('English: LangLoop first, only useful notices, and the wording of this side when nothing plays', async t => {
  const { env, log, ring } = speakingPage();
  fakeGlobals(t, { window: env });
  let clip;
  const { useEnglishSpeech } = await load('hooks/useEnglishSpeech.js', { ...speech, englishClip: text => clip(text) });
  const hook = mount(() => useEnglishSpeech());
  const messages = () => hook.out.speechMessage;
  clip = text => `blob:${text}`;
  hook.out.speak('figure out');
  assert.deepEqual([log.splice(0), messages()], [['blob:figure out'], '']);

  let arrive;
  clip = () => new Promise(resolve => { arrive = resolve; });
  hook.out.speak('one');
  assert.equal(messages(), '');
  ring();
  assert.equal(messages(), CLIP_WAITING);
  hook.out.stop();
  assert.equal(messages(), '');
  arrive('blob:late');
  await settle();
  assert.ok(!log.splice(0).includes('blob:late'));

  clip = () => Promise.reject(new Error('offline'));
  hook.out.speak('two');
  await settle();
  assert.ok(log.splice(0).includes('device: two'));
  assert.equal(messages(), '');
  ring();
  assert.equal(messages(), TAP_AGAIN);

  clip = () => null;
  hook.out.speak('three');
  ring();
  assert.match(messages(), /英文發音/);
});

test('LangLoop is asked in the right language, for the signed-in account only', async () => {
  const asked = [];
  let currentUser = null;
  const { englishClip, germanClip } = await load('lib/langloopVoice.js', {
    createVoiceClips, getFirebaseServices: () => ({ auth: { currentUser } }),
    speakText: async (user, text, language) => { asked.push([user, text, language]); return new Blob(['mp3'], { type: 'audio/mpeg' }); }
  });
  assert.deepEqual([englishClip('Gift'), germanClip('Gift')], [null, null]);
  currentUser = 'me';
  await Promise.all([englishClip('Gift'), germanClip('Gift')]);
  assert.deepEqual(asked, [['me', 'Gift', 'en'], ['me', 'Gift', 'de']]);
});

// What a page gets from its speech hook; `calls` is what the page asked of it.
function voice(speechMessage = '') {
  const calls = [];
  return { calls, hook: { speak: text => calls.push(text), stop: () => calls.push('stop'), speechMessage } };
}

test('English review: turning a card over keeps the voice, the next card stops it', async t => {
  const { calls, hook } = voice(CLIP_WAITING);
  fakeGlobals(t, {
    window: { location: { search: '' }, addEventListener() {}, removeEventListener() {}, scrollTo() {} },
    document: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} }
  });
  const cards = saved.toSavedCards(['a', 'b'].map(id => ({ id, language: 'en', lemma: `word ${id}`, entry: { lemma: `word ${id}`, meaning: '意思' } })), 'en');
  const { default: App } = await load('components/EnglishReviewApp.jsx', {
    ...queue, ...review, ...saved, ...plan,
    BackHome: 'BackHome', Notice: 'Notice', PageFrame: 'PageFrame', RatingButtons: 'RatingButtons', SavedCard: 'SavedCard', SavingSteps: 'SavingSteps', LanguageSwitch: 'LanguageSwitch',
    useRatingKeys() {}, playAnswerSound() {}, useCardsNotice: () => null, useEnglishCards: () => ({ status: 'ok', cards }), useEnglishSpeech: () => hook,
    readEnglishReview: review.emptyReview, readEnglishToday: () => null, saveEnglishReview: next => next, saveEnglishToday() {}
  });
  const session = App();
  const page = mount(() => session.type(session.props));
  const card = () => all(page.out, ofType('SavedCard'))[0].props;
  const first = card();
  first.speak(first.card.word);
  first.onReveal();
  assert.equal(card().revealed, true);
  assert.deepEqual(calls, [first.card.word]);
  all(page.out, ofType('RatingButtons'))[0].props.onRate(review.RATINGS.KNOW);
  assert.notEqual(card().card.id, first.card.id);
  assert.deepEqual(calls.splice(0), [first.card.word, 'stop']);
  assert.deepEqual(all(page.out, ofClass('speech-toast'))[0].props.children, [CLIP_WAITING]);
  page.unmount();
  assert.deepEqual(calls, ['stop']);
});

test('word card: closing it or showing another word stops the voice, and its notice is inside the open dialog', async () => {
  const { calls, hook } = voice(CLIP_WAITING);
  const asked = [];
  const { default: Sheet } = await load('components/LangLoopWordSheet.jsx', {
    BottomSheet: 'BottomSheet', SpeakButton: 'SpeakButton', germanClip: 'germanClip', useGermanSpeech: options => { asked.push(options.clipFor); return hook; },
    lookupWord() {}, saveWord() {}, addToReview() {},
    loadWordMatcher: async () => word => [word, 'der', word, 'B1'], loadLevelDetails: async () => ({})
  });
  const ref = {};
  const page = mount(() => Sheet({ ref, user: {} }));
  assert.equal(asked[0], 'germanClip', 'what has no recording is read by LangLoop');
  ref.current.open('Bau');
  await settle();
  calls.length = 0;
  all(page.out, ofType('SpeakButton'))[0].props.onSpeak();
  assert.deepEqual(calls.splice(0), ['der Bau']);
  const [sheet] = all(page.out, ofType('BottomSheet'));
  const [notice] = all(sheet, ofClass('listen-word-speech'));
  assert.deepEqual([notice.props.role, notice.props.children], ['status', [CLIP_WAITING]]);
  sheet.props.onClose();
  assert.deepEqual(calls.splice(0), ['stop']);
  ref.current.open('Weg');
  assert.deepEqual(calls.splice(0), ['stop']);

  const { BottomSheet } = await load('components/lesson/BottomSheet.jsx', { ArrowLeft: 'ArrowLeft', X: 'X' });
  const closed = () => {};
  assert.equal(mount(() => BottomSheet({ ref: {}, title: 'x', onClose: closed })).out.props.onClose, closed, 'Esc and a tap outside count too');
});

test('writing page: its notice shows, and a new correction, an opened word or a recording stops the reading', async t => {
  const { calls, hook } = voice(TAP_AGAIN);
  fakeGlobals(t, { localStorage: { getItem: () => null, setItem() {} } });
  let corrected = 'Ich gehe.';
  const asked = [];
  const { default: App } = await load('components/WritingApp.jsx', {
    ArrowLeft: 'ArrowLeft', Mic: 'Mic', Square: 'Square', LangLoopWordSheet: 'LangLoopWordSheet', SpeakButton: 'SpeakButton', LangLoopGate: 'LangLoopGate',
    useGermanSpeech: options => { asked.push(options.clipFor); return hook; }, germanClip: 'germanClip', useRecorder: () => ({ start: () => calls.push('record') }), useLangLoopAccess: () => ({ status: 'ok', user: {} }), transcribe() {}, sameText() {},
    correctText: async () => ({ remaining: 19, correction: { corrected, summary: '', changes: [], words: [{ word: 'der Bau', meaning: '建造' }] } })
  });
  const [writer] = App().props.children;
  const page = mount(() => writer.type(writer.props));
  const submit = async () => { all(page.out, ofType('form'))[0].props.onSubmit({ preventDefault() {} }); await settle(); };
  all(page.out, ofType('textarea'))[0].props.onChange({ target: { value: 'Ich gehen.' } });
  await submit();
  calls.length = 0;
  all(page.out, ofType('SpeakButton'))[0].props.onSpeak();
  corrected = 'Ich ging.';
  await submit();
  assert.deepEqual(calls.splice(0), ['Ich gehe.', 'stop']);
  all(page.out, ofClass('write-word'))[0].props.children[1].props.onClick();
  assert.deepEqual(calls.splice(0), ['stop']);
  all(page.out, ofClass('write-row'))[0].props.children[0].props.onClick();
  assert.deepEqual(calls.splice(0), ['stop', 'record'], 'the microphone must not hear it');
  assert.equal(asked[0], 'germanClip');
  assert.deepEqual(all(page.out, ofClass('speech-toast'))[0].props.children, [TAP_AGAIN]);
  assert.equal(all(all(page.out, ofClass('calm-session')), ofClass('speech-toast')).length, 0, 'the moving session would carry a fixed notice with it');
});

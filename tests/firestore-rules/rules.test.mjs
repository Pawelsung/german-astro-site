// Firestore rules tests. Needs the emulator (Java + firebase-tools):
//   npm run test:rules
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, describe, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';

const PROGRESS_DOCS = ['lesson1Words', 'lesson1Stats', 'lesson2', 'lesson3', 'lesson4', 'lesson5', 'lesson6', 'lesson7', 'lesson8', 'lesson9', 'review', 'englishReview', 'activity'];
const stamp = '2026-11-17T12:00:00.000Z';

let env;
const me = () => env.authenticatedContext('alice').firestore();
const other = () => env.authenticatedContext('bob').firestore();
const anon = () => env.unauthenticatedContext().firestore();
const ref = (db, id, uid = 'alice') => doc(db, 'users', uid, 'learning', id);

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-german-rules',
    firestore: { rules: readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8') }
  });
});
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

// Writes a doc bypassing the rules, to set up old data.
const seed = (id, data) => env.withSecurityRulesDisabled((ctx) => setDoc(ref(ctx.firestore(), id), data));

describe('what the app does today', () => {
  test('owner can write and read every progress doc, as saveRemoteProgress does', async () => {
    for (const id of PROGRESS_DOCS) {
      await assertSucceeds(setDoc(ref(me(), id), { value: { a: 1 }, updatedAt: stamp }, { merge: true }));
      await assertSucceeds(getDoc(ref(me(), id)));
    }
  });

  test('value can be a map, a list or null', async () => {
    await assertSucceeds(setDoc(ref(me(), 'review'), { value: [1, 2], updatedAt: stamp }, { merge: true }));
    await assertSucceeds(setDoc(ref(me(), 'lesson2'), { value: null, updatedAt: stamp }, { merge: true }));
  });

  test('owner can write progressMeta', async () => {
    await assertSucceeds(setDoc(ref(me(), 'progressMeta'), { updatedAt: stamp, schema: 'split-progress-v1' }, { merge: true }));
  });

  test('owner can still read the legacy progress doc', async () => {
    await seed('progress', { lesson3: { x: 1 }, updatedAt: stamp });
    await assertSucceeds(getDoc(ref(me(), 'progress')));
  });

  test('docs that still carry fields from an older format keep syncing', async () => {
    await seed('lesson3', { value: {}, lesson3: { old: true }, updatedAt: stamp });
    await assertSucceeds(setDoc(ref(me(), 'lesson3'), { value: { b: 2 }, updatedAt: stamp }, { merge: true }));
  });

  test('owner can delete own progress', async () => {
    await seed('lesson4', { value: {}, updatedAt: stamp });
    await assertSucceeds(deleteDoc(ref(me(), 'lesson4')));
  });
});

describe('what is blocked', () => {
  test('other users and signed-out visitors cannot read or write', async () => {
    await seed('lesson2', { value: {}, updatedAt: stamp });
    await assertFails(getDoc(ref(other(), 'lesson2')));
    await assertFails(setDoc(ref(other(), 'lesson2'), { value: {}, updatedAt: stamp }));
    await assertFails(getDoc(ref(anon(), 'lesson2')));
  });

  test('unknown document ids and subcollections', async () => {
    await assertFails(setDoc(ref(me(), 'junk-1'), { value: {}, updatedAt: stamp }));
    await assertFails(setDoc(doc(me(), 'users', 'alice', 'learning', 'lesson2', 'x', 'y'), { value: {} }));
    await assertFails(setDoc(doc(me(), 'users', 'alice'), { a: 1 }));
  });

  test('the legacy progress doc is read-only', async () => {
    await assertFails(setDoc(ref(me(), 'progress'), { lesson3: {}, updatedAt: stamp }, { merge: true }));
  });

  test('extra fields, wrong types and oversized stamps', async () => {
    await assertFails(setDoc(ref(me(), 'lesson2'), { value: {}, updatedAt: stamp, junk: 'x' }));
    await assertFails(setDoc(ref(me(), 'lesson2'), { value: 'text', updatedAt: stamp }));
    await assertFails(setDoc(ref(me(), 'lesson2'), { value: {}, updatedAt: 123 }));
    await assertFails(setDoc(ref(me(), 'lesson2'), { value: {}, updatedAt: 'x'.repeat(41) }));
    await assertFails(setDoc(ref(me(), 'progressMeta'), { updatedAt: stamp, schema: 'x'.repeat(41) }));
    await assertFails(setDoc(ref(me(), 'progressMeta'), { updatedAt: stamp, value: {} }));
  });
});

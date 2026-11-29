import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PROGRESS_KEYS } from '../src/lib/progressStorage.ts';

// UserAccount.jsx syncs every PROGRESS_KEYS key plus 'activity'. Firestore rejects
// any document missing from progressDocs() in firestore.rules, so the lists must match.
test('firestore rules allow every document the app syncs, and nothing else', () => {
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  const body = rules.match(/function progressDocs\(\)\s*\{\s*return\s*\[([^\]]*)\]/);
  assert.ok(body, 'progressDocs() not found in firestore.rules');
  const allowed = [...body[1].matchAll(/'([^']+)'/g)].map(m => m[1]).sort();
  const synced = [...Object.keys(PROGRESS_KEYS), 'activity'].sort();
  assert.deepEqual(allowed, synced);
});

test('UserAccount.jsx still syncs PROGRESS_KEYS plus activity', () => {
  const source = readFileSync(new URL('../src/components/UserAccount.jsx', import.meta.url), 'utf8');
  assert.match(source, /const PROGRESS_DOCS = \[\.\.\.Object\.keys\(PROGRESS_KEYS\), 'activity'\];/);
});

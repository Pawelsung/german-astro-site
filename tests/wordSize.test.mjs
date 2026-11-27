import test from 'node:test';
import assert from 'node:assert/strict';
import { wordSize } from '../src/lib/wordSize.mjs';

test('headline words shrink by their longest unbroken part', () => {
  assert.equal(wordSize('Haus'), undefined);
  assert.equal(wordSize('sich freuen'), undefined);
  assert.equal(wordSize('Sommerferien'), 'long');
  assert.equal(wordSize('Krankenversicherung'), 'xlong');
  assert.equal(wordSize('Langeweile haben'), 'long');
  assert.equal(wordSize(''), undefined);
});

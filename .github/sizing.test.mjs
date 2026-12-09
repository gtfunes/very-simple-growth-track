import assert from 'node:assert/strict';
import test from 'node:test';
import { suggestSize } from '../sizing.mjs';

test('length takes precedence and rounds up between sizes', () => {
  assert.deepEqual(suggestSize(67, null), { size: 68, basis: 'length' });
  assert.deepEqual(suggestSize(68.1, 21), { size: 74, basis: 'length' });
  assert.deepEqual(suggestSize(46, null), { size: 44, basis: 'length' });
  assert.deepEqual(suggestSize(92, null), { size: 92, basis: 'length' });
});

test('age alone gives an estimate, including newborns and band boundaries', () => {
  assert.deepEqual(suggestSize(null, 0), { size: 56, basis: 'age' });
  assert.deepEqual(suggestSize(null, 5.9), { size: 68, basis: 'age' });
  assert.deepEqual(suggestSize(null, 6), { size: 74, basis: 'age' });
  assert.deepEqual(suggestSize(null, 24), { size: 92, basis: 'age' });
});

test('missing or out-of-range values do not produce a size', () => {
  assert.ok(suggestSize(null, null).error);
  assert.equal(suggestSize(0, null).field, 'length');
  assert.equal(suggestSize(93, 4).field, 'length');
  assert.equal(suggestSize(NaN, 4).field, 'length');
  assert.equal(suggestSize(null, -1).field, 'age');
  assert.equal(suggestSize(null, 25).field, 'age');
});

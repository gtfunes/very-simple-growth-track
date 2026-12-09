import assert from 'node:assert/strict';
import test from 'node:test';
import { estimateMeasurement } from '../growth-percentiles.mjs';
import { suggestSize } from '../sizing.mjs';

test('length or weight can determine a size, with the larger requirement taking priority', () => {
  assert.equal(suggestSize({ length: 67 }).size, 68);
  assert.equal(suggestSize({ weight: 8.1 }).size, 74);
  assert.equal(suggestSize({ length: 68.1, weight: 7 }).basis, 'length');
  assert.equal(suggestSize({ length: 67, weight: 8.1, age: 21 }).basis, 'weight');
  assert.equal(suggestSize({ length: 67, weight: 7 }).basis, 'length and weight');
  assert.equal(suggestSize({ length: 92, weight: 14 }).size, 92);
  assert.equal(suggestSize({ length: 46 }).belowRange, true);
});

test('age alone gives an estimate, including newborns and band boundaries', () => {
  assert.deepEqual(suggestSize({ age: 0 }), { size: 56, basis: 'age', incompletePercentile: false });
  assert.equal(suggestSize({ age: 5.9 }).size, 68);
  assert.equal(suggestSize({ age: 6 }).size, 74);
  assert.equal(suggestSize({ age: 24 }).size, 92);
});

test('WHO percentiles use the selected chart and interpolate between months', () => {
  assert.equal(estimateMeasurement('length', 'girls', 50, 0), 49.1);
  assert.equal(estimateMeasurement('length', 'boys', 97, 24), 93.6);
  assert.equal(estimateMeasurement('weight', 'boys', 85, 6), 8.9);
  assert.equal(estimateMeasurement('weight', 'girls', 3, 24), 9.2);
  assert.equal(estimateMeasurement('length', 'girls', 50, 6.5), 66.5);
  assert.equal(estimateMeasurement('length', 'girls', 60, 6), null);
  assert.equal(estimateMeasurement('length', 'girls', 50, null), null);
});

test('percentiles can fill either gap and never replace direct measurements', () => {
  const percentiles = { chart: 'boys', age: 6, lengthPercentile: 85, weightPercentile: 85 };
  const estimate = suggestSize({ length: 67, ...percentiles });
  assert.equal(estimate.size, 74);
  assert.equal(estimate.basis, 'weight');
  assert.equal(estimate.estimatedLength, null);
  assert.equal(estimate.estimatedWeight, 8.9);
  assert.equal(suggestSize({ weight: 8, ...percentiles }).estimatedLength, 69.8);
  assert.equal(suggestSize(percentiles).size, 74);
  assert.equal(suggestSize({ length: 67, weight: 7, ...percentiles }).size, 68);
});

test('incomplete percentiles leave other inputs usable', () => {
  assert.equal(suggestSize({ length: 67, weightPercentile: 85 }).size, 68);
  assert.equal(suggestSize({ length: 67, weightPercentile: 85 }).incompletePercentile, true);
  assert.equal(suggestSize({ age: 8, lengthPercentile: 50 }).basis, 'age');
  assert.equal(suggestSize({ chart: 'girls', lengthPercentile: 50 }).field, 'age');
});

test('empty, invalid, or unsupported values are reported', () => {
  assert.ok(suggestSize().error);
  assert.equal(suggestSize({ length: 0 }).field, 'length');
  assert.equal(suggestSize({ length: 93, age: 4 }).field, 'length');
  assert.equal(suggestSize({ length: NaN, age: 4 }).field, 'length');
  assert.equal(suggestSize({ weight: 14.1 }).field, 'weight');
  assert.equal(suggestSize({ age: -1 }).field, 'age');
  assert.equal(suggestSize({ age: 25 }).field, 'age');
  assert.ok(suggestSize({ age: 24, chart: 'boys', lengthPercentile: 97 }).error);
});

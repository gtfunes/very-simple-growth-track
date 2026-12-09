import assert from 'node:assert/strict';
import test from 'node:test';
import { monthsUntil } from '../calendar.mjs';
import { sizeGuides } from '../size-guides.mjs';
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

test('shows which cutoff excludes the next smaller size', () => {
  assert.deepEqual(suggestSize({ length: 67, weight: 8.5 }).sizeUp, [
    { measurement: 'weight', limit: 8, previousSize: 68 },
  ]);
  assert.deepEqual(suggestSize({ length: 69, weight: 8.5 }).sizeUp, [
    { measurement: 'length', limit: 68, previousSize: 68 },
    { measurement: 'weight', limit: 8, previousSize: 68 },
  ]);
  assert.deepEqual(suggestSize({ length: 56, weight: 4 }).sizeUp, []);
  assert.equal(suggestSize({ length: 67, weight: 8 }).size, 68);
});

test('Carter’s uses the bodysuit chart and its own labels and cutoffs', () => {
  const guide = sizeGuides.carters;
  assert.equal(suggestSize({ guide, length: 67, weight: 8.5 }).size, '9M');
  assert.equal(suggestSize({ guide, length: 40, weight: 2 }).size, 'UP5LB');
  assert.equal(suggestSize({ guide, length: 50, weight: 3.5 }).size, 'NB');
  assert.equal(suggestSize({ guide, age: 0 }).size, '3M');
  assert.equal(suggestSize({ guide, age: 6 }).size, '9M');
  assert.equal(suggestSize({ guide, age: 24 }).size, '24M');
  assert.equal(suggestSize({ guide, length: 86.36, weight: 13.61 }).size, '24M');
  assert.deepEqual(suggestSize({ guide, length: 86.37 }), {
    field: 'length', error: 'invalidLength', limit: 86.36,
  });
});

test('a future date uses the age at that date and never sizes below current fit', () => {
  const dates = { today: '2026-12-09', wearDate: '2027-03-09' };
  const ageOnly = suggestSize({ age: 5, ...dates });
  assert.equal(ageOnly.size, 74);
  assert.deepEqual(ageOnly.forecast, { date: '2027-03-09', currentFitSetsMinimum: false });
  const fitMinimum = suggestSize({ length: 83, age: 5, ...dates });
  assert.equal(fitMinimum.size, 86);
  assert.equal(fitMinimum.forecast.currentFitSetsMinimum, true);
  assert.equal(suggestSize({ guide: sizeGuides.carters, age: 5, ...dates }).size, '9M');
  assert.equal(suggestSize({ age: 5, length: 69, today: dates.today, wearDate: dates.today }).forecast, undefined);
});

test('a wear date needs current age, today or later, and a supported age at use', () => {
  const today = '2026-12-09';
  assert.deepEqual(suggestSize({ today, wearDate: '2026-12-01', age: 4 }), {
    field: 'wearDate', error: 'invalidWearDate',
  });
  assert.deepEqual(suggestSize({ today, wearDate: '2027-01-09', length: 69 }), {
    field: 'age', error: 'ageForWearDate',
  });
  assert.deepEqual(suggestSize({ today, wearDate: '2027-02-09', age: 23 }), {
    field: 'wearDate', error: 'wearAgeAboveGuide',
  });
  assert.equal(suggestSize({ today, wearDate: '2027-01-09', age: 23 }).size, 92);
});

test('future age uses calendar months across month lengths and leap days', () => {
  assert.equal(monthsUntil('2027-01-31', '2027-02-28'), 1);
  assert.equal(monthsUntil('2028-01-31', '2028-02-29'), 1);
  assert.equal(monthsUntil('2027-01-31', '2027-03-31'), 2);
  assert.equal(monthsUntil('2027-01-09', '2027-02-01'), 23 / 31);
  assert.equal(monthsUntil('2027-01-01', '2027-02-29'), null);
});

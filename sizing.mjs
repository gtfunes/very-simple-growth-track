import { estimateMeasurement } from './growth-percentiles.mjs';

// Little Labels EU baby size guide, using the upper end of each measurement range.
const sizes = [
  { size: 56, fromMonth: 0, maxLength: 56, maxWeight: 4 },
  { size: 62, fromMonth: 1, maxLength: 62, maxWeight: 6 },
  { size: 68, fromMonth: 3, maxLength: 68, maxWeight: 8 },
  { size: 74, fromMonth: 6, maxLength: 74, maxWeight: 9 },
  { size: 80, fromMonth: 9, maxLength: 80, maxWeight: 10 },
  { size: 86, fromMonth: 12, maxLength: 86, maxWeight: 12 },
  { size: 92, fromMonth: 18, maxLength: 92, maxWeight: 14 },
];

const ageIsValid = (age) => Number.isFinite(age) && age >= 0 && age <= 24;

export function suggestSize({
  length = null,
  weight = null,
  age = null,
  chart,
  lengthPercentile = null,
  weightPercentile = null,
} = {}) {
  const limits = sizes.at(-1);
  if (length !== null && (!Number.isFinite(length) || length <= 0 || length > limits.maxLength)) {
    return { field: 'length', error: 'Enter a length above 0 and up to 92 cm.' };
  }
  if (weight !== null && (!Number.isFinite(weight) || weight <= 0 || weight > limits.maxWeight)) {
    return { field: 'weight', error: 'Enter a weight above 0 and up to 14 kg.' };
  }

  const needsLength = length === null && lengthPercentile !== null;
  const needsWeight = weight === null && weightPercentile !== null;
  const estimatedLength = needsLength ? estimateMeasurement('length', chart, lengthPercentile, age) : null;
  const estimatedWeight = needsWeight ? estimateMeasurement('weight', chart, weightPercentile, age) : null;
  const incompletePercentile = (needsLength && estimatedLength === null) || (needsWeight && estimatedWeight === null);
  const knownLength = length ?? estimatedLength;
  const knownWeight = weight ?? estimatedWeight;

  if (knownLength === null && knownWeight === null) {
    if (ageIsValid(age)) {
      const { size } = sizes.findLast(({ fromMonth }) => age >= fromMonth);
      return { size, basis: 'age', incompletePercentile };
    }
    if (age !== null || incompletePercentile) {
      return { field: 'age', error: 'Enter an age from 0 to 24 months.' };
    }
    return { error: 'Enter a length, weight, or age.' };
  }

  if (knownLength > limits.maxLength || knownWeight > limits.maxWeight) {
    return { error: 'The percentile estimate is above this size guide. Try a direct measurement or a larger size guide.' };
  }

  const lengthSize = sizes.find(({ maxLength }) => knownLength === null || knownLength <= maxLength).size;
  const weightSize = sizes.find(({ maxWeight }) => knownWeight === null || knownWeight <= maxWeight).size;
  const size = Math.max(lengthSize, weightSize);
  let basis = 'length and weight';
  if (knownLength === null || weightSize > lengthSize) basis = 'weight';
  else if (knownWeight === null || lengthSize > weightSize) basis = 'length';

  return {
    size,
    basis,
    estimatedLength,
    estimatedWeight,
    incompletePercentile,
    belowRange: (knownLength !== null && knownLength < 50) || (knownWeight !== null && knownWeight < 3),
  };
}

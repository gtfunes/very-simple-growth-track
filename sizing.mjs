import { localDate, monthsUntil } from './calendar.mjs';
import { estimateMeasurement } from './growth-percentiles.mjs';
import { sizeGuides } from './size-guides.mjs';

const ageIsValid = (age) => Number.isFinite(age) && age >= 0 && age <= 24;

export function suggestSize({
  length = null,
  weight = null,
  age = null,
  chart,
  lengthPercentile = null,
  weightPercentile = null,
  guide = sizeGuides['little-labels'],
  wearDate = '',
  today = localDate(),
} = {}) {
  const { sizes } = guide;
  const limits = sizes.at(-1);
  if (length !== null && (!Number.isFinite(length) || length <= 0 || length > limits.maxLength)) {
    return { field: 'length', error: 'invalidLength', limit: limits.maxLength };
  }
  if (weight !== null && (!Number.isFinite(weight) || weight <= 0 || weight > limits.maxWeight)) {
    return { field: 'weight', error: 'invalidWeight', limit: limits.maxWeight };
  }

  let forecastAge = null;
  if (wearDate) {
    const monthsAhead = monthsUntil(today, wearDate);
    if (monthsAhead === null) return { field: 'wearDate', error: 'invalidWearDate' };
    if (monthsAhead > 0) {
      if (!ageIsValid(age)) return { field: 'age', error: age === null ? 'ageForWearDate' : 'invalidAge' };
      forecastAge = age + monthsAhead;
      if (!ageIsValid(forecastAge)) return { field: 'wearDate', error: 'wearAgeAboveGuide' };
    }
  }

  const needsLength = length === null && lengthPercentile !== null;
  const needsWeight = weight === null && weightPercentile !== null;
  const estimatedLength = needsLength ? estimateMeasurement('length', chart, lengthPercentile, age) : null;
  const estimatedWeight = needsWeight ? estimateMeasurement('weight', chart, weightPercentile, age) : null;
  const incompletePercentile = (needsLength && estimatedLength === null) || (needsWeight && estimatedWeight === null);
  const knownLength = length ?? estimatedLength;
  const knownWeight = weight ?? estimatedWeight;
  if (knownLength > limits.maxLength || knownWeight > limits.maxWeight) return { error: 'estimateAboveGuide' };

  const lengthIndex = knownLength === null ? -1 : sizes.findIndex(({ maxLength }) => knownLength <= maxLength);
  const weightIndex = knownWeight === null ? -1 : sizes.findIndex(({ maxWeight }) => knownWeight <= maxWeight);
  const fitIndex = Math.max(lengthIndex, weightIndex);
  const targetAge = forecastAge ?? age;
  const ageIndex = ageIsValid(targetAge)
    ? sizes.findLastIndex(({ fromMonth }) => fromMonth !== null && targetAge >= fromMonth)
    : -1;
  const sizeIndex = fitIndex === -1 || forecastAge !== null ? Math.max(fitIndex, ageIndex) : fitIndex;

  if (sizeIndex === -1) {
    if (age !== null || incompletePercentile) return { field: 'age', error: 'invalidAge' };
    return { error: 'missingInputs' };
  }

  const { size } = sizes[sizeIndex];
  const forecast = forecastAge === null ? {} : {
    forecast: { date: wearDate, currentFitSetsMinimum: fitIndex > ageIndex },
  };

  if (sizeIndex > fitIndex) return { size, basis: 'age', incompletePercentile, ...forecast };

  let basis = 'length and weight';
  if (lengthIndex > weightIndex) basis = 'length';
  else if (weightIndex > lengthIndex) basis = 'weight';

  const previous = sizes[sizeIndex - 1];
  const sizeUp = [];
  if (previous && knownLength > previous.maxLength) {
    sizeUp.push({ measurement: 'length', limit: previous.maxLength, previousSize: previous.size });
  }
  if (previous && knownWeight > previous.maxWeight) {
    sizeUp.push({ measurement: 'weight', limit: previous.maxWeight, previousSize: previous.size });
  }

  return {
    size,
    basis,
    estimatedLength,
    estimatedWeight,
    incompletePercentile,
    belowRange: (knownLength !== null && knownLength < guide.minLength)
      || (knownWeight !== null && knownWeight < guide.minWeight),
    sizeUp,
    ...forecast,
  };
}

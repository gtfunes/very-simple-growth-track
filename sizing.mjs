const lengthSizes = [
  { maxLength: 46, size: 44 },
  { maxLength: 50, size: 50 },
  { maxLength: 56, size: 56 },
  { maxLength: 62, size: 62 },
  { maxLength: 68, size: 68 },
  { maxLength: 74, size: 74 },
  { maxLength: 80, size: 80 },
  { maxLength: 86, size: 86 },
  { maxLength: 92, size: 92 },
];

const ageSizes = [
  { fromMonth: 0, size: 56 },
  { fromMonth: 1, size: 62 },
  { fromMonth: 3, size: 68 },
  { fromMonth: 6, size: 74 },
  { fromMonth: 9, size: 80 },
  { fromMonth: 12, size: 86 },
  { fromMonth: 18, size: 92 },
];

export function suggestSize(length, age) {
  if (length !== null) {
    if (!Number.isFinite(length) || length <= 0 || length > lengthSizes.at(-1).maxLength) {
      return { field: 'length', error: 'Enter a length above 0 and up to 92 cm.' };
    }
    const { size } = lengthSizes.find(({ maxLength }) => length <= maxLength);
    return { size, basis: 'length' };
  }

  if (age === null) return { error: 'Enter a length or an age.' };
  if (!Number.isFinite(age) || age < 0 || age > 24) {
    return { field: 'age', error: 'Enter an age from 0 to 24 months.' };
  }
  const { size } = ageSizes.findLast(({ fromMonth }) => age >= fromMonth);
  return { size, basis: 'age' };
}

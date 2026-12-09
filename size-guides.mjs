const roundMetric = (value) => Number(value.toFixed(2));

export const sizeGuides = {
  'little-labels': {
    name: 'Little Labels',
    url: 'https://www.thelittlelabels.com/pages/size-guide',
    system: 'EU',
    minLength: 50,
    minWeight: 3,
    sizes: [
      { size: 56, fromMonth: 0, maxLength: 56, maxWeight: 4 },
      { size: 62, fromMonth: 1, maxLength: 62, maxWeight: 6 },
      { size: 68, fromMonth: 3, maxLength: 68, maxWeight: 8 },
      { size: 74, fromMonth: 6, maxLength: 74, maxWeight: 9 },
      { size: 80, fromMonth: 9, maxLength: 80, maxWeight: 10 },
      { size: 86, fromMonth: 12, maxLength: 86, maxWeight: 12 },
      { size: 92, fromMonth: 18, maxLength: 92, maxWeight: 14 },
    ],
  },
  carters: {
    name: 'Carter’s',
    url: 'https://www.carters.com/size-chart/',
    minLength: 0,
    minWeight: 0,
    // Bodysuits chart. Its newborn and preemie labels require measurements.
    sizes: [
      ['UP5LB', null, 17, 5],
      ['PRE', null, 18, 6],
      ['NB', null, 21.5, 9],
      ['3M', 0, 24, 12.5],
      ['6M', 3, 27, 17],
      ['9M', 6, 28.5, 21],
      ['12M', 9, 30, 25],
      ['18M', 12, 32, 28],
      ['24M', 18, 34, 30],
    ].map(([size, fromMonth, inches, pounds]) => ({
      size,
      fromMonth,
      maxLength: roundMetric(inches * 2.54),
      maxWeight: roundMetric(pounds * 0.45359237),
    })),
  },
};

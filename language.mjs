export const translations = {
  en: {
    title: 'Baby clothes size calculator',
    description: 'Find a suggested EU baby clothing size from length, weight, or age. No account required.',
    language: 'Language',
    heading: 'What size should I buy?',
    intro: 'Enter the baby’s length, weight, or age to get a suggested EU clothing size.',
    length: 'Length',
    weight: 'Weight',
    age: 'Age',
    months: 'months',
    percentiles: 'Use growth percentiles',
    percentileHelp: 'Use percentiles from a WHO chart to estimate missing measurements. Enter the age in months when they were recorded.',
    chart: 'WHO chart',
    selectChart: 'Select a chart',
    girls: 'Girls',
    boys: 'Boys',
    lengthPercentile: 'Length percentile',
    weightPercentile: 'Weight percentile',
    unknown: 'Unknown',
    p3: '3rd',
    p15: '15th',
    p50: '50th',
    p85: '85th',
    p97: '97th',
    submit: 'Find size',
    brandNote: 'Sizing varies by brand.',
    sizeGuide: 'Little Labels EU size guide',
    invalidLength: 'Enter a length above 0 and up to 92 cm.',
    invalidWeight: 'Enter a weight above 0 and up to 14 kg.',
    invalidAge: 'Enter an age from 0 to 24 months.',
    missingInputs: 'Enter a length, weight, or age.',
    estimateAboveGuide: 'The percentile estimate is above this size guide. Try a direct measurement or a larger size guide.',
    basis: {
      age: 'Estimated from age.',
      length: 'Based on length.',
      weight: 'Based on weight.',
      'length and weight': 'Based on length and weight.',
    },
    estimatedLength: (value) => `The WHO chart gives an estimated length of ${value} cm.`,
    estimatedWeight: (value) => `The WHO chart gives an estimated weight of ${value} kg.`,
    incompletePercentile: 'To use a percentile, enter the age and select the WHO chart.',
    belowRange: 'The clothes may fit loosely because a measurement is below the guide’s minimum.',
  },
  es: {
    title: 'Calculadora de tallas de ropa para bebés',
    description: 'Encuentra una talla europea de ropa para bebé según la longitud, el peso o la edad. No necesitas una cuenta.',
    language: 'Idioma',
    heading: '¿Qué talla compro?',
    intro: 'Introduce la longitud, el peso o la edad del bebé para obtener una talla europea recomendada.',
    length: 'Longitud',
    weight: 'Peso',
    age: 'Edad',
    months: 'meses',
    percentiles: 'Usar percentiles de crecimiento',
    percentileHelp: 'Usa los percentiles de la OMS para estimar las medidas que faltan. Introduce la edad en meses que tenía el bebé cuando se registraron.',
    chart: 'Tabla de la OMS',
    selectChart: 'Selecciona una tabla',
    girls: 'Niñas',
    boys: 'Niños',
    lengthPercentile: 'Percentil de longitud',
    weightPercentile: 'Percentil de peso',
    unknown: 'No lo sé',
    p3: '3.º',
    p15: '15.º',
    p50: '50.º',
    p85: '85.º',
    p97: '97.º',
    submit: 'Calcular talla',
    brandNote: 'La talla varía según la marca.',
    sizeGuide: 'Guía de tallas europeas de Little Labels',
    invalidLength: 'Introduce una longitud mayor que 0 y de hasta 92 cm.',
    invalidWeight: 'Introduce un peso mayor que 0 y de hasta 14 kg.',
    invalidAge: 'Introduce una edad de 0 a 24 meses.',
    missingInputs: 'Introduce la longitud, el peso o la edad.',
    estimateAboveGuide: 'La estimación del percentil supera el rango de esta guía. Prueba con una medida directa o con una guía de tallas más grandes.',
    basis: {
      age: 'Estimación según la edad.',
      length: 'Calculada con la longitud.',
      weight: 'Calculada con el peso.',
      'length and weight': 'Calculada con la longitud y el peso.',
    },
    estimatedLength: (value) => `La tabla de la OMS da una longitud estimada de ${value} cm.`,
    estimatedWeight: (value) => `La tabla de la OMS da un peso estimado de ${value} kg.`,
    incompletePercentile: 'Para usar un percentil, introduce la edad y selecciona la tabla de la OMS.',
    belowRange: 'La prenda puede quedar holgada porque una medida es menor que el mínimo de la guía.',
  },
};

export function chooseLanguage(preferredLanguages, savedLanguage) {
  if (Object.hasOwn(translations, savedLanguage)) return savedLanguage;
  for (const locale of preferredLanguages) {
    const language = locale.toLowerCase().split('-')[0];
    if (Object.hasOwn(translations, language)) return language;
  }
  return 'en';
}

export function parseMeasurement(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(trimmed)) return NaN;
  return Number(trimmed.replace(',', '.'));
}

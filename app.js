import { suggestSize } from './sizing.mjs';

const form = document.querySelector('#size-form');
const inputs = {
  length: document.querySelector('#length'),
  weight: document.querySelector('#weight'),
  age: document.querySelector('#age'),
};
const chart = document.querySelector('#growth-chart');
const lengthPercentile = document.querySelector('#length-percentile');
const weightPercentile = document.querySelector('#weight-percentile');
const feedback = document.querySelector('#feedback');
const result = document.querySelector('#result');
const measurementFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

function readInput(input) {
  if (input.validity.badInput) return NaN;
  return input.value === '' ? null : input.valueAsNumber;
}

function clearOutput() {
  feedback.replaceChildren();
  result.replaceChildren();
  for (const input of Object.values(inputs)) input.removeAttribute('aria-invalid');
}

form.addEventListener('input', clearOutput);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearOutput();
  const suggestion = suggestSize({
    length: readInput(inputs.length),
    weight: readInput(inputs.weight),
    age: readInput(inputs.age),
    chart: chart.value,
    lengthPercentile: lengthPercentile.value ? Number(lengthPercentile.value) : null,
    weightPercentile: weightPercentile.value ? Number(weightPercentile.value) : null,
  });

  if (suggestion.error) {
    feedback.textContent = suggestion.error;
    if (suggestion.field) {
      const field = inputs[suggestion.field];
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
    return;
  }

  const size = document.createElement('strong');
  size.textContent = `EU ${suggestion.size}`;
  const detail = document.createElement('span');
  detail.textContent = suggestion.basis === 'age' ? 'Estimated from age' : `Size based on ${suggestion.basis}`;
  result.append(size, detail);

  const notes = [];
  if (suggestion.estimatedLength != null) {
    notes.push(`Estimated length from WHO chart: ${measurementFormat.format(suggestion.estimatedLength)} cm.`);
  }
  if (suggestion.estimatedWeight != null) {
    notes.push(`Estimated weight from WHO chart: ${measurementFormat.format(suggestion.estimatedWeight)} kg.`);
  }
  if (suggestion.incompletePercentile) notes.push('To use a percentile, enter the age and select the WHO chart.');
  if (suggestion.belowRange) notes.push('A measurement is below the guide’s range. The size may fit loosely.');
  for (const message of notes) {
    const note = document.createElement('span');
    note.textContent = message;
    result.append(note);
  }
});

if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

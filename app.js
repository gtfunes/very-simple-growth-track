import { localDate } from './calendar.mjs';
import { chooseLanguage, parseMeasurement, translations } from './language.mjs';
import { sizeGuides } from './size-guides.mjs';
import { suggestSize } from './sizing.mjs';

const form = document.querySelector('#size-form');
const inputs = {
  length: document.querySelector('#length'),
  weight: document.querySelector('#weight'),
  age: document.querySelector('#age'),
  wearDate: document.querySelector('#wear-date'),
};
const guideInput = document.querySelector('#size-guide');
const chart = document.querySelector('#growth-chart');
const lengthPercentile = document.querySelector('#length-percentile');
const weightPercentile = document.querySelector('#weight-percentile');
const feedback = document.querySelector('#feedback');
const result = document.querySelector('#result');
const language = chooseLanguage(navigator.language);
const messages = translations[language];
const measurementFormat = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
const wearDateFormat = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'UTC' });

document.documentElement.lang = language;
document.title = messages.title;
document.querySelector('meta[name="description"]').content = messages.description;
for (const element of document.querySelectorAll('[data-i18n]')) {
  element.textContent = messages[element.dataset.i18n];
}
inputs.wearDate.min = localDate();

function clearOutput() {
  feedback.replaceChildren();
  result.replaceChildren();
  for (const input of Object.values(inputs)) input.removeAttribute('aria-invalid');
}

function renderSuggestion(suggestion, guide) {
  clearOutput();
  if (suggestion.error) {
    const message = messages[suggestion.error];
    feedback.textContent = typeof message === 'function' ? message(measurementFormat.format(suggestion.limit)) : message;
    if (suggestion.field) inputs[suggestion.field].setAttribute('aria-invalid', 'true');
    return;
  }

  const size = document.createElement('strong');
  size.className = 'result-size';
  size.textContent = suggestion.size;
  if (guide.system) {
    const system = document.createElement('span');
    system.className = 'result-system';
    system.textContent = guide.system;
    size.append(' ', system);
  }

  const detail = document.createElement('p');
  detail.className = 'result-basis';
  detail.textContent = suggestion.forecast
    ? messages.forecast(wearDateFormat.format(new Date(`${suggestion.forecast.date}T00:00:00Z`)))
    : messages.basis[suggestion.basis];
  result.append(size, detail);

  const notes = [];
  if (suggestion.forecast) {
    notes.push(suggestion.forecast.currentFitSetsMinimum ? messages.currentFitSetsMinimum : messages.forecastAge);
  }
  for (const { measurement, limit, previousSize } of suggestion.sizeUp ?? []) {
    const label = guide.system ? `${guide.system} ${previousSize}` : previousSize;
    const explain = measurement === 'length' ? messages.lengthLimit : messages.weightLimit;
    notes.push(explain(measurementFormat.format(limit), label));
  }
  if (suggestion.estimatedLength != null) {
    notes.push(messages.estimatedLength(measurementFormat.format(suggestion.estimatedLength)));
  }
  if (suggestion.estimatedWeight != null) {
    notes.push(messages.estimatedWeight(measurementFormat.format(suggestion.estimatedWeight)));
  }
  if (suggestion.incompletePercentile) notes.push(messages.incompletePercentile);
  if (suggestion.belowRange) notes.push(messages.belowRange);
  if (notes.length) {
    const noteGroup = document.createElement('div');
    noteGroup.className = 'result-notes';
    for (const message of notes) {
      const note = document.createElement('p');
      note.textContent = message;
      noteGroup.append(note);
    }
    result.append(noteGroup);
  }

  const link = document.createElement('a');
  link.className = 'result-guide';
  link.href = guide.url;
  link.textContent = guide === sizeGuides.carters ? messages.cartersGuideLink : messages.sizeGuideLink(guide.name);
  result.append(link);
}

form.addEventListener('input', clearOutput);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const guide = sizeGuides[guideInput.value] ?? sizeGuides['little-labels'];
  const suggestion = suggestSize({
    length: parseMeasurement(inputs.length.value),
    weight: parseMeasurement(inputs.weight.value),
    age: parseMeasurement(inputs.age.value),
    wearDate: inputs.wearDate.validity.badInput ? 'invalid' : inputs.wearDate.value,
    chart: chart.value,
    lengthPercentile: lengthPercentile.value ? Number(lengthPercentile.value) : null,
    weightPercentile: weightPercentile.value ? Number(weightPercentile.value) : null,
    guide,
  });
  renderSuggestion(suggestion, guide);
  if (suggestion.field) inputs[suggestion.field].focus();
});

if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

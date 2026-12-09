import { chooseLanguage, parseMeasurement, translations } from './language.mjs';
import { suggestSize } from './sizing.mjs';

const languagePicker = document.querySelector('#language');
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
const languageKey = 'very-simple-growth-track:language';

let language;
let messages;
let measurementFormat;
let suggestion;

function savedLanguage() {
  try {
    return localStorage.getItem(languageKey);
  } catch {
    return null;
  }
}

function applyLanguage(nextLanguage) {
  language = nextLanguage;
  messages = translations[language];
  measurementFormat = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  document.documentElement.lang = language;
  document.title = messages.title;
  document.querySelector('meta[name="description"]').content = messages.description;
  languagePicker.value = language;
  languagePicker.setAttribute('aria-label', messages.language);
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = messages[element.dataset.i18n];
  }
  renderSuggestion();
}

function clearOutput() {
  feedback.replaceChildren();
  result.replaceChildren();
  for (const input of Object.values(inputs)) input.removeAttribute('aria-invalid');
}

function renderSuggestion() {
  clearOutput();
  if (!suggestion) return;
  if (suggestion.error) {
    feedback.textContent = messages[suggestion.error];
    if (suggestion.field) inputs[suggestion.field].setAttribute('aria-invalid', 'true');
    return;
  }

  const size = document.createElement('strong');
  size.className = 'result-size';
  size.textContent = `${suggestion.size} `;
  const system = document.createElement('span');
  system.className = 'result-system';
  system.textContent = 'EU';
  size.append(system);

  const detail = document.createElement('p');
  detail.className = 'result-basis';
  detail.textContent = messages.basis[suggestion.basis];
  result.append(size, detail);

  const notes = [];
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
}

languagePicker.addEventListener('change', () => {
  applyLanguage(languagePicker.value);
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // The chosen language still works for this visit if storage is blocked.
  }
});

applyLanguage(chooseLanguage(navigator.languages, savedLanguage()));
languagePicker.closest('.language-picker').hidden = false;

form.addEventListener('input', () => {
  suggestion = null;
  clearOutput();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  suggestion = suggestSize({
    length: parseMeasurement(inputs.length.value),
    weight: parseMeasurement(inputs.weight.value),
    age: parseMeasurement(inputs.age.value),
    chart: chart.value,
    lengthPercentile: lengthPercentile.value ? Number(lengthPercentile.value) : null,
    weightPercentile: weightPercentile.value ? Number(weightPercentile.value) : null,
  });
  renderSuggestion();
  if (suggestion.field) inputs[suggestion.field].focus();
});

if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

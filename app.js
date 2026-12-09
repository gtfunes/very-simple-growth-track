import { suggestSize } from './sizing.mjs';

const form = document.querySelector('#size-form');
const lengthInput = document.querySelector('#length');
const ageInput = document.querySelector('#age');
const feedback = document.querySelector('#feedback');
const result = document.querySelector('#result');

function readInput(input) {
  if (input.validity.badInput) return NaN;
  return input.value === '' ? null : input.valueAsNumber;
}

function clearOutput() {
  feedback.replaceChildren();
  result.replaceChildren();
  lengthInput.removeAttribute('aria-invalid');
  ageInput.removeAttribute('aria-invalid');
}

form.addEventListener('input', clearOutput);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearOutput();
  const suggestion = suggestSize(readInput(lengthInput), readInput(ageInput));

  if (suggestion.error) {
    feedback.textContent = suggestion.error;
    if (suggestion.field) {
      const field = suggestion.field === 'length' ? lengthInput : ageInput;
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
    return;
  }

  const size = document.createElement('strong');
  size.textContent = `EU ${suggestion.size}`;
  const detail = document.createElement('span');
  detail.textContent = suggestion.basis === 'length' ? 'Based on length' : 'Estimated from age';
  result.append(size, detail);
});

if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

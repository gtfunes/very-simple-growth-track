import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { chooseLanguage, parseMeasurement, translations } from '../language.mjs';

test('uses the first supported browser preference and falls back to English', () => {
  assert.equal(chooseLanguage(['es-ES', 'en-US']), 'es');
  assert.equal(chooseLanguage(['en-GB', 'es']), 'en');
  assert.equal(chooseLanguage(['fr', 'es-AR']), 'es');
  assert.equal(chooseLanguage(['fr', 'de']), 'en');
});

test('a saved supported choice overrides the browser language', () => {
  assert.equal(chooseLanguage(['es-ES'], 'en'), 'en');
  assert.equal(chooseLanguage(['en-US'], 'es'), 'es');
  assert.equal(chooseLanguage(['es-ES'], 'fr'), 'es');
});

test('both languages cover the form and result messages', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const [, key] of html.matchAll(/data-i18n="([^"]+)"/g)) {
    assert.ok(translations.en[key], `Missing English text for ${key}`);
    assert.ok(translations.es[key], `Missing Spanish text for ${key}`);
  }
  assert.deepEqual(Object.keys(translations.en), Object.keys(translations.es));
  assert.deepEqual(Object.keys(translations.en.basis), Object.keys(translations.es.basis));
});

test('accepts a decimal comma or point and distinguishes empty from invalid', () => {
  assert.equal(parseMeasurement('8,5'), 8.5);
  assert.equal(parseMeasurement(' 8.5 '), 8.5);
  assert.equal(parseMeasurement('0'), 0);
  assert.equal(parseMeasurement(' '), null);
  assert.ok(Number.isNaN(parseMeasurement('8,5.2')));
});

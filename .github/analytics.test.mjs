import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const analytics = readFileSync(new URL('../analytics.js', import.meta.url), 'utf8');
const productionUrl = 'https://size.gtfunes.com/?example=discarded#fragment';

function loadTag(url = productionUrl, navigator = {}) {
  const scripts = [];
  const window = {
    location: new URL(url),
    addEventListener(event, callback) {
      assert.equal(event, 'load');
      this.onLoad = callback;
    },
    requestIdleCallback(callback) {
      this.onIdle = callback;
    },
  };
  const document = {
    readyState: 'interactive',
    createElement(tag) {
      assert.equal(tag, 'script');
      return {};
    },
    head: { append: (script) => scripts.push(script) },
  };
  runInNewContext(analytics, { window, document, navigator });
  assert.equal(scripts.length, 0);
  window.onLoad?.();
  assert.equal(scripts.length, 0);
  window.onIdle?.();
  return { scripts, queue: window.dataLayer };
}

test('skips analytics on previews and when the browser sends a privacy signal', () => {
  assert.deepEqual(loadTag('http://127.0.0.1:5173/').scripts, []);
  assert.deepEqual(loadTag('https://gtfunes.github.io/very-simple-growth-track/').scripts, []);
  assert.deepEqual(loadTag(productionUrl, { doNotTrack: '1' }).scripts, []);
  assert.deepEqual(loadTag(productionUrl, { globalPrivacyControl: true }).scripts, []);
});

test('queues the production GA config after load without form data or URL parameters', () => {
  const { scripts, queue } = loadTag();
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-W3YTKEV4NL');
  const commands = Array.from(queue, (args) => args[0]);
  assert.deepEqual(commands, ['consent', 'js', 'config']);
  const [, id, config] = queue[2];
  assert.equal(id, 'G-W3YTKEV4NL');
  assert.equal(config.page_location, 'https://size.gtfunes.com/');
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.allow_ad_personalization_signals, false);
  assert.equal(queue[0][2].ad_storage, 'denied');
});

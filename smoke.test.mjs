import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const page = readFileSync(new URL('dist/index.html', import.meta.url), 'utf8');
test('public build starts with no configured due date or private endpoint', () => {
  assert.match(page, /const dueDefault = '';/);
  assert.doesNotMatch(page, /(?:[a-z0-9-]+\.){2}ts\.net|rtsp:\/\/|\/api\/family|<script\s+src=/i);
});
function render(hash, saved = {}) {
  const main = { addEventListener() {}, querySelectorAll() { return []; }, innerHTML:'' };
  const sync = {};
  const context = {
    document: { querySelector(s) { return s === '#main' ? main : sync; }, querySelectorAll() { return []; } },
    window: { addEventListener() {} }, location: { hash, protocol:'https:' },
    localStorage: { getItem(k) { return saved[k] ?? null; }, setItem() {} },
    URL,
  };
  runInNewContext([...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n'), context);
  return main.innerHTML;
}
test('first screen is camera configuration with no active stream by default', () => {
  const html = render('');
  assert.match(html, /<h1>아기방<\/h1>/);
  assert.doesNotMatch(html, /class="camera-open"/);
});
test('guide works without a stored due date or a network connection', () => {
  assert.match(render('#home'), /미설정/);
  assert.match(render('#supplies'), /출산 준비물/);
});


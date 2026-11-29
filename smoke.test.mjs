import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const page = readFileSync(new URL('dist/index.html', import.meta.url), 'utf8');
test('inline content has normalized line endings for browser integrity checks', () => assert.doesNotMatch(page, /\r/));
test('public build contains only a same-origin exit link, never a video embed or family backend', () => {
  assert.match(page, /href="\/baby-room" rel="noreferrer">아기방 보기/);
  assert.doesNotMatch(page, /(?:[a-z0-9-]+\.){2}ts\.net|rtsp:\/\/|\/api\/family|<iframe|<video|<script\s+src=|#family|camera-settings|profile\.|backup-file|\bfetch\(/i);
});
function render(hash, saved = {}) {
  const main = { addEventListener() {}, querySelectorAll() { return []; }, innerHTML:'' };
  const sync = {};
  const context = {
    document: { querySelector(s) { return s === '#main' ? main : sync; }, querySelectorAll() { return []; } },
    window: { addEventListener() {} }, location: { hash },
    localStorage: { getItem(k) { assert.equal(k,'dsoom-public-checklist-v1'); return JSON.stringify(saved); }, setItem() {} },
    URL,
  };
  runInNewContext([...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n'), context);
  return main.innerHTML;
}
test('the public home defaults to the stage guide and old private hashes do not expose private features', () => {
  assert.match(render(''), /성장 단계별 안내/);
  assert.doesNotMatch(render(''), /href=.?#family/);
  assert.equal(render('#family'), render(''));
  assert.equal(render('#camera'), render(''));
});
test('public menu panels render independently of the home PC', () => {
  assert.match(render('#supplies'), /출산 준비물/);
  assert.match(render('#compare'), /나라별 양육·교육 비교/);
  assert.match(render('#home/early'), /0[~–]3개월/);
});

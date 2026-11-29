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
test('name garden is a main navigation link to the existing site', () => {
  const nav = page.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
  assert.ok(nav.includes("<a href=\"https://name.dsoom.com/\" rel=\"noreferrer\">이름 짓기</a>"));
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

test('country evidence preserves missing values, units and separate milestones', () => {
 const html = render('#compare');
 for (const label of ['만 3~5세 유아교육·초등교육 등록률','만 5세 공통검사 결과','15세 결과도 보기','2024년','OECD IELS','P25·P50·P75']) assert.ok(html.includes(label),label);
 assert.match(html, /<th scope="row">한국<\/th>[^\n]*?96%/);
 assert.match(html, /<th scope="row">한국<\/th><td><span[^>]*>기초 문해<\/span><span>544점<\/span>/);
 assert.match(html, /<th scope="row">싱가포르<\/th><td><span[^>]*>만 3세 유아교육<\/span><span>—<\/span>/);
 const topic = render('#compare/english');
 assert.match(topic,/81\.2%/);
 assert.doesNotMatch(topic,/id="iels-evidence"/);
});
test('all six topic pages show sourced comparisons and state their limits', () => {
 const expected = {talk:'d=0.78',play:'g=0.93',math:'g=0.24',english:'154.5만 원',limits:'72명',money:'12점'};
 for(const [id,term] of Object.entries(expected)){
  const html=render('#compare/'+id);
  assert.ok(html.includes(term),id);
  assert.ok(html.includes('출처 원문'),id);
  assert.ok(!html.includes('집단별 수치는 아직 확보하지 못했습니다'),id);
 }
 assert.match(render('#compare/english'),/17\.0%/);
 assert.match(render('#compare/money'),/15세/);
});

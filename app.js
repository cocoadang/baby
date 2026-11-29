(function app(){
const main = document.querySelector('#main');
const sync = document.querySelector('#sync');
const localKey = 'dsoom-public-checklist-v1';
const won = new Intl.NumberFormat('ko-KR', { style:'currency', currency:'KRW' });
const value = (key, fallback = '') => state[key] ?? fallback;
const esc = (v) => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source = (url, label = '원문 보기') => url ? `<a class="source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>` : '';
let state = {};
let filter = '전체';
let country = '전체';

function head(title, description) {
  return `<div class="pagehead"><h1>${title}</h1><p>${description}</p></div>`;
}
function taskCard([id,title,desc,route,url]) {
  const key = `task.${id}`;
  const status = value(`${key}.status`,'todo');
  const owner = value(`${key}.owner`);
  const owners = [['','담당 미정'],['아빠','아빠'],['엄마','엄마'],['함께','함께']];
  return `<article class="task ${status === 'done' ? 'done' : ''}">
  <input type="checkbox" aria-label="${esc(title)} 완료" data-key="${key}.status" ${status === 'done' ? 'checked' : ''}>
  <div><h3>${title}</h3><p>${desc}</p><div class="actions">
  <select aria-label="${esc(title)} 담당자" data-key="${key}.owner">${owners.map(([v,l])=>`<option value="${v}" ${owner===v?'selected':''}>${l}</option>`).join('')}</select>
  <button class="button ghost" data-task="${id}" data-status="${status === 'later' ? 'todo' : 'later'}" ${status === 'done' ? 'hidden' : ''}>${status === 'later' ? '다시 할 일로' : '미루기'}</button>
  ${route && route !== 'family' ? `<a class="button ghost" href="#${route}">자세히</a>` : ''}${source(url)}</div></div></article>`;
}
function home(sub) {
  const chosen = stages.find(s=>s[0] === sub) || stages[0];
  const [,label,tasks] = chosen;
  const active = tasks.filter(([id])=>value(`task.${id}.status`,'todo') === 'todo');
  const kept = tasks.filter(([id])=>value(`task.${id}.status`,'todo') !== 'todo');
  const next = stages[stages.indexOf(chosen)+1];
  return `<section class="hero"><div><div class="meta">성장 단계별 안내</div><h1>${label}</h1><p>지금 필요한 준비를 체크리스트로 챙겨보세요.</p></div></section>
  <div class="grid"><div class="stack"><section><div class="section-head"><h2>지금 할 일</h2><span class="meta">${tasks.filter(([id])=>value(`task.${id}.status`) === 'done').length} / ${tasks.length} 완료</span></div>
  <div class="stack">${active.slice(0,3).map(taskCard).join('') || '<div class="empty">지금 할 일이 없습니다.</div>'}</div></section>
  ${active.length > 3 ? `<section><h2>곧 준비할 일</h2><div class="stack">${active.slice(3).map(taskCard).join('')}</div></section>` : ''}
  ${kept.length ? `<details class="panel" open><summary>완료하거나 미룬 일 · ${kept.length}개</summary><div class="stack">${kept.map(taskCard).join('')}</div></details>` : ''}
  ${next ? `<section class="panel"><h2>다음 시기</h2><p><a href="#home/${next[0]}">${next[1]}</a> · ${next[2][0][1]}</p></section>` : ''}</div>
  <aside class="stack"><section class="panel"><h2>성장 일정</h2><ul class="timeline">${stages.map(([key,name])=>`<li><a href="#home/${key}" ${key===chosen[0]?'aria-current="step"':''}>${name}</a></li>`).join('')}</ul></section>
</aside></div>`;
}
function item(s) {
  const [id,title,category,unit,initial,when,desc,url] = s;
  const key = `item.${id}`;
  const target = Number(value(`${key}.target`,initial)), owned = Number(value(`${key}.owned`,0));
  const gift = Number(value(`${key}.gift`,0)), loan = Number(value(`${key}.loan`,0));
  const price = Number(value(`${key}.price`,0)), left = Math.max(0,target-owned-gift-loan);
  return {id,title,category,unit,initial,when,desc,url,key,target,owned,gift,loan,price,left};
}
function number(label,key,num,max=10000) {
  return `<label>${label}<input type="number" min="0" max="${max}" step="1" data-key="${key}" value="${num}"></label>`;
}
function productCompare() {
  const fields = [['name','후보 이름'],['use','신생아 사용 조건'],['size','접은 크기 또는 장착 조건'],['weight','무게'],['fit','사용 차량 장착 확인'],['price','가격']];
  return `<section class="panel"><h2>유모차·카시트 후보 비교</h2><p class="help">품목별로 후보 두 개를 기록할 수 있습니다.</p>
  ${[['stroller','유모차'],['seat','카시트']].map(([id,title])=>`<details><summary>${title}</summary><div class="tablewrap"><table>
  <thead><tr><th scope="col">확인 항목</th><th scope="col">후보 A</th><th scope="col">후보 B</th></tr></thead><tbody>${fields.map(([f,label])=>`<tr><th scope="row">${label}</th>${['a','b'].map(c=>{const k=`option.${id}-${c}-${f}`;return `<td><input aria-label="${title} 후보 ${c.toUpperCase()} ${label}" data-key="${k}" maxlength="120" value="${esc(value(k))}"></td>`}).join('')}</tr>`).join('')}</tbody></table></div></details>`).join('')}</section>`;
}
function supplyPage() {
  const items = supplies.map(item);
  const remaining = items.filter(s=>s.left > 0);
  return head('출산 준비물','귀가 전에 살 것과 사용 계획이 정해지면 살 것을 확인하세요.') + `
  <div class="statbar"><span>구매 수량이 남은 품목 <strong>${remaining.length}개</strong></span><span>남은 예상 비용 <strong>${won.format(remaining.reduce((sum,s)=>sum+s.left*s.price,0))}</strong></span><span class="meta">가격 미입력 ${remaining.filter(s=>!s.price).length}개</span></div>
  <div class="grid"><div class="stack">${items.map(s=>`<details class="supply" data-item="${s.id}"><summary>${s.title}
  <span class="meta">${s.target ? `남은 수량 ${s.left}${s.unit}` : '필요할 때 결정'}</span></summary>
  <p><span class="badge">${s.category}</span> ${s.when}</p><p>${s.desc}</p>
  <p class="meta">국내 가정의 실제 구매 수량 중위값 · 확인 자료 없음</p>${source(s.url,'준비 기준 원문')}
  <div class="fields">${number('우리 집 목표',`${s.key}.target`,s.target)}${number('보유·구매 완료',`${s.key}.owned`,s.owned)}${number('받은 선물',`${s.key}.gift`,s.gift)}${number('대여 확보',`${s.key}.loan`,s.loan)}${number('개당 예상 가격(원)',`${s.key}.price`,s.price,10000000)}</div></details>`).join('')}</div>
  <aside class="stack">${productCompare()}<section class="panel"><h2>국내 지출 통계</h2><p>육아정책연구소 조사에서는 기기·집기와 소모품 등 범주별 지출을 참고할 수 있습니다.</p>${source('https://repo.kicce.re.kr/bitstream/2019.oak/5822/2/GR2404.pdf')}</section></aside></div>`;
}
function caseCard([nation,id,title,desc,url]) {
  return `<article class="tile"><span class="badge">${nation}</span><h3>${title}</h3><p>${desc}</p>${source(url)}</article>`;
}
function comparePage(sub){
  const t = topics.find(k=>k[0]===sub);
  if(t){
    const [id,area,age,title,intro]=t;
    const selected = cases.filter(row=>row[1]===id);
    return `<a href="#compare">비교 목록</a>`+head(title,intro)+`<div class="grid"><div class="stack">
    <section class="panel"><span class="badge">${area} · ${age}</span><h2>얼마나 흔한가</h2>
    ${id==='english'?`<p>한국 2024년 시험조사에서 만 5세 전체 사교육 참여율은 <strong>81.2%</strong>였습니다. 반일제 영어학원 참여율과 주당 이용시간 중위값은 이 수치로 알 수 없습니다.</p>${source('https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=105780&lev=0&m=020','교육부 원문')}`:'<p>동일 연령·정의로 비교할 참여율과 시간 분포는 확보 자료가 없습니다.</p>'}</section>
    ${selected.length?`<section><div class="section-head"><h2>현장 사례</h2></div><div class="cards">${selected.map(caseCard).join('')}</div></section>`:''}
    <section><div class="section-head"><h2>연구와 권고</h2></div><div class="stack">${research[id].map(([kind,name,desc,url])=>`<article class="tile"><span class="badge">${kind}</span><h3>${name}</h3><p>${desc}</p>${source(url)}</article>`).join('')}</div></section></div>
    <aside class="stack"><section class="panel"><h2>결과 집단 비교</h2><p>같은 나이와 같은 지표에서 상위 25% · 가운데 50% · 하위 25%를 비교합니다.</p><p class="empty">이 질문에 연결된 집단별 수치는 아직 확보하지 못했습니다.</p>${source('https://www.oecd.org/en/publications/early-learning-and-child-well-being_3990407f-en.html','OECD 5세 국제 비교 자료')}${source('https://repo.kicce.re.kr/handle/2019.oak/5817','한국아동패널 연구')}</section>
    <section class="panel"><h2>우리 집 결정</h2><label class="rule">이 질문에 대한 메모<textarea maxlength="900" data-key="rule.topic-${id}">${esc(value(`rule.topic-${id}`))}</textarea></label></section></aside></div>`;
  }
  const groupSummary = '<section class="panel"><h2>5세 공통검사에서 관찰된 차이</h2><p>OECD IELS에서 가정의 사회경제적 여건에 따른 초기 언어 격차는 잉글랜드와 미국이 비슷했고, 에스토니아는 더 작았습니다. 초기 수리 격차는 잉글랜드가 미국보다 작았습니다. 이 사례의 집단 기준은 가정 여건입니다.</p>' + source('https://www.oecd.org/en/publications/early-learning-and-child-well-being-in-england_c235abf9-en/full-report/children-s-emergent-literacy-and-emergent-numeracy-outcomes-in-england_ea805a03.html','OECD 공통검사 결과')+'</section>';
  const groups = ['전체','생활과 관계','배움과 교육','돈과 선택'];
  const nations = ['전체',...cases.map(row=>row[0])];
  return head('나라별 양육·교육 비교','지금 고민하는 질문으로 들어가거나, 나라별 교실 사례를 살펴보세요.')+
  `<section><h2 class="section-head">질문으로 보기</h2><div class="filters" aria-label="주제">${groups.map(g=>`<button class="chip ${g===filter?'active':''}" aria-pressed="${g===filter}" data-filter="${g}">${g}</button>`).join('')}</div>
  <div class="cards">${topics.filter(t=>filter==='전체'||filter===t[1]).map(([id,area,age,title,intro])=>`<article class="tile"><span class="badge">${area} · ${age}</span><br><a class="title" href="#compare/${id}">${title}</a><p>${intro}</p></article>`).join('')}</div></section>
  <section class="pagehead"><h2 class="section-head">나라별 현장 사례</h2><div class="filters" aria-label="국가">${nations.map(n=>`<button class="chip ${n===country?'active':''}" aria-pressed="${n===country}" data-country="${n}">${n}</button>`).join('')}</div>
  <div class="cards">${cases.filter(row=>country==='전체'||row[0]===country).map(caseCard).join('')}</div></section>` + groupSummary;
}
function render() {
  const [page,sub] = (location.hash.slice(1) || 'home').split('/');
  const present = ({supplies:supplyPage,compare:comparePage,home})[page] || home;
  const currentHref = '#'+(present===home?'home':page);
  for(const link of document.querySelectorAll('nav a')) {
    if(link.getAttribute('href')===currentHref) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  const opened = new Set([...main.querySelectorAll('details[open][data-item]')].map(d=>d.dataset.item));
  main.innerHTML = present(sub);
  for(const detail of main.querySelectorAll('details[data-item]')) detail.open = opened.has(detail.dataset.item);
}
function save(key, newValue, {refresh = false} = {}) {
  state[key] = newValue;
  if (refresh) render();
  try { localStorage.setItem(localKey, JSON.stringify(state)); sync.textContent = '이 브라우저에 저장됨'; }
  catch { sync.textContent = '이 브라우저에서 저장할 수 없음'; }
}
function load() {
  try { const saved = JSON.parse(localStorage.getItem(localKey) || '{}'); state = Object.fromEntries(Object.entries(saved).filter(([key]) => /^(task|item)\./.test(key))); } catch { state = {}; }
  sync.textContent = '이 브라우저에 저장';
  render();
}
main.addEventListener('change', event=>{
  const el=event.target;
  const key=el.dataset.key;
  if(!key) return;
  const next=el.type==='checkbox'?(el.checked?'done':'todo'):
      el.type==='number'?Math.min(Number(el.max),Math.max(0,Math.floor(Number(el.value)||0))):el.value;
  save(key,next,{refresh:el.type==='checkbox'||el.type==='number'});
});
main.addEventListener('click',event=>{
  const el=event.target.closest('button');
  if(!el) return;
  if(el.dataset.task) save(`task.${el.dataset.task}.status`,el.dataset.status,{refresh:true});
  if(el.dataset.filter){filter=el.dataset.filter;render();main.querySelector('[data-filter].active')?.focus();}
  if(el.dataset.country){country=el.dataset.country;render();main.querySelector('[data-country].active')?.focus();}
});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
load();
})();

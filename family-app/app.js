(function app(){
/* CARE MODULE */
const main = document.querySelector('#main');
const sync = document.querySelector('#sync');
const onFile = location.protocol === 'file:' || document.body?.dataset.storage === 'local';
const localKey = 'uri-jip-yangyuk-v1';
const won = new Intl.NumberFormat('ko-KR', { style:'currency', currency:'KRW' });
const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const day = (s) => Date.parse(s + 'T00:00:00Z') / 86400000;
const dueDefault = '';
const value = (key, fallback = '') => state[key] ?? fallback;
const esc = (v) => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source = (url, label = '원문 보기') => url ? `<a class="source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>` : '';
let state = {};
let pending = 0;
let failed = false;
let writeQueue = Promise.resolve();
let loaded = false;
let filter = '전체';
let country = '전체';

function ageAt(birth, current) {
  const [by,bm,bd] = birth.split('-').map(Number);
  const [cy,cm,cd] = current.split('-').map(Number);
  const last = new Date(Date.UTC(cy, cm, 0)).getUTCDate();
  return Math.max(0, (cy-by)*12 + cm-bm - Number(cd < Math.min(bd,last)));
}
function lifecycle() {
  const date = today(), birth = value('profile.birth'), due = value('profile.due',dueDefault) || dueDefault;
  const distance = day(due) - day(date);
    if (!due) return { key:'prenatal', count:'미설정', date:'', caption:'출산 예정일' };
  if (!birth || day(birth) > day(date)) {
    return { key:'prenatal', count:distance > 0 ? `D−${distance}` : distance === 0 ? 'D-day' : `D+${-distance}`, date:due, caption:'출산 예정일' };
  }
  const age = ageAt(birth,date);
  const key = age <= 3 ? 'early' : age <= 6 ? 'middle' : age < 12 ? 'late' : age < 36 ? 'toddler' : age < 72 ? 'preschool' : 'schoolage';
  return { key, count:age < 24 ? `${age}개월` : `만 ${Math.floor(age/12)}세`, date:birth, caption:'출생일' };
}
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
  ${route ? `<a class="button ghost" href="#${route}">자세히</a>` : ''}${source(url)}</div></div></article>`;
}
function home(sub) {
  const current = lifecycle();
  const chosen = stages.find(s=>s[0] === sub) || stages.find(s=>s[0] === current.key);
  const [,label,tasks] = chosen;
  const active = tasks.filter(([id])=>value(`task.${id}.status`,'todo') === 'todo');
  const kept = tasks.filter(([id])=>value(`task.${id}.status`,'todo') !== 'todo');
  const next = stages[stages.indexOf(chosen)+1];
  const events = [['back','복직 예정일'],['care','어린이집 희망 입소일']]
    .map(([key,label]) => [value(`profile.${key}`),label]).filter(([date])=>date).sort(([a],[b])=>a.localeCompare(b));
  return `<section class="hero"><div><div class="meta">${current.caption} ${current.date.replaceAll('-','.')}</div><h1>${label}</h1>
  <p>${sub && chosen[0] !== current.key ? '미리 보는 성장 단계' : '지금 필요한 준비를 두 분이 함께 챙기세요.'}</p></div>
  <div class="count"><strong>${current.count}</strong><span>${current.key === 'prenatal' ? '예정일까지' : '현재 나이'}</span></div></section>
  <div class="grid"><div class="stack"><section><div class="section-head"><h2>지금 할 일</h2><span class="meta">${tasks.filter(([id])=>value(`task.${id}.status`) === 'done').length} / ${tasks.length} 완료</span></div>
  <div class="stack">${active.slice(0,3).map(taskCard).join('') || '<div class="empty">지금 할 일이 없습니다.</div>'}</div></section>
  ${active.length > 3 ? `<section><h2>곧 준비할 일</h2><div class="stack">${active.slice(3).map(taskCard).join('')}</div></section>` : ''}
  ${kept.length ? `<details class="panel" open><summary>완료하거나 미룬 일 · ${kept.length}개</summary><div class="stack">${kept.map(taskCard).join('')}</div></details>` : ''}
  ${next ? `<section class="panel"><h2>다음 시기</h2><p><a href="#home/${next[0]}">${next[1]}</a> · ${next[2][0][1]}</p></section>` : ''}</div>
  <aside class="stack"><section class="panel"><h2>성장 일정</h2><ul class="timeline">${stages.map(([key,name])=>`<li><a href="#home/${key}" ${key===chosen[0]?'aria-current="step"':''}>${name}${key===current.key?' · 현재':''}</a></li>`).join('')}</ul></section>
  <section class="panel"><h2>가족 일정</h2>${events.map(([date,label])=>`<p><strong>${label}</strong> ${esc(date)}</p>`).join('') || '<p class="help">복직과 어린이집 희망 입소일을 기록할 수 있습니다.</p>'}<a href="#family">일정 수정</a></section></aside></div>`;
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
  const fields = [['name','후보 이름'],['use','신생아 사용 조건'],['size','접은 크기 또는 장착 조건'],['weight','무게'],['fit','차량 실물 확인'],['price','가격']];
  return `<section class="panel"><h2>유모차·카시트 후보 비교</h2><p class="help">품목별로 후보 두 개를 기록할 수 있습니다.</p>
  ${[['stroller','유모차'],['seat','카시트']].map(([id,title])=>`<details><summary>${title}</summary><div class="tablewrap"><table>
  <thead><tr><th scope="col">확인 항목</th><th scope="col">후보 A</th><th scope="col">후보 B</th></tr></thead><tbody>${fields.map(([f,label])=>`<tr><th scope="row">${label}</th>${['a','b'].map(c=>{const k=`option.${id}-${c}-${f}`;return `<td><input aria-label="${title} 후보 ${c.toUpperCase()} ${label}" data-key="${k}" maxlength="120" value="${esc(value(k))}"></td>`}).join('')}</tr>`).join('')}</tbody></table></div></details>`).join('')}</section>`;
}
function supplyPage() {
  const items = supplies.map(item);
  const remaining = items.filter(s=>s.left > 0);
  return head('출산 준비물','귀가 전에 살 것과 사용 계획이 정해지면 살 것을 확인하세요.') + `
  <p><a href="#glossary">준비물과 함께 보는 육아 용어</a></p>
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
function localBackup() {
  if (!onFile) return '';
  return '<section class="panel"><h2>가족 기록 옮기기</h2><p class="help">이 버전은 기록을 현재 브라우저에 저장합니다. 다른 기기로 옮길 때는 백업 파일을 사용하세요.</p><div class="actions"><button class="button ghost" data-backup="export">기록 백업 받기</button><button class="button ghost" data-backup="import">백업에서 가져오기</button><input type="file" accept=".json,application/json" id="backup-file" aria-label="가족 기록 백업 파일" hidden></div></section>';
}
async function restoreBackup(input) {
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  const keyPattern = /^(?:profile\.(?:due|birth|back|care)|task\.[a-z0-9-]+\.(?:status|owner)|item\.[a-z0-9-]+\.(?:target|owned|gift|loan|price)|rule\.[a-z0-9-]+|option\.[a-z0-9-]+)$/;
  try {
    if (file.size > 262144) throw Error('size');
    const backup = JSON.parse(await file.text());
    if (backup.format !== localKey || !backup.records || typeof backup.records !== 'object' || Array.isArray(backup.records)) throw Error('format');
    const next = { ...state };
    for (const [key, datum] of Object.entries(backup.records)) {
      if (!keyPattern.test(key)) throw Error('key');
      if (key.startsWith('item.')) {
        const max = key.endsWith('.price') ? 10000000 : 10000;
        if (!Number.isInteger(datum) || datum < 0 || datum > max) throw Error('number');
      } else if (typeof datum !== 'string' || datum.length > 900 || (key.startsWith('profile.') && datum && (!/^\d{4}-\d{2}-\d{2}$/.test(datum) || !Number.isFinite(day(datum))))) throw Error('value');
      next[key] = datum;
    }
    if (!window.confirm('백업에 있는 항목을 현재 기록에 덮어쓸까요?')) return;
    localStorage.setItem(localKey,JSON.stringify(next));
    state = next;
    render();
    sync.textContent = '백업에서 가져왔습니다.';
  } catch { sync.textContent = '가져올 수 없는 백업 파일입니다.'; }
}
function exportBackup() {
  const blob = new Blob([JSON.stringify({format:localKey,records:state},null,2)],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'yangyuk-backup.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}
function familyPage(){
  const dates = [['due','출산예정일',dueDefault],['birth','실제 출생일',''],['back','복직 예정일',''],['care','어린이집 희망 입소일','']];
  return head('우리 집 기준','가족 일정과 두 분이 합의한 원칙을 기록하세요.')+
  `<div class="grid"><div class="stack">${principles.map(([id,title,sample])=>`<section class="panel"><h2>${title}</h2><label class="rule">우리 집 원칙<textarea rows="3" maxlength="900" data-key="rule.${id}" placeholder="${esc(sample)}">${esc(value(`rule.${id}`))}</textarea></label><p class="help">예시 · ${sample}</p></section>`).join('')}</div>
  <aside class="panel profile"><h2>가족 일정</h2><div class="fields">${dates.map(([id,title,fallback])=>`<label>${title}<input type="date" data-key="profile.${id}" value="${esc(value(`profile.${id}`,fallback))}" ${id==='birth'?`max="${today()}"`:''}></label>`).join('')}</div><p class="help">예정일은 출산 준비에, 실제 출생일은 월령 계산에 사용합니다.</p></aside></div>${localBackup()}`;
}
const cameraAddressKey = 'uri-jip-yangyuk-camera-origin';

function cameraOrigin(input) {
  const url = new URL(input.trim());
  const local = ['localhost', '127.0.0.1'].includes(url.hostname);
  const vpn = url.hostname.endsWith('.ts.net') && url.protocol === 'https:';
  if ((local && !['http:', 'https:'].includes(url.protocol)) || (!local && !vpn) ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('Invalid camera address');
  }
  return url.origin;
}

const glossaryText = text => text.normalize('NFKC').toLowerCase().replace(/[\s·_-]+/g, '');
function glossaryResults(query) {
  const key = glossaryText(query);
  const entries = glossary.filter(([title, aliases]) =>
    [title, ...aliases].some(entry => glossaryText(entry).includes(key)));
  return entries.length ? entries.map(([title, aliases, time, meaning, check, url]) => `
    <article class="panel">
      <h2>${esc(title)}</h2>
      <p class="meta">${esc(time)} · ${esc(aliases.join(', '))}</p>
      <p>${esc(meaning)}</p>
      <p><strong>확인할 점</strong> ${esc(check)}</p>
      ${source(url, '관련 지침 보기')}
    </article>`).join('') : '<p class="panel">검색 결과가 없어요. 다른 이름으로 검색해 보세요.</p>';
}

function glossaryPage(sub = '') {
  const query = sub === 'sleep' ? '옆잠' : '';
  return head('육아 용어','출산 준비와 신생아 돌봄에서 자주 마주치는 말을 찾아보세요.') + `
    <section class="panel fields"><label>용어 검색<input id="glossary-search" type="search" value="${query}" placeholder="예: 옆방쿠, 속싸개, 터미타임"></label></section>
    <div id="glossary-results" class="stack" aria-live="polite">${glossaryResults(query)}</div>`;
}

main.addEventListener('input', event => {
  if (event.target.id === 'glossary-search') {
    main.querySelector('#glossary-results').innerHTML = glossaryResults(event.target.value);
  }
});

function cameraPage() {
  let address = '';
  try { address = cameraOrigin(localStorage.getItem(cameraAddressKey) || ''); } catch {}
  const viewer = address && address + '/stream.html?src=babyroom&mode=webrtc,mse';
  const isLocal = address.startsWith('http://127.0.0.1:') || address.startsWith('http://localhost:');
  return head('아기방', '집 노트북에서 중계하는 실시간 영상을 확인하세요.') +
    `<section class="panel camera-panel">
      <p class="help" role="status" id="camera-status">${address ? '재생 주소가 등록됐어요. 연결 상태는 영상 화면에서 확인할 수 있어요.' : '재생 주소를 등록하면 영상 열기 버튼이 나타나요.'}</p>
      ${viewer ? `<p><a class="camera-open" href="${esc(viewer)}" target="_blank" rel="noopener noreferrer">실시간 영상 열기</a></p>` : ''}
      ${isLocal ? '<p class="help">이 주소는 중계 프로그램을 실행하는 노트북에서 열 수 있어요.</p>' : ''}
      <details><summary>S26에서 아기방 소리 듣기</summary>
        <p class="help">S21의 RTSP Camera에서 마이크를 허용하고 송출을 켜세요. S26에서 영상을 연 뒤 플레이어의 스피커 아이콘으로 음소거를 해제하세요.</p>
        <p class="help">소리가 안 들리면 노트북 VLC에서도 같은 주소로 재생해 보세요. VLC에서도 조용하면 S21의 마이크 설정부터 확인하세요.</p>
      </details>
      <form id="camera-settings" class="fields">
        <label>영상 중계 주소<input name="address" type="url" maxlength="254" value="${esc(address)}" placeholder="http://127.0.0.1:1984" spellcheck="false" autocomplete="off" required></label>
        <div class="camera-actions"><button type="submit">주소 저장</button>
        ${address ? '<button type="button" data-camera-clear>주소 지우기</button>' : ''}</div>
      </form>
      <p class="help">노트북에서는 로컬 주소를, 휴대폰에서는 가족 VPN의 HTTPS 주소를 입력하세요. 이 설정은 현재 브라우저에만 저장됩니다.</p>
    </section>`;
}

main.addEventListener('submit', event => {
  if (event.target.id !== 'camera-settings') return;
  event.preventDefault();
  const status = main.querySelector('#camera-status');
  let address;
  try { address = cameraOrigin(new FormData(event.target).get('address')); }
  catch { status.textContent = '노트북의 로컬 주소 또는 VPN의 HTTPS 주소만 입력해 주세요.'; return; }
  try { localStorage.setItem(cameraAddressKey, address); }
  catch { status.textContent = '이 브라우저에 주소를 저장할 수 없어요.'; return; }
  render();
  main.querySelector('.camera-open').focus();
});

function render() {
  const [page,sub] = location.hash.slice(1).split('/');
  const present = ({supplies:supplyPage,compare:comparePage,family:familyPage,camera:cameraPage,glossary:glossaryPage,care:carePage,album:albumPage,home:landingPage})[page] || landingPage;
  const currentHref = '#'+(present===landingPage?'home':page);
  for(const link of document.querySelectorAll('nav a')) {
    if(link.getAttribute('href')===currentHref) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  const opened = new Set([...main.querySelectorAll('details[open][data-item]')].map(d=>d.dataset.item));
  main.innerHTML = present(sub);
  mountCareView();
  for(const detail of main.querySelectorAll('details[data-item]')) detail.open = opened.has(detail.dataset.item);
}
async function save(key,newValue,{refresh=false}={}) {
  const before = state[key];
  state[key] = newValue;
  if (refresh) render();
  if(onFile){
    try{localStorage.setItem(localKey,JSON.stringify(state));sync.textContent='이 브라우저에 저장됨'}catch{sync.textContent='이 브라우저에서 저장할 수 없음'}
    return;
  }
  pending++;
  sync.textContent='저장 중';
  writeQueue = writeQueue.then(async () => {
    try {
      const res=await fetch('/api/family',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,value:newValue})});
      if(!res.ok) throw Error('save');
      failed = false;
    }catch{
      failed = true;
      if(state[key]===newValue) {
        if(before===undefined) delete state[key]; else state[key]=before;
        render();
      }
    } finally {
      pending--;
      sync.textContent = failed?'저장 실패 · 다시 입력해 주세요':pending?'저장 중':'가족 공간에 저장됨';
    }
  });
}
async function load(initial = false){
  if(!initial && (pending || main.contains(document.activeElement))) return;
  if(onFile){
    if(initial){try{state=JSON.parse(localStorage.getItem(localKey)||'{}')}catch{};sync.textContent='이 브라우저에 저장';render();}
    return;
  }
  try{
    const res=await fetch('/api/family');
    if(!res.ok) throw Error('load');
    const newState=await res.json();
    if(pending || (!initial && main.contains(document.activeElement))) return;
    const changed=JSON.stringify(newState)!==JSON.stringify(state);
    state=newState;
    if ((initial || changed || !loaded) && main.querySelector('#camera-settings, #glossary-search, [data-care-view]') === null) render();
    loaded=true;
    if(initial || !failed) sync.textContent='가족 공간';
  } catch { if(!loaded){render();sync.textContent='저장소 연결 실패';} }
}
main.addEventListener('change', event=>{
  const el=event.target;
  if (el.id==='backup-file') { restoreBackup(el); return; }
  const key=el.dataset.key;
  if(!key) return;
  if(el.type==='date' && !el.checkValidity()) { el.reportValidity(); return; }
  const next=el.type==='checkbox'?(el.checked?'done':'todo'):
      el.type==='number'?Math.min(Number(el.max),Math.max(0,Math.floor(Number(el.value)||0))):el.value;
  save(key,next,{refresh:el.type==='checkbox'||el.type==='number'});
});
main.addEventListener('click',event=>{
  const el=event.target.closest('button');
  if(!el) return;
  if(el.hasAttribute('data-camera-clear')){
    try { localStorage.removeItem(cameraAddressKey); }
    catch { main.querySelector('#camera-status').textContent = '저장된 주소를 지울 수 없어요.'; return; }
    render();
    main.querySelector('#camera-settings input').focus();
    return;
  }
  if(el.dataset.backup==='export') exportBackup();
  if(el.dataset.backup==='import') main.querySelector('#backup-file').click();
  if(el.dataset.task) save(`task.${el.dataset.task}.status`,el.dataset.status,{refresh:true});
  if(el.dataset.filter){filter=el.dataset.filter;render();main.querySelector('[data-filter].active')?.focus();}
  if(el.dataset.country){country=el.dataset.country;render();main.querySelector('[data-country].active')?.focus();}
});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
window.addEventListener('focus',()=>load());
if(!onFile) setInterval(()=>{if(!document.hidden) load()},15000);
render();
load(true);
})();
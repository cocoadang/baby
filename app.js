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
const countryEvidence = [
 [
  "ece",
  "만 3~5세 유아교육·초등교육 등록률",
  "2024년 · OECD 교육통계",
  [
   "만 3세 유아교육",
   "만 4세 유아교육",
   "만 5세 유아교육",
   "만 5세 초등교육"
  ],
  [
   "%",
   "%",
   "%",
   "%"
  ],
  [
   [
    "한국",
    96,
    97,
    94,
    0
   ],
   [
    "일본",
    90,
    97,
    98,
    0
   ],
   [
    "핀란드",
    87,
    91,
    93,
    0
   ],
   [
    "프랑스",
    100,
    100,
    99,
    1
   ],
   [
    "영국",
    98,
    98,
    0,
    97
   ],
   [
    "에스토니아",
    88,
    91,
    93,
    0
   ],
   [
    "미국*",
    41,
    67,
    86,
    4
   ],
   [
    "싱가포르",
    null,
    null,
    null,
    null
   ],
   [
    "OECD 평균",
    77,
    90,
    86,
    11
   ]
  ],
  "유아교육은 국제분류 ISCED 0 등록률입니다. 그 밖의 보육이나 사교육은 포함하지 않습니다. 영국의 만 5세는 대부분 초등교육으로 분류됩니다. *미국은 ISCED 01을 제외합니다. —는 이 표에 비교값이 없다는 뜻입니다.",
  "OECD Education at a Glance 2026 · 표 B1.2",
  "https://www.oecd.org/en/publications/education-at-a-glance-2026_b4968bbc-en/full-report/how-has-participation-in-early-childhood-education-and-care-evolved-across-age-groups-and-countries_ea5deac7.html"
 ],
 [
  "iels",
  "만 5세 공통검사 결과",
  "2025년 · OECD IELS",
  [
   "기초 문해",
   "기초 수리",
   "실행기능",
   "사회·정서"
  ],
  [
   "점",
   "점",
   "점",
   "점"
  ],
  [
   [
    "한국",
    544,
    547,
    564,
    501
   ],
   [
    "잉글랜드",
    535,
    516,
    503,
    511
   ],
   [
    "네덜란드",
    497,
    489,
    483,
    498
   ],
   [
    "아랍에미리트",
    488,
    496,
    499,
    507
   ],
   [
    "몰타",
    479,
    503,
    493,
    507
   ],
   [
    "벨기에 플란데런",
    483,
    483,
    497,
    497
   ],
   [
    "아제르바이잔 바쿠·숨가이트",
    483,
    520,
    497,
    501
   ],
   [
    "브라질 3개 주",
    502,
    456,
    465,
    481
   ]
  ],
  "참여 지역 평균을 500점으로 맞춘 척도입니다. 실행기능·사회정서는 여러 영역의 종합점수입니다. 한국은 유아교육·보육기관에 다니는 만 5세를 대표합니다. 브라질은 세아라·파라·상파울루 주입니다. 작은 차이는 통계적으로 유의하지 않을 수 있으며, 특정 양육 방식의 효과는 아닙니다.",
  "OECD Building Strong Foundations for Life · 표 3.1·3.2",
  "https://www.oecd.org/en/publications/building-strong-foundations-for-life_02bf8efe-en/full-report/how-five-year-olds-are-faring_4d62c702.html"
 ],
 [
  "pisa",
  "15세 학업 성취 결과",
  "2025년 · OECD PISA · 별도 참고",
  [
   "수학",
   "읽기",
   "과학",
   "높은 성취",
   "기초 미달"
  ],
  [
   "점",
   "점",
   "점",
   "%",
   "%"
  ],
  [
   [
    "한국",
    522,
    501,
    526,
    28.1,
    9.4
   ],
   [
    "일본",
    525,
    503,
    538,
    27.1,
    8.8
   ],
   [
    "핀란드",
    469,
    474,
    504,
    14,
    15.7
   ],
   [
    "프랑스",
    458,
    456,
    483,
    9.8,
    21.3
   ],
   [
    "영국",
    488,
    494,
    511,
    18.2,
    12
   ],
   [
    "에스토니아",
    508,
    499,
    527,
    18,
    7.4
   ],
   [
    "미국*",
    463,
    490,
    502,
    17.8,
    17.5
   ],
   [
    "싱가포르",
    563,
    535,
    560,
    42.3,
    6.8
   ],
   [
    "OECD 평균",
    463,
    461,
    482,
    11.9,
    19.7
   ]
  ],
  "높은 성취는 수학·읽기·과학 중 한 과목 이상 5~6수준, 기초 미달은 세 과목 모두 2수준 미만입니다. 상·하위 25%와는 다른 기준입니다. *미국은 일부 표본 기준 미충족으로 해석에 주의가 필요합니다. 만 5세와 같은 아이를 추적한 결과가 아닙니다.",
  "OECD PISA 2025 · 표 I.1",
  "https://www.oecd.org/en/publications/pisa-2025-results-volume-i_73451bc5-en/full-report/executive-summary_3701b0ef.html"
 ]
];
function evidenceTable([key,title,badge,cols,units,rows,note,label,url]) {
 const fmt=(v,i)=>v===null?'—':((key==='pisa'&&i>=3)?v.toFixed(1):String(v))+units[i];
 return `<section class="panel evidence-panel" aria-labelledby="${key}-evidence"><span class="badge">${badge}</span><h3 id="${key}-evidence">${title}</h3><table class="evidence-table" aria-labelledby="${key}-evidence"><thead><tr><th scope="col">국가·지역</th>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(([place,...values])=>`<tr${place==='한국'?' class="evidence-korea"':''}><th scope="row">${place}</th>${values.map((v,i)=>`<td><span class="evidence-cell-label" aria-hidden="true">${cols[i]}</span><span>${fmt(v,i)}</span></td>`).join('')}</tr>`).join('')}</tbody></table><p class="meta">${note}</p>${source(url,label)}</section>`;
}
function evidenceOverview(){
 return `<section class="stack" aria-label="나라별 공식 통계"><h2 class="section-head">공식 통계로 비교</h2>
 ${evidenceTable(countryEvidence[0])}${evidenceTable(countryEvidence[1])}
 <details class="panel" data-item="country-later"><summary><strong>15세 결과도 보기</strong></summary>${evidenceTable(countryEvidence[2])}</details>
 <details class="panel" data-item="country-method"><summary><strong>자료 출처와 비교 기준</strong></summary>
 <ul><li><strong>얼마나 흔한가:</strong> OECD 기관 등록률은 같은 연령·연도로 비교합니다. 한국 사교육비는 교육부 시험조사를 별도로 봅니다. 전체 사교육 참여율을 반일제 영어학원 참여율로 대신하지 않습니다.</li>
 <li><strong>같은 나라 안에서도 얼마나 다른가:</strong> 평균을 중위값으로 쓰지 않습니다. 같은 방식으로 계산할 수 있는 경우에만 P25·P50·P75(25·50·75백분위)를 표시합니다. 검사 점수로 나눈 집단과 가정 여건으로 나눈 집단은 구분합니다.</li>
 <li><strong>나중에 어떻게 됐는가:</strong> 한국아동패널처럼 같은 아이를 추적한 연구에서만 이후 결과를 연결합니다. 국가 평균이나 교실 사례를 개인의 장기 효과로 해석하지 않습니다.</li></ul>
 ${source('https://www.oecd.org/en/about/projects/international-early-learning-and-child-well-being-study.html','OECD IELS 원자료 안내')}
 ${source('https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=105780&lev=0&m=020','교육부 영유아 사교육 자료')}
 ${source('https://repo.kicce.re.kr/handle/2019.oak/5817','육아정책연구소 한국아동패널')}
 </details></section>`;
}
const topicEvidence = {
 "talk": [
  "PNAS · 무작위 비교 · 2020",
  "부모 코칭을 받은 집단과 받지 않은 집단",
  "생후 6개월부터 영어 사용 가정 71곳을 분석했습니다(코칭 48곳·대조 23곳). 18개월 결과는 70명 기준으로, 코칭 집단이 앞섰습니다.",
  "녹음에서 확인한 말소리 중 단어 비율: 효과크기 d=0.78|부모가 보고한 표현 어휘: d=0.53",
  "효과크기는 표준화한 차이로, 단어 수나 퍼센트가 아닙니다. 모든 가정에서 같은 차이를 보이거나 최적 대화 횟수를 뜻하지 않습니다.",
  "https://ilabs.uw.edu/sites/default/files/2020_ferjanramirez_lytle_kuhl_NAS.pdf"
 ],
 "play": [
  "Child Development · 연구 종합 · 2022",
  "안내가 있는 놀이와 자유놀이",
  "놀이를 그대로 두는 방식과 어른이 목표나 단서를 주는 방식을 비교했습니다.",
  "공간 어휘: 안내가 있는 놀이 쪽 효과크기 g=0.93",
  "이 결과는 공간 어휘에 한정됩니다. 자유놀이 전반이나 특정 국가의 교실 사례가 더 낫다는 뜻은 아닙니다.",
  "https://pubmed.ncbi.nlm.nih.gov/35018635/"
 ],
 "math": [
  "Child Development · 연구 종합 · 2022",
  "안내가 있는 놀이와 직접 가르치기",
  "유아기 수학 관련 평가를 종합했습니다. 아래 숫자는 점수나 정답률이 아닌 표준화한 차이입니다.",
  "기초 수학: g=0.24 (95% 신뢰구간 0.12~0.35, 2개 연구)|도형 이해: g=0.63 (95% 신뢰구간 0.17~1.09, 3개 연구)",
  "두 결과 모두 안내가 있는 놀이에 유리했습니다. 장기 성취나 모든 수학 영역에 같은 효과가 있다는 뜻은 아닙니다.",
  "https://ueaeprints.uea.ac.uk/id/eprint/90660/1/Child_Development_2022_Skene_Can_guidance_during_play_enhance_children_s_learning_and_development_in_educational.pdf"
 ],
 "english": [
  "장기 성과 비교 · 미확인",
  "비용은 확인, 장기 영어 성과는 미확인",
  "교육부 시험조사는 참여와 비용을 조사한 자료입니다. 비용이나 등록률을 영어 실력의 효과로 해석하지 않습니다.",
  "",
  "같은 연령에서 반일제 영어학원에 다닌 집단과 다니지 않은 집단의 장기 성과를 공통 기준으로 비교한 수치는 확인하지 못했습니다.",
  "https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=102822&lev=0&m=020402"
 ],
 "limits": [
  "Journal of Pediatric Nursing · 무작위 비교 · 2023",
  "부모교육, 대화 프로그램, 무개입 비교",
  "만 3~6세 자녀의 부모 72명이 참여했습니다. 긍정적 훈육 교육은 온라인 8회였고, 대조군은 자유 교류 프로그램 또는 무개입으로 나눴습니다.",
  "훈육 교육 집단에서 자녀와의 협력이 늘었고, 부모-자녀 소통과 경청은 교육군과 자유 교류군 모두에서 개선됐습니다.",
  "장난감을 던지는 단일 행동의 변화나 그 순간 어떤 말이 더 효과적인지 비교한 연구는 아닙니다.",
  "https://pubmed.ncbi.nlm.nih.gov/37344344/"
 ],
 "money": [
  "OECD PISA 금융 이해력 · 2022 · 15세",
  "부모와 소비 결정을 이야기하는 빈도",
  "참여 OECD 국가·경제의 평균에서 15세의 자기보고 응답을 비교했습니다.",
  "64%가 주 1~2회 또는 월 1~2회 부모와 자신의 소비 결정을 이야기했습니다.|주간·월간 대화 집단이 거의 또는 전혀 하지 않는 집단보다 금융 이해력 12점 높았습니다(학생 특성 고려 후).",
  "15세의 관찰 자료로, 대화가 점수 차이를 만들었다거나 첫 용돈의 적정 나이를 보여주지는 않습니다.",
  "https://www.oecd.org/en/publications/2024/06/pisa-2022-results-volume-iv_125a58b3/full-report/component-5.html"
 ]
};
function topicResult(id){
 const [badge,title,design,findings,limit,url]=topicEvidence[id];
 return `<section class="panel" aria-labelledby="topic-evidence"><h2 id="topic-evidence">결과 집단 비교</h2><p><span class="badge">${badge}</span></p><h3>${title}</h3><p>${design}</p>${findings?`<ul>${findings.split('|').map(s=>`<li>${s}</li>`).join('')}</ul>`:''}<p class="meta">${limit}</p>${source(url,'출처 원문')}</section>`;
}
function topicFrequency(id){
 if(id==='english')return `<p>2024년 시험조사에서 만 5세 <strong>전체 사교육 참여율은 81.2%</strong>였습니다. 가정양육 유아의 하루 3시간 이상 <strong>전체 반일제 학원 참여율은 17.0%</strong>였습니다. 반일제 영어학원 참여 유아의 월평균 비용은 <strong>154.5만 원</strong>이었습니다.</p><p class="meta">17.0%는 영어학원만의 참여율이 아닙니다. 시험조사로, 국가승인통계는 아닙니다.</p>${source('https://repo.kicce.re.kr/bitstream/2019.oak/5846/4/SP2504.pdf','육아정책연구소 정리 · 25~26쪽')}`;
 if(id==='money')return `<p>참여 OECD 국가·경제에서 15세의 <strong>64%</strong>가 주간 또는 월간으로 부모와 자신의 소비 결정을 이야기했다고 답했습니다. 유아·초등의 첫 용돈 시작 비율은 아닙니다.</p>${source('https://www.oecd.org/en/publications/2024/06/pisa-2022-results-volume-iv_125a58b3/full-report/component-5.html','OECD PISA 금융 이해력 조사')}`;
 return '<p class="meta">이 행동이 같은 연령에서 얼마나 흔한지 보여주는 비교 통계는 확인하지 못했습니다. 아래 연구는 행동의 빈도가 아니라 집단별 결과를 보여줍니다.</p>';
}
function comparePage(sub){
  const t = topics.find(k=>k[0]===sub);
  if(t){
    const [id,area,age,title,intro]=t;
    const selected = cases.filter(row=>row[1]===id);
    return `<a href="#compare">비교 목록</a>`+head(title,intro)+`<div class="grid"><div class="stack">
    <section class="panel"><span class="badge">${area} · ${age}</span><h2>얼마나 흔한가</h2>
    ${topicFrequency(id)}</section>
    ${selected.length?`<section><div class="section-head"><h2>현장 사례</h2></div><div class="cards">${selected.map(caseCard).join('')}</div></section>`:''}
    <section><div class="section-head"><h2>연구와 권고</h2></div><div class="stack">${research[id].map(([kind,name,desc,url])=>`<article class="tile"><span class="badge">${kind}</span><h3>${name}</h3><p>${desc}</p>${source(url)}</article>`).join('')}</div></section></div>
    <aside class="stack">${topicResult(id)}
    <section class="panel"><h2>우리 집 결정</h2><label class="rule">이 질문에 대한 메모<textarea maxlength="900" data-key="rule.topic-${id}">${esc(value(`rule.topic-${id}`))}</textarea></label></section></aside></div>`;
  }
  const groups = ['전체','생활과 관계','배움과 교육','돈과 선택'];
  const nations = ['전체',...cases.map(row=>row[0])];
  return head('나라별 양육·교육 비교','공식 통계로 먼저 비교하고, 궁금한 질문과 교실 사례를 살펴보세요.')+
  evidenceOverview()+`<section class="pagehead"><h2 class="section-head">질문으로 보기</h2><div class="filters" aria-label="주제">${groups.map(g=>`<button class="chip ${g===filter?'active':''}" aria-pressed="${g===filter}" data-filter="${g}">${g}</button>`).join('')}</div>
  <div class="cards">${topics.filter(t=>filter==='전체'||filter===t[1]).map(([id,area,age,title,intro])=>`<article class="tile"><span class="badge">${area} · ${age}</span><br><a class="title" href="#compare/${id}">${title}</a><p>${intro}</p></article>`).join('')}</div></section>
  <section class="pagehead"><h2 class="section-head">나라별 현장 사례</h2><div class="filters" aria-label="국가">${nations.map(n=>`<button class="chip ${n===country?'active':''}" aria-pressed="${n===country}" data-country="${n}">${n}</button>`).join('')}</div>
  <div class="cards">${cases.filter(row=>country==='전체'||row[0]===country).map(caseCard).join('')}</div></section>`;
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

const careTypes = {feed:'수유', sleep:'수면', diaper:'기저귀'};
const careUnits = {feed:'mL', sleep:'분', diaper:''};
const careDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone:'Asia/Seoul', month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'
});
const seoulDay = timestamp => new Intl.DateTimeFormat('en-CA', {
  timeZone:'Asia/Seoul', year:'numeric', month:'2-digit', day:'2-digit'
}).format(timestamp);
const inputTime = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0,16);
let deviceDatabase;

function deviceStore(mode, operation) {
  deviceDatabase ||= new Promise((resolve,reject) => {
    const request = indexedDB.open('uri-jip-yangyuk-care', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('entries', {keyPath:'id'});
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return deviceDatabase.then(db => new Promise((resolve,reject) => {
    const transaction = db.transaction('entries',mode);
    const request = operation(transaction.objectStore('entries'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = transaction.onabort = () => reject(transaction.error);
  }));
}

async function entries(kind, method = 'GET', entry) {
  if (!onFile) {
    const response = await fetch('/api/journal?kind=' + kind, {
      method, cache:'no-store', ...(entry ? {headers:{'Content-Type':'application/json'},body:JSON.stringify(entry)} : {})
    });
    if (!response.ok) throw new Error('journal');
    return response.json();
  }
  if (method === 'PUT') return deviceStore('readwrite', store => store.put(entry));
  if (method === 'DELETE') return deviceStore('readwrite', store => store.delete(entry.id));
  const all = await deviceStore('readonly', store => store.getAll());
  return all.filter(row => row.kind === kind);
}

function landingPage(sub) {
  if (!sub && lifecycle().key !== 'prenatal') return carePage();
  const due = value('profile.due',dueDefault);
  const remaining = day(due) - day(today());
  const gestation = 280 - remaining;
  const week = lifecycle().key === 'prenatal' && Number.isFinite(gestation) && gestation >= 0
    ? `<p class="panel"><strong>임신 ${Math.floor(gestation / 7)}주 ${gestation % 7}일</strong> · 예정일 기준 <a href="#album">초음파 앨범</a></p>`
    : '<p><a href="#album">초음파 앨범</a></p>';
  return week + home(sub);
}

function carePage() {
  return head('오늘 돌봄','수유·수면·기저귀를 기록하고 마지막 시간을 확인하세요.') + `
    <section class="panel" data-care-view="care">
      <p><a href="#camera">아기방 영상</a> · <a href="#home/early">성장 단계</a></p>
      <form class="fields" data-journal-form>
        <label>활동<select name="type"><option value="feed">수유</option><option value="sleep">수면</option><option value="diaper">기저귀</option></select></label>
        <label>일시 (한국 시간)<input name="time" type="datetime-local" value="${inputTime()}" required></label>
        <label data-amount>수유량 (mL)<input name="amount" type="number" min="1" max="1440" step="1"></label>
        <label>기록한 사람<input name="by" maxlength="30" placeholder="예: 엄마, 아빠" required></label>
        <label>메모<input name="note" maxlength="200"></label>
        <button type="submit">기록 저장</button><button type="button" data-journal-cancel hidden>수정 취소</button>
      </form>
      <p class="help" data-journal-status role="status"></p>
      <div data-journal-list>불러오는 중…</div>
    </section>`;
}

function albumPage() {
  return head('초음파 앨범','촬영일과 사진을 등록하세요.') + `
    <section class="panel" data-care-view="photo">
      <form class="fields" data-journal-form>
        <label>촬영일<input name="time" type="date" value="${today()}" required></label>
        <label>초음파 사진<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required></label>
        <label>메모<input name="note" maxlength="200" placeholder="예: 24주 정기 검진"></label>
        <button type="submit">사진 등록</button>
      </form>
      <p class="help">${onFile ? '사진은 현재 브라우저에 저장됩니다.' : '가족 공간에 접근할 수 있는 계정이 사진을 볼 수 있습니다.'}</p>
      <p class="help" data-journal-status role="status"></p>
      <div class="photo-grid" data-journal-list>불러오는 중…</div>
    </section>`;
}

async function photoData(file) {
  if (!file || file.size > 20 * 1024 * 1024) throw new Error('photo');
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1280 / Math.max(image.width,image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    const data = canvas.toDataURL('image/jpeg',0.82);
    if (data.length > 700000) throw new Error('photo');
    return data;
  } finally { image.close(); }
}

function journalRow(row, kind) {
  if (kind === 'photo') {
    const image = onFile ? row.image : '/api/journal?kind=photo&id=' + encodeURIComponent(row.id);
    const picture = (!onFile || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image))
      ? `<a href="${esc(image)}" download="초음파-${esc(seoulDay(row.at))}.jpg"><img src="${esc(image)}" alt="초음파 사진" loading="lazy"></a>` : '';
    return `<article class="panel">${picture}<p>${esc(seoulDay(row.at))} · ${esc(row.note)}</p>
      <button type="button" data-remove="${esc(row.id)}">삭제</button></article>`;
  }
  return `<article class="task"><strong>${careTypes[row.type]}</strong>
    <time datetime="${new Date(row.at).toISOString()}">${careDate.format(row.at)}</time>
    <span>${row.amount ? esc(row.amount + ' ' + careUnits[row.type]) : ''} ${esc(row.by)}</span>
    <p>${esc(row.note)}</p>
    <button type="button" data-edit="${esc(row.id)}">수정</button>
    <button type="button" data-remove="${esc(row.id)}">삭제</button></article>`;
}

function careSummary(rows) {
  const daily = rows.filter(row => seoulDay(row.at) === today());
  return '<h2>오늘 요약</h2><div class="statbar">' + Object.entries(careTypes).map(([type,label]) => {
    const last = rows.find(row => row.type === type);
    const list = daily.filter(row => row.type === type);
    const total = list.reduce((sum,row) => sum + row.amount,0);
    const elapsed = last ? Math.max(0,Math.floor((Date.now() - last.at) / 60000)) : 0;
    const since = elapsed >= 60 ? `${Math.floor(elapsed / 60)}시간 ${elapsed % 60}분 전` : `${elapsed}분 전`;
    return `<span>${label} <strong>${list.length}회</strong>${total ? ' · ' + total + ' ' + careUnits[type] : ''}
      <small>${last ? '마지막 ' + careDate.format(last.at) + ' · ' + since : '기록 없음'}</small></span>`;
  }).join('') + '</div><details><summary>최근 7일 기록</summary>' +
    Array.from({length:7}, (_, index) => {
      const date = seoulDay(Date.now() - index * 86400000);
      const dayRows = rows.filter(row => seoulDay(row.at) === date);
      const counts = Object.entries(careTypes).map(([type,label]) =>
        label + ' ' + dayRows.filter(row => row.type === type).length + '회');
      return `<p><strong>${date}</strong> · ${counts.join(' · ')}</p>`;
    }).join('') + '</details>';
}

function mountCareView() {
  const view = main.querySelector('[data-care-view]');
  if (!view) return;
  const kind = view.dataset.careView;
  const form = view.querySelector('form');
  const status = view.querySelector('[data-journal-status]');
  const list = view.querySelector('[data-journal-list]');
  let rows = [];
  let editing = '';
  let busy = false;
  let refreshId = 0;
  function updateAmount() {
    if (kind !== 'care') return;
    const field = form.elements.amount;
    const type = form.elements.type.value;
    field.parentElement.hidden = type === 'diaper';
    field.parentElement.firstChild.textContent = type === 'sleep' ? '수면 시간 (분)' : '수유량 (mL)';
  }
  function reset() {
    editing = '';
    form.reset();
    form.elements.time.value = kind === 'care' ? inputTime() : today();
    const cancel = form.querySelector('[data-journal-cancel]');
    if (cancel) cancel.hidden = true;
    updateAmount();
  }
  async function refresh() {
    const request = ++refreshId;
    try {
      const loadedRows = await entries(kind);
      if (!view.isConnected || request !== refreshId) return;
      rows = loadedRows.sort((a,b) => b.at - a.at);
      list.innerHTML = (kind === 'care' ? careSummary(rows) : '') +
        (rows.map(row => journalRow(row,kind)).join('') || '<p class="help">아직 등록된 기록이 없어요.</p>');
    } catch { if (request === refreshId) status.textContent = '기록을 불러오지 못했어요.'; }
  }
  form.addEventListener('change',updateAmount);
  form.addEventListener('submit',async event => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(form);
    const time = data.get('time');
    const at = Date.parse((kind === 'photo' ? time + 'T00:00' : time) + '+09:00');
    if (!Number.isFinite(at) || at > Date.now()) { status.textContent = '오늘 또는 이전 날짜와 시간을 선택해 주세요.'; return; }
    const tokens = crypto.getRandomValues(new Uint8Array(16));
    const hex = Array.from(tokens, value => value.toString(16).padStart(2,'0')).join('');
    const id = editing || [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
    const entry = {id,kind,at,note:data.get('note').trim()};
    busy = true;
    try {
      if (kind === 'photo') entry.image = await photoData(data.get('photo'));
      else {
        entry.type = data.get('type');
        entry.by = data.get('by').trim();
        if (!entry.by) { status.textContent = '기록한 사람을 입력해 주세요.'; return; }
        entry.amount = entry.type === 'diaper' ? 0 : Number(data.get('amount') || 0);
      }
      await entries(kind,'PUT',entry);
      status.textContent = '저장했어요.';
      reset();
      await refresh();
    } catch {
      status.textContent = kind === 'photo' ? '저장할 수 없어요. 20MB 이하의 JPG·PNG·WebP 사진을 선택해 다시 시도해 주세요.' : '저장하지 못했어요. 다시 시도해 주세요.';
    } finally { busy = false; }
  });
  view.addEventListener('click',async event => {
    const button = event.target.closest('button');
    if (!button || busy) return;
    if (button.hasAttribute('data-journal-cancel')) { reset(); return; }
    const row = rows.find(item => item.id === (button.dataset.edit || button.dataset.remove));
    if (!row) return;
    if (button.dataset.edit) {
      editing = row.id;
      form.elements.type.value = row.type;
      form.elements.time.value = new Date(row.at + 9 * 3600000).toISOString().slice(0,16);
      form.elements.by.value = row.by;
      form.elements.note.value = row.note;
      form.elements.amount.value = row.amount || '';
      form.querySelector('[data-journal-cancel]').hidden = false;
      updateAmount();
      form.elements.type.focus();
    } else if (confirm('이 기록을 삭제할까요?')) {
      busy = true;
      try { await entries(kind,'DELETE',{id:row.id}); status.textContent = '삭제했어요.'; reset(); await refresh(); }
      catch { status.textContent = '삭제하지 못했어요.'; }
      finally { busy = false; }
    }
  });
  refresh();
  if (!onFile) {
    const interval = setInterval(() => {
      if (!view.isConnected) clearInterval(interval);
      else if (!document.hidden && !busy) refresh();
    },15000);
  }
}

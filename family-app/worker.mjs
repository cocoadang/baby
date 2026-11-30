const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
};
const reply = (data, status = 200) => Response.json(data, { status, headers });
const journalId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const journalImage = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/;

async function journal(request, env, url) {
  const kind = url.searchParams.get('kind');
  if (kind !== 'care' && kind !== 'photo') return reply({},400);
  const prefix = `journal.${kind}.`;
  if (request.method === 'GET') {
    const id = url.searchParams.get('id');
    if (id !== null) {
      if (kind !== 'photo' || !journalId.test(id)) return reply({},400);
      const row = await env.DB.prepare('SELECT value FROM family_settings WHERE key = ?').bind(prefix + id).first();
      const image = row && journalImage.exec(JSON.parse(row.value).image);
      if (!image) return reply({},404);
      const bytes = Uint8Array.from(atob(image[1]), char => char.charCodeAt(0));
      return new Response(bytes,{headers:{...headers,'Content-Type':'image/jpeg'}});
    }
    const selection = kind === 'photo' ? "json_remove(value,'$.image')" : 'value';
    const {results} = await env.DB.prepare(`SELECT ${selection} AS value FROM family_settings WHERE key GLOB ? ORDER BY CAST(json_extract(value,'$.at') AS INTEGER) DESC LIMIT 1200`).bind(prefix + '*').all();
    return reply(results.map(row => JSON.parse(row.value)));
  }
  if (!['PUT','DELETE'].includes(request.method)) return reply({},405);
  if (request.headers.get('Origin') !== url.origin) return reply({},403);
  const raw = await request.text();
  if (raw.length > 705000) return reply({},413);
  let data;
  try { data = JSON.parse(raw); } catch { return reply({},400); }
  if (!data || typeof data.id !== 'string' || !journalId.test(data.id)) return reply({},400);
  const key = prefix + data.id;
  if (request.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM family_settings WHERE key = ?').bind(key).run();
    return reply({saved:true});
  }
  if (!Number.isSafeInteger(data.at) || data.at < 0 || data.at > Date.now() ||
      typeof data.note !== 'string' || data.note.length > 200) return reply({},400);
  const entry = {id:data.id,kind,at:data.at,note:data.note};
  if (kind === 'photo') {
    if (typeof data.image !== 'string' || data.image.length > 700000 || !journalImage.test(data.image)) return reply({},400);
    try { if (!atob(data.image.split(',')[1]).startsWith('ÿØÿ')) return reply({},400); } catch { return reply({},400); }
    entry.image = data.image;
  } else {
    if (!['feed','sleep','diaper'].includes(data.type) || typeof data.by !== 'string' || !data.by.trim() || data.by.length > 30 ||
        !Number.isInteger(data.amount) || data.amount < 0 || data.amount > 1440 ||
        (data.type === 'diaper' && data.amount !== 0)) return reply({},400);
    Object.assign(entry,{type:data.type,by:data.by,amount:data.amount});
  }
  await env.DB.prepare('INSERT INTO family_settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(key,JSON.stringify(entry)).run();
  return reply({saved:true});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!['/','/api/family','/api/journal'].includes(url.pathname)) return reply({ error: '경로를 찾을 수 없습니다.' }, 404);
    if (!request.headers.get('oai-authenticated-user-id')) return reply({ error: '사이트 로그인 후 이용해 주세요.' }, 401);
    if (url.pathname === '/' && request.method === 'GET') {
      return new Response(PAGE, { headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } });
    }
    if (url.pathname === '/api/journal') {
      try { return await journal(request,env,url); } catch { return reply({error:'기록을 처리하지 못했습니다.'},503); }
    }
    if (url.pathname !== '/api/family') return reply({}, 405);
    try {
      if (request.method === 'GET') {
        const { results } = await env.DB.prepare("SELECT key, value FROM family_settings WHERE key NOT GLOB 'journal.*'").all();
        return reply(Object.fromEntries(results.map(({key,value}) => [key, JSON.parse(value)])));
      }
      if (request.method !== 'PUT') return reply({}, 405);
      if (request.headers.get('Origin') !== url.origin) return reply({}, 403);
      const raw = await request.text();
      if (raw.length > 16384) return reply({}, 413);
      let change;
      try { change = JSON.parse(raw); } catch { return reply({}, 400); }
      if (!change || typeof change.key !== 'string' || !/^(?:profile\.(?:due|birth|back|care)|task\.[a-z0-9-]+\.(?:status|owner)|item\.[a-z0-9-]+\.(?:target|owned|gift|loan|price)|rule\.[a-z0-9-]+|option\.[a-z0-9-]+)$/.test(change.key) ||
          !['string', 'number'].includes(typeof change.value) || JSON.stringify(change.value).length > 4000) return reply({}, 400);
      await env.DB.prepare('INSERT INTO family_settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
        .bind(change.key, JSON.stringify(change.value)).run();
      return reply({ saved: true });
    } catch { return reply({ error: '저장소에 연결하지 못했습니다.' }, 503); }
  }
};
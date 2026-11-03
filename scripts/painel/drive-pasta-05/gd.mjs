import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync((process.env.HOME || process.env.USERPROFILE) + '/.sintetica/painel-drive-b6.env.local', 'utf8').split('\n').filter(l => l.includes('=')).map(l => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')]; }));
let tok;
export async function token() {
  if (tok) return tok;
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: env.GOOGLE_DRIVE_CLIENT_ID, client_secret: env.GOOGLE_DRIVE_CLIENT_SECRET, refresh_token: env.GOOGLE_DRIVE_REFRESH_TOKEN, grant_type: 'refresh_token' }) });
  const j = await r.json(); if (!j.access_token) throw new Error('token: ' + JSON.stringify(j).slice(0, 200)); tok = j.access_token; return tok;
}
export async function api(path, opt = {}) {
  const r = await fetch('https://www.googleapis.com/drive/v3/' + path, { ...opt, headers: { authorization: 'Bearer ' + await token(), ...(opt.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 300)); return t ? JSON.parse(t) : {};
}
export const lista = async (q, campos = 'files(id,name,mimeType,modifiedTime,size,shortcutDetails)') => (await api(`files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent(campos)}&pageSize=200&supportsAllDrives=true&includeItemsFromAllDrives=true`)).files;

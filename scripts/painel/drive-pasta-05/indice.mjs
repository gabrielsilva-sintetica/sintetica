import { api, lista, token } from './gd.mjs';
import fs from 'node:fs';
const res = JSON.parse(fs.readFileSync(process.env.TEMP + '/drv/resultado.json', 'utf8'));
const emp = { 'ÁUREA': '1eiz7KOZgni_7_eqbQKK62TkGd8vM6EMA', IOCUS: '1LTdFfwjehsfZJZDeSeXtCXS4N-nemw8I', K2CON: '1KI1cS2_Hbnh2AL2nu4c_TYk3qYNjnPhr', DOIZ: '1A8ThEux8qtlBqsUbGt19vYJyF4tGSVRL' };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const [nome, pasta] of Object.entries(emp)) {
  const docs = await lista(`'${pasta}' in parents and name contains '01 Índice' and mimeType = 'application/vnd.google-apps.document' and trashed = false`, 'files(id,name)');
  if (!docs.length) { console.log(nome, 'SEM Doc de índice'); continue; }
  const id = docs[0].id; const t = await token();
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${id}/export?mimeType=text/html`, { headers: { authorization: 'Bearer ' + t } });
  let html = await r.text();
  if (html.includes('Adicionado em 02/11/2026')) { console.log(nome, 'índice já atualizado'); continue; }
  const linhas = res[nome].map(([n, fid, origem]) => `<tr><td><a href="https://drive.google.com/file/d/${fid}/view">${esc(n)}</a></td><td>MD</td><td>${esc(origem)}</td></tr>`).join('');
  const bloco = `<h2>05 Agentes e execução (cópias locais): adicionado em 02/11/2026</h2><p>Arquivos novos desde 28/10 (caminho local de origem na terceira coluna). Os JSON de agente e os demais arquivos de 28/10 continuam como estavam: já eram as últimas versões.</p><table border="1"><tr><td><b>Arquivo</b></td><td><b>Tipo</b></td><td><b>Origem local</b></td></tr>${linhas}</table>`;
  html = html.replace(/<\/body>/i, bloco + '</body>');
  const up = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media&supportsAllDrives=true`, { method: 'PATCH', headers: { authorization: 'Bearer ' + t, 'content-type': 'text/html' }, body: html });
  console.log(nome, docs[0].name, up.ok ? 'índice atualizado' : 'ERRO ' + up.status + ' ' + (await up.text()).slice(0, 150));
  const v = await (await fetch(`https://www.googleapis.com/drive/v3/files/${id}/export?mimeType=text/plain`, { headers: { authorization: 'Bearer ' + await token() } })).text();
  console.log('   confere no Doc:', v.includes('adicionado em 02/11/2026'), '| linhas citadas:', res[nome].filter(([n]) => v.includes(n)).length + '/' + res[nome].length);
}

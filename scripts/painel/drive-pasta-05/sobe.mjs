import { api, lista, token } from './gd.mjs';
import fs from 'node:fs'; import crypto from 'node:crypto';
const W = 'C:/dev/Sintetica/.claude/worktrees/ctl-conexoes-custos-build-d1ad00';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const empresas = {
  'ÁUREA': { pasta05: '1oBgW_3ZUC0bTu0sbVBt5kn6kgNgdJ3ug', empresa: '1eiz7KOZgni_7_eqbQKK62TkGd8vM6EMA', arquivos: [
    ['Repositório AureaCustodiaMVP docs EXECUCAO_CORREIOS_CWS.md', 'C:/dev/AureaCustodiaMVP/docs/EXECUCAO_CORREIOS_CWS.md'],
    ['Repositório AureaCustodiaMVP docs EXECUCAO_POR_MODULO.md', 'C:/dev/AureaCustodiaMVP/docs/EXECUCAO_POR_MODULO.md'],
    ['Sintetica contexto - aurea-custodia.md', `${W}/contexto/projetos/aurea-custodia.md`]] },
  IOCUS: { pasta05: '1nw3vnaFpSKdHkr-tNo0096eCWTEXRlpw', empresa: '1LTdFfwjehsfZJZDeSeXtCXS4N-nemw8I', arquivos: [
    ['Sintetica IOCUS admin remodelagem - MD de execução.md', `${W}/docs/diario/execucoes/IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md`],
    ['Sintetica IOCUS admin remodelagem - memória do agente.md', `${W}/docs/memorias/2026-10-31--claude-code--iocus-admin-remodelagem.md`],
    ['Sintetica contexto - iocus.md', `${W}/contexto/projetos/iocus.md`]] },
  K2CON: { pasta05: '1Ud3L8jKErqVewlBw6_an-EgMxrMEirzr', empresa: '1KI1cS2_Hbnh2AL2nu4c_TYk3qYNjnPhr', arquivos: [
    ['Sintetica contexto - k2con.md', `${W}/contexto/projetos/k2con.md`]] },
  DOIZ: { pasta05: '1uE5ciILP5prRiVOSL1ntUBN9YtR5mkzk', empresa: '1A8ThEux8qtlBqsUbGt19vYJyF4tGSVRL', arquivos: [
    ['Sintetica contexto - doiz-catalogo.md', `${W}/contexto/projetos/doiz-catalogo.md`]] },
};
const seco = process.argv.includes('--seco');
const resultado = {};
for (const [emp, c] of Object.entries(empresas)) {
  const existentes = await lista(`'${c.pasta05}' in parents and trashed = false`, 'files(id,name,md5Checksum,webViewLink)');
  resultado[emp] = [];
  for (const [nome, caminho] of c.arquivos) {
    const corpo = fs.readFileSync(caminho); const h = md5(corpo);
    const ja = existentes.find(f => f.name === nome);
    if (ja && ja.md5Checksum === h) { console.log(emp, nome, 'já igual'); resultado[emp].push([nome, ja.id, caminho, 'igual']); continue; }
    if (seco) { console.log(emp, nome, ja ? 'ATUALIZARIA' : 'CRIARIA'); continue; }
    const t = await token();
    let id;
    if (ja) {
      const r = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${ja.id}?uploadType=media&supportsAllDrives=true`, { method: 'PATCH', headers: { authorization: 'Bearer ' + t, 'content-type': 'text/markdown' }, body: corpo });
      if (!r.ok) throw new Error(nome + ' ' + r.status + ' ' + (await r.text()).slice(0, 200)); id = ja.id;
    } else {
      const b = '----sint' + Date.now();
      const meta = JSON.stringify({ name: nome, parents: [c.pasta05], mimeType: 'text/markdown' });
      const corpoMulti = Buffer.concat([Buffer.from(`--${b}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\ncontent-type: text/markdown\r\n\r\n`), corpo, Buffer.from(`\r\n--${b}--`)]);
      const r = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,name,md5Checksum', { method: 'POST', headers: { authorization: 'Bearer ' + t, 'content-type': `multipart/related; boundary=${b}` }, body: corpoMulti });
      const j = await r.json(); if (!r.ok) throw new Error(nome + ' ' + JSON.stringify(j).slice(0, 200)); id = j.id;
    }
    const conf = await api(`files/${id}?fields=id,name,md5Checksum,size&supportsAllDrives=true`);
    console.log(emp, nome, ja ? 'atualizado' : 'criado', conf.md5Checksum === h ? 'md5 conferido' : 'MD5 DIFERENTE', conf.size + ' B');
    resultado[emp].push([nome, id, caminho, ja ? 'atualizado' : 'criado']);
  }
}
fs.writeFileSync(process.env.TEMP + '/drv/resultado.json', JSON.stringify(resultado, null, 1));

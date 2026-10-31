// Gera o instalador e publica numa release do repositório público de binários (hospedagem gratuita do GitHub).
// Roda em qualquer lugar com Node: na VPS (dentro do contêiner de build), no Colab ou numa máquina local.
//
//   npm run publicar              constrói (npm run dist) e publica a versão do package.json (suba a versão antes)
//   npm run publicar -- --sem-build   só publica o que já está em dist/
//
// Credencial: GH_TOKEN da conta gabrielsilva-sintetica. Sem ele, tenta o `gh` local (`gh auth token --user ...`).
// Ordem: instalador e blockmap primeiro, latest.yml por último (o programa instalado só vê a versão nova quando o
// instalador já está no ar). Usa a API REST do GitHub (fetch), sem depender do `gh`.
//
// Ponto de assinatura: com CSC_LINK e CSC_KEY_PASSWORD no ambiente (certificado .pfx), o electron-builder assina o
// instalador sozinho dentro de `npm run dist`. Sem eles sai sem assinatura (o Windows pode pedir confirmação na primeira vez).
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pacote = JSON.parse(readFileSync(resolve(raiz, 'package.json'), 'utf8'));
const { owner, repo } = pacote.build.publish[0];
const versao = pacote.version;
const tag = `v${versao}`;
const API = `https://api.github.com/repos/${owner}/${repo}`;

let token = process.env.GH_TOKEN;
if (!token) {
  try {
    token = execFileSync('gh', ['auth', 'token', '--user', owner], { encoding: 'utf8' }).trim();
  } catch {
    console.error('Falta GH_TOKEN (conta gabrielsilva-sintetica) e o gh local não tem essa conta.');
    process.exit(2);
  }
}
const cab = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'painel-a2a-publicar' };

async function api(caminho, opcoes = {}) {
  const r = await fetch(caminho.startsWith('http') ? caminho : API + caminho, { ...opcoes, headers: { ...cab, ...(opcoes.headers ?? {}) } });
  if (!r.ok && r.status !== 404) throw new Error(`${opcoes.method ?? 'GET'} ${caminho}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r;
}

if (!process.argv.includes('--sem-build')) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['run', 'dist'], { cwd: raiz, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

let release;
const achada = await api(`/releases/tags/${tag}`);
if (achada.status === 404) {
  release = await (await api('/releases', { method: 'POST', body: JSON.stringify({ tag_name: tag, name: `Painel A2A ${versao}`, body: `Painel A2A para Windows ${versao}.`, target_commitish: 'main' }) })).json();
} else {
  release = await achada.json();
}
// 404 na criação = token de outra conta (sem acesso ao repositório de binários).
if (!release.upload_url) throw new Error(`release ${tag} não criada: confira se o GH_TOKEN é da conta ${owner}`);

async function enviar(arquivo) {
  const nome = basename(arquivo);
  const velho = (release.assets ?? []).find((a) => a.name === nome);
  if (velho) await api(`/releases/assets/${velho.id}`, { method: 'DELETE' });
  const caminho = resolve(raiz, arquivo);
  const tipo = nome.endsWith('.yml') ? 'text/yaml' : 'application/octet-stream';
  const corpo = readFileSync(caminho);
  const url = release.upload_url.replace('{?name,label}', `?name=${encodeURIComponent(nome)}`);
  await api(url, { method: 'POST', headers: { 'Content-Type': tipo, 'Content-Length': String(statSync(caminho).size) }, body: corpo });
  console.log(`enviado: ${nome}`);
}

for (const a of ['dist/Painel-A2A-Setup.exe', 'dist/Painel-A2A-Setup.exe.blockmap', 'dist/latest.yml']) await enviar(a);
console.log(`publicado: https://github.com/${owner}/${repo}/releases/tag/${tag}`);

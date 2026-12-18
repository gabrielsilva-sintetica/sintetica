#!/usr/bin/env node
// Reenvia como versão nova as skills da Claude Platform (conta do Fernando) que carregam cópias de MDs do repositório.
// As skills guardam CÓPIAS dos MDs (processo/06, 07, 09, TREINAMENTO do Spider, MAPA_DAS_CONEXOES etc.); quando o MD muda no
// repositório a cópia fica velha. Este script confere por hash e só manda versão nova de quem mudou (idempotente: rodar de novo
// sem mudança não chama a API). Os agentes gerenciados apontam para a versão `latest` das skills, então a versão nova vale na
// próxima sessão deles, sem recriar agente.
// Roda na VPS por timer (skills-das-camadas.timer, 10 min, depois do atualizar-repos e do espelho-de-mds).
// Uso: node scripts/camadas/atualizar-skills.mjs [--repo-dir <pasta>] [--seco] [--forcar] [--so <skill>] [--json]
//   --seco    só diz o que mandaria (não chama a API e não grava o hash)
//   --forcar  manda versão nova de todas, mesmo sem mudança de hash
// Env (só nomes): ANTHROPIC_API_KEY_VEGA (conta do Fernando), SKILLS_CAMADAS_HASHES (arquivo de hashes; padrão
// ~/.sintetica/estado/skills-camadas.json, fora do Git para não sujar o checkout que o atualizar-repos puxa).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const tem = (n) => process.argv.includes(n);
const raiz = path.resolve(arg('--repo-dir', process.cwd()));
const seco = tem('--seco');
const forcar = tem('--forcar');
const so = arg('--so', null);
const saidaJson = tem('--json');
const API = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com';
const ARQ_HASHES = process.env.SKILLS_CAMADAS_HASHES || path.join(os.homedir(), '.sintetica', 'estado', 'skills-camadas.json');

const manifesto = JSON.parse(readFileSync(path.join(raiz, 'agentes/camadas-piloto/skills-manifesto.json'), 'utf8'));
const estado = JSON.parse(readFileSync(path.join(raiz, 'agentes/camadas-piloto/estado.json'), 'utf8'));
const hashes = existsSync(ARQ_HASHES) ? JSON.parse(readFileSync(ARQ_HASHES, 'utf8')) : {};

/** Hash do conjunto: nome de cada arquivo e o texto dele, em ordem fixa. */
export function hashDaSkill(arquivos) {
  const h = createHash('sha256');
  for (const [nome, conteudo] of Object.entries(arquivos).sort(([a], [b]) => a.localeCompare(b))) {
    h.update(`${nome}\0${createHash('sha256').update(conteudo).digest('hex')}\n`);
  }
  return h.digest('hex');
}

function lerArquivos(nome, mapa) {
  const lidos = {};
  for (const [dentro, rel] of Object.entries(mapa)) {
    const caminho = path.join(raiz, rel);
    if (!existsSync(caminho)) throw new Error(`arquivo da skill ${nome} não existe no repositório: ${rel}`);
    lidos[dentro] = readFileSync(caminho);
  }
  return lidos;
}

async function api(metodo, rota, corpo) {
  const chave = process.env.ANTHROPIC_API_KEY_VEGA;
  if (!chave) throw new Error('falta ANTHROPIC_API_KEY_VEGA');
  for (let tentativa = 1; ; tentativa += 1) {
    const r = await fetch(`${API}${rota}`, { method: metodo, headers: { 'x-api-key': chave, 'anthropic-version': '2023-06-01' }, body: corpo });
    if ((r.status === 429 || r.status >= 500) && tentativa < 3) { await new Promise((ok) => setTimeout(ok, 1500 * tentativa)); continue; }
    const texto = await r.text();
    if (!r.ok) throw new Error(`${metodo} ${rota} -> HTTP ${r.status}: ${texto.slice(0, 300)}`);
    return JSON.parse(texto);
  }
}

/** Manda os arquivos como versão nova da skill (multipart, uma parte `files[]` por arquivo, nome com a pasta da skill). */
async function novaVersao(skillId, nome, arquivos) {
  const form = new FormData();
  for (const [dentro, conteudo] of Object.entries(arquivos)) form.append('files[]', new Blob([conteudo], { type: 'text/markdown' }), `${nome}/${dentro}`);
  return api('POST', `/v1/skills/${skillId}/versions`, form);
}

const relatorio = [];
let falhas = 0;
for (const [nome, mapa] of Object.entries(manifesto)) {
  if (nome.startsWith('_') || (so && so !== nome)) continue;
  const linha = { skill: nome, acao: 'nada', arquivos: Object.keys(mapa).length };
  try {
    const id = estado[`skill_${nome}`];
    if (!id) throw new Error(`estado.json sem skill_${nome}: crie a skill com os setup*.mjs`);
    const hash = hashDaSkill(lerArquivos(nome, mapa));
    linha.hash = hash.slice(0, 12);
    if (!forcar && hashes[nome]?.hash === hash) { linha.acao = 'igual'; relatorio.push(linha); continue; }
    linha.acao = hashes[nome] ? 'nova versão (MD mudou)' : 'nova versão (primeira conferência)';
    if (seco) { linha.acao = `mandaria ${linha.acao}`; relatorio.push(linha); continue; }
    const antes = (await api('GET', `/v1/skills/${id}`)).latest_version_id;
    const v = await novaVersao(id, nome, lerArquivos(nome, mapa));
    const depois = (await api('GET', `/v1/skills/${id}`)).latest_version_id;
    if (depois === antes || depois !== (v.id ?? depois)) throw new Error(`a versão nova não virou a latest (antes ${antes}, depois ${depois})`);
    hashes[nome] = { hash, versao: depois, em: new Date().toISOString() };
    linha.versao = depois;
  } catch (e) {
    linha.acao = 'ERRO'; linha.erro = String(e.message ?? e).slice(0, 400); falhas += 1;
  }
  relatorio.push(linha);
}

if (!seco) { mkdirSync(path.dirname(ARQ_HASHES), { recursive: true }); writeFileSync(ARQ_HASHES, JSON.stringify(hashes, null, 2) + '\n'); }
if (saidaJson) console.log(JSON.stringify(relatorio, null, 2));
else for (const l of relatorio) console.log(`${l.acao === 'ERRO' ? 'ERRO ' : ''}${l.skill}: ${l.acao}${l.versao ? ` -> ${l.versao}` : ''}${l.erro ? ` (${l.erro})` : ''}`);
const mudou = relatorio.filter((l) => l.versao).length;
console.log(`skills: ${relatorio.length} conferidas, ${mudou} com versão nova, ${falhas} com erro${seco ? ' (seco)' : ''}`);
process.exit(falhas ? 1 : 0);

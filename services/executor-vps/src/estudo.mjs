// Estudo diário do Spider (pedido do Gabriel, 30/10): uma vez por dia, junta o que rodou no painel (dossiê de logs de 24 h,
// fila da VPS) e os commits do dia nos dois repositórios e grava um pedido na fila para o Spider estudar o desenvolvimento:
// programas, apps, CLIs, conexões, bancos, cache, terceirização e rotinas por software. O prompt fixo mora no repositório
// (agentes/spider/prompts/estudo-diario.md); aqui vão só os dados do dia.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pastaDoRepo } from './claude.mjs';

const git = (cwd, args) => new Promise((res) => execFile('git', args, { cwd, maxBuffer: 8 << 20 }, (e, out) => res(e ? '' : out)));

export async function montarEstudo(cfg, fetchImpl = fetch) {
  const r = await fetchImpl(`${cfg.apiUrl}/v1/interno/vps/dia`, { headers: { authorization: `Bearer ${cfg.chave}` }, signal: AbortSignal.timeout(60_000) });
  const dia = r.ok ? await r.json() : { erro: `HTTP ${r.status}` };
  const commits = {};
  for (const repo of ['sintetica', 'aprendizado-frontend']) {
    commits[repo] = (await git(pastaDoRepo(cfg, repo), ['log', '--all', '--since=24 hours ago', '--pretty=%h %ad %an %s', '--date=format:%H:%M', '--stat=120'])).slice(0, 40_000);
  }
  const fixo = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../agentes/spider/prompts/estudo-diario.md'), 'utf8');
  const hoje = new Date().toISOString().slice(0, 10);
  const prompt = `${fixo}\n\n## DADOS DO DIA ${hoje}\n\n### Commits das últimas 24 h\n${JSON.stringify(commits, null, 1)}\n\n### Painel (dossiê de logs 24 h e fila da VPS)\n${JSON.stringify(dia).slice(0, 120_000)}`;
  return { titulo: `Spider: estudo de desenvolvimento ${hoje}`, prompt };
}

export async function gravarEstudo(cfg, fetchImpl = fetch) {
  const { titulo, prompt } = await montarEstudo(cfg, fetchImpl);
  const r = await fetchImpl(`${cfg.apiUrl}/v1/interno/vps/pedir`, {
    method: 'POST',
    headers: { authorization: `Bearer ${cfg.chave}`, 'x-painel-session': 'executor-vps', 'content-type': 'application/json' },
    body: JSON.stringify({ agente: 'spider', titulo, prompt, repo: 'sintetica', ref: { tipo: 'plano', frente: 'spider:estudo-diario' } }),
  });
  if (!r.ok) throw new Error(`pedir: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

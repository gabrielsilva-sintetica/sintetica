// Testes do executor, sem Claude Code e sem painel: um "claude" falso (node) e uma API falsa em memória.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { carregarConfig } from '../src/config.mjs';
import { blocosDoEdwin, promptDoAgente } from '../src/prompts.mjs';
import { lerSaida, rodarClaude } from '../src/claude.mjs';
import { executarPedido, rodarLaco } from '../src/laco.mjs';

const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'exec-vps-'));
fs.mkdirSync(path.join(pasta, 'sintetica'));
const falso = path.join(pasta, 'claude-falso.mjs');
// Lê o prompt, devolve o JSON do Claude Code; o prompt "DEMORA" fica pendurado (para o timeout) e "ERRO" falha.
fs.writeFileSync(falso, `
let d = ''; process.stdin.on('data', (c) => d += c).on('end', () => {
  if (d.includes('DEMORA')) return setTimeout(() => {}, 60000);
  if (d.includes('ERRO')) { process.stderr.write('quebrou'); process.exit(3); }
  const res = d.includes('EDWIN') ? 'Plano:\\n\\\`\\\`\\\`json\\n{"summary_md":"r","blocks":[{"kind":"tarefa","title":"T"}]}\\n\\\`\\\`\\\`' : 'feito: ' + d.slice(0, 30);
  console.log(JSON.stringify({ type: 'result', result: res, session_id: 'sess-1', total_cost_usd: 0.5, usage: { input_tokens: 10, cache_read_input_tokens: 90, output_tokens: 7 }, modelUsage: { 'claude-x': {} } }));
});`);

const cfg = (extra = {}) => ({
  ...carregarConfig({ PAINEL_INTERNAL_KEY: 'k', EXECUTOR_REPOS_DIR: pasta, EXECUTOR_PARALELO: '2', EXECUTOR_POLL_S: '1' }),
  claudeBin: process.execPath, claudePrefixo: [falso], batimentoS: 1, ...extra,
});

function apiFalsa(fila) {
  const feitos = [];
  return {
    feitos,
    reivindicar: async () => fila.shift() ?? null,
    batimento: async () => ({ ok: true }),
    concluir: async (c) => { feitos.push(c); return {}; },
  };
}

test('config: padrões e variáveis', () => {
  const c = carregarConfig({ PAINEL_INTERNAL_KEY: 'k', EXECUTOR_PARALELO: '5', EXECUTOR_AGENTES: 'edwin' });
  assert.equal(c.paralelo, 5);
  assert.deepEqual(c.agentes, ['edwin']);
  assert.equal(c.modelos.distilla, 'opus');
  assert.equal(c.ferramentas, 'Read,Grep,Glob');
  assert.equal(carregarConfig({}).paralelo, 3);
});

test('prompts: persona por agente e blocos do Edwin', () => {
  assert.match(promptDoAgente({ agente: 'distilla', titulo: 't', prompt: 'p' }), /DISTILLA[\s\S]*PEDIDO: t[\s\S]*p$/);
  assert.match(promptDoAgente({ agente: 'spider', titulo: 't', prompt: 'p' }), /SPIDER/);
  assert.equal(promptDoAgente({ agente: 'edwin', titulo: 't', prompt: 'p' }), 'p');
  const b = blocosDoEdwin('texto\n```json\n{"summary_md":"x","blocks":[{"kind":"nota","title":"a"}]}\n```\nfim');
  assert.equal(b.blocks[0].kind, 'nota');
  assert.equal(blocosDoEdwin('{"blocks":[{"kind":"nota","title":"a"}]}').blocks.length, 1);
  assert.equal(blocosDoEdwin('sem json'), null);
  assert.equal(blocosDoEdwin('{"blocks":[]}'), null);
});

test('lerSaida: objeto, lista de eventos e texto puro', () => {
  const o = lerSaida(JSON.stringify({ result: 'ok', session_id: 's', total_cost_usd: 1.5, usage: { input_tokens: 1, cache_creation_input_tokens: 2, cache_read_input_tokens: 3, output_tokens: 4 } }));
  assert.equal(o.tokensEntrada, 6);
  assert.equal(o.tokensSaida, 4);
  assert.equal(o.custo, 1.5);
  assert.equal(lerSaida(JSON.stringify([{ type: 'system' }, { type: 'result', result: 'fim', is_error: true }])).erro, 'fim');
  assert.equal(lerSaida('texto solto').result, 'texto solto');
});

test('rodarClaude: sucesso, falha e timeout', async () => {
  const ok = await rodarClaude(cfg(), { prompt: 'oi', repo: 'sintetica', modelo: 'sonnet' });
  assert.equal(ok.ok, true);
  assert.match(ok.result, /^feito: oi/);
  assert.equal(ok.sessao, 'sess-1');
  const ruim = await rodarClaude(cfg(), { prompt: 'ERRO', repo: 'sintetica' });
  assert.equal(ruim.ok, false);
  assert.match(ruim.erro, /quebrou/);
  const t = await rodarClaude({ ...cfg(), timeoutMin: 0.01 }, { prompt: 'DEMORA', repo: 'sintetica' });
  assert.equal(t.ok, false);
  assert.match(t.erro, /timeout/);
});

test('executarPedido: Edwin devolve os blocos; erro conclui com erro; uso fica no corpo', async () => {
  const api = apiFalsa([]);
  const c = await executarPedido(cfg(), api, { id: 'a'.repeat(32), agente: 'edwin', titulo: 't', prompt: 'EDWIN pedido', repo: 'sintetica', tentativas: 1 });
  assert.equal(api.feitos.length, 1);
  assert.equal(c.blocos.blocks[0].title, 'T');
  assert.equal(c.tokens_entrada, 100);
  assert.equal(c.tokens_saida, 7);
  assert.equal(c.custo_estimado_usd, 0.5);
  assert.equal(c.erro, null);
  const e = await executarPedido(cfg(), api, { id: 'b'.repeat(32), agente: 'distilla', titulo: 't', prompt: 'ERRO', repo: 'sintetica', tentativas: 1 });
  assert.match(e.erro, /quebrou/);
});

test('rodarLaco: várias vagas esvaziam a fila em paralelo', async () => {
  const mk = (i) => ({ id: `${i}`.repeat(32).slice(0, 32), agente: 'spider', titulo: `t${i}`, prompt: 'x', repo: 'sintetica', tentativas: 1 });
  const api = apiFalsa([mk(1), mk(2), mk(3), mk(4)]);
  await rodarLaco(cfg(), api, { uma: true });
  assert.equal(api.feitos.length, 4);
});

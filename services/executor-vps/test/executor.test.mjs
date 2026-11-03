// Testes do executor, sem Claude Code e sem painel: um "claude" falso (node) e uma API falsa em memória.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { carregarConfig } from '../src/config.mjs';
import { blocosDoEdwin, promptDoAgente } from '../src/prompts.mjs';
import { contasDeMolho, cursorRecusou, lerSaida, rodarClaude, rodarCursor } from '../src/claude.mjs';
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
  claudeBin: process.execPath, claudePrefixo: [falso], batimentoS: 1, atlasUrl: '', ...extra,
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
  assert.equal(c.modelos.distilla, 'sonnet'); // Distilla no Sonnet alto (pedido do Gabriel, 01/11)
  assert.equal(c.ferramentas, 'Read,Grep,Glob');
  assert.equal(carregarConfig({}).paralelo, 3);
});

test('prompts: persona por agente e blocos do Edwin', () => {
  assert.match(promptDoAgente({ agente: 'distilla', titulo: 't', prompt: 'p' }), /DISTILLA[\s\S]*PEDIDO: t[\s\S]*p$/);
  assert.match(promptDoAgente({ agente: 'spider', titulo: 't', prompt: 'p' }), /SPIDER/);
  const edwin = promptDoAgente({ agente: 'edwin', titulo: 't', prompt: 'p' });
  assert.ok(edwin.startsWith('MÉTODO DO GABRIEL') && edwin.includes('EXATO') && edwin.endsWith('\n\np')); // o aviso do método (processo/08) abre todo prompt, uma vez só
  assert.equal(edwin.split('MÉTODO DO GABRIEL').length, 2);
  for (const agente of ['distilla', 'spider']) assert.match(promptDoAgente({ agente, titulo: 't', prompt: 'p' }), /^MÉTODO DO GABRIEL/);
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

test('comando do Atlas: bash sem IA na pasta do repositório, sem o aviso do método; falha conclui com erro', async () => {
  const api = apiFalsa([]);
  const c = await executarPedido(cfg(), api, { id: 'c'.repeat(32), agente: 'atlas', titulo: 'hostname', prompt: 'MÉTODO DO GABRIEL (aviso)\n1. linha\n\necho ola-$((1+1)); basename "$PWD"', repo: 'sintetica', ref: { tipo: 'comando' }, tentativas: 1 });
  assert.equal(c.erro, null);
  assert.equal(c.tipo, 'comando');
  assert.equal(c.modelo, 'bash');
  assert.match(c.saida, /ola-2/);
  assert.match(c.saida, /sintetica/);
  const e = await executarPedido(cfg(), api, { id: 'd'.repeat(32), agente: 'atlas', titulo: 'falha', prompt: 'exit 4', repo: 'sintetica', ref: { tipo: 'comando' }, tentativas: 1 });
  assert.match(e.erro, /código 4/);
  assert.deepEqual(carregarConfig({}).agentes, ['edwin', 'distilla', 'spider', 'gpt', 'atlas']);
});

test('rodarLaco: várias vagas esvaziam a fila em paralelo', async () => {
  const mk = (i) => ({ id: `${i}`.repeat(32).slice(0, 32), agente: 'spider', titulo: `t${i}`, prompt: 'x', repo: 'sintetica', tentativas: 1 });
  const api = apiFalsa([mk(1), mk(2), mk(3), mk(4)]);
  await rodarLaco(cfg(), api, { uma: true });
  assert.equal(api.feitos.length, 4);
});

import { tipoDoPedido } from '../src/config.mjs';
import { ehLimite } from '../src/claude.mjs';
import { comTrava, gravarSessao, lerSessoes } from '../src/laco.mjs';

test('roteador: tipo pelo ref ou pelo agente, modelo e voltas', () => {
  const c = carregarConfig({ PAINEL_INTERNAL_KEY: 'k', EXECUTOR_VOLTAS_LEITURA: '5' });
  assert.deepEqual([tipoDoPedido(c, { agente: 'distilla' }).modelo, tipoDoPedido(c, { agente: 'distilla' }).voltas], ['sonnet', 30]);
  const l = tipoDoPedido(c, { agente: 'edwin', ref: { tipo: 'leitura' } });
  assert.deepEqual([l.nome, l.modelo, l.voltas], ['leitura', 'haiku', 5]);
  assert.equal(tipoDoPedido(c, { agente: 'spider', ref: { tipo: 'front' } }).motor, 'agy');
  assert.equal(tipoDoPedido(c, { agente: 'spider', ref: { tipo: 'inexistente' } }).nome, 'spider');
  assert.equal(tipoDoPedido(c, { agente: 'spider', ref: { tipo: 'codigo' } }).worktree, true);
});

test('lerSaida do agy e detecção de limite', () => {
  const a = lerSaida(JSON.stringify({ conversation_id: 'c1', status: 'SUCCESS', response: 'ok\n', duration_seconds: 4.2, num_turns: 2, usage: { input_tokens: 10, output_tokens: 5, cache_read_tokens: 90 } }));
  assert.deepEqual([a.result, a.sessao, a.voltas, a.tokensEntrada, a.tokensSaida, a.erro], ['ok\n', 'c1', 2, 100, 5, null]);
  assert.equal(ehLimite('Claude AI usage limit reached|1730000000'), true);
  assert.equal(ehLimite('quebrou'), false);
});

test('sessões por frente: gravadas em disco e uma por vez', async () => {
  const c = cfg({ pasta: path.join(pasta, 'estado') });
  assert.deepEqual(lerSessoes(c), {});
  gravarSessao(c, 'distilla:painel', 's-9');
  assert.equal(lerSessoes(c)['distilla:painel'], 's-9');
  const ordem = [];
  await Promise.all([1, 2].map((n) => comTrava('f', async () => { ordem.push(`i${n}`); await new Promise((r) => setTimeout(r, 30)); ordem.push(`f${n}`); })));
  assert.deepEqual(ordem, ['i1', 'f1', 'i2', 'f2']);
});

// ---- 31/10: o agy devolvia "feito" em 10 s, 1 volta, saída vazia (ferramenta negada sem tela) e nada mudado
import { execFileSync } from 'node:child_process';
import { branchDoPedido, entregarWorktree } from '../src/laco.mjs';

test('lerSaida do agy: ação negada ou resposta vazia é erro', () => {
  const negada = lerSaida(JSON.stringify({ conversation_id: 'c', status: 'SUCCESS', response: '', num_turns: 1, usage: { output_tokens: 266 }, denied_actions: [{ action: 'command', display_name: 'RunCommand' }] }));
  assert.match(negada.erro, /negou RunCommand/);
  assert.match(lerSaida(JSON.stringify({ conversation_id: 'c', status: 'SUCCESS', response: '  ' })).erro, /sem resposta/);
});

test('worktree: branch do ref, sem alteração é erro, com alteração commita e empurra', async () => {
  const g = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-'));
  const remoto = path.join(raiz, 'remoto.git');
  const local = path.join(raiz, 'local');
  g(raiz, 'init', '-q', '--bare', remoto);
  g(raiz, 'clone', '-q', remoto, local);
  fs.writeFileSync(path.join(local, 'a.txt'), 'a');
  g(local, 'add', '.');
  g(local, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'i');
  const base = g(local, 'rev-parse', 'HEAD');
  const pedido = { id: 'f'.repeat(32), titulo: 'arte', ref: { branch: 'vps/teste-arte' } };
  assert.equal(branchDoPedido(pedido), 'vps/teste-arte');
  assert.equal(branchDoPedido({ id: 'e'.repeat(32), ref: { branch: '../x' } }), 'pedido/eeeeeeee');
  g(local, 'checkout', '-qb', 'vps/teste-arte');
  const w = { dir: local, branch: 'vps/teste-arte', base };
  assert.match((await entregarWorktree(w, pedido)).erro, /nenhuma alteração/);
  fs.writeFileSync(path.join(local, 'peca.txt'), 'nova');
  const ok = await entregarWorktree(w, pedido);
  assert.deepEqual(ok, { commits: 1, branch: 'vps/teste-arte' });
  assert.equal(g(remoto, 'rev-parse', 'vps/teste-arte'), g(local, 'rev-parse', 'HEAD'));
});

test('agente gpt vai para a Oficina GPT pelo ref.tipo, nunca para o roteador do Claude', async () => {
  const { carregarConfig, tipoDoPedido } = await import('../src/config.mjs');
  const { saidaDaOficina } = await import('../src/gpt.mjs');
  const cfg = carregarConfig({});
  const t = tipoDoPedido(cfg, { agente: 'gpt', ref: { tipo: 'codigo' } });
  assert.equal(t.motor, 'gpt');
  assert.equal(t.nome, 'gpt-codigo');
  assert.ok(cfg.agentes.includes('gpt'));
  const s = saidaDaOficina({ texto: 'ok', pasta: '/p', conversa: 'https://chatgpt.com/c/1', arquivos: [{ caminho: '/p/imagem-1.png', tipo: 'image/png', largura: 1024, altura: 1536 }] });
  assert.match(s, /1024×1536/);
});

test('frota: alvo, gesto e relato do pedido na galáxia', async () => {
  const { alvoDoPedido, gestoDasMudancas, criarRelato, slugNaFrota } = await import('../src/frota.mjs');
  const pedido = { id: 'p-1', agente: 'distilla', titulo: 'Admin', tentativas: 1, ref: { projeto: 'iocus', secao: 'admin', secao_nome: 'Admin' } };
  assert.deepEqual(alvoDoPedido(pedido), { projeto: 'iocus', secao: 'admin', secaoNome: 'Admin' });
  assert.equal(alvoDoPedido({ ref: { projeto: 'IOCUS!' } }).projeto, null);
  assert.deepEqual(alvoDoPedido({ ref: { tipo: 'plano', corpo: 'secoes/k2con--sistema-de-parcerias' } }), { projeto: 'k2con', secao: 'sistema-de-parcerias', secaoNome: null });
  assert.deepEqual(alvoDoPedido({ ref: { tipo: 'front', branch: 'vps/tri-pilula' } }), { projeto: null, secao: null, secaoNome: null });
  assert.equal(slugNaFrota(pedido, 'iocus'), 'vps-distilla-iocus');
  assert.equal(gestoDasMudancas([]), 'repensar');
  assert.equal(gestoDasMudancas(['admin/src/app.css', 'admin/tailwind.config.ts']), 'pintar');
  assert.equal(gestoDasMudancas(['admin/src/app.css', 'admin/src/Pagina.tsx']), 'reconstruir');

  const chamadas = [];
  const fetchFalso = async (url, init) => { chamadas.push({ funcao: url.split('/').pop(), p: JSON.parse(init.body).p }); return { ok: true, text: async () => '' }; };
  const desligado = criarRelato({ supabaseUrl: '', supabaseChave: '' }, fetchFalso);
  assert.equal(await desligado.relatar(pedido, 'run_started', {}), false);
  const r = criarRelato({ supabaseUrl: 'https://x', supabaseChave: 'k', nome: 'vps' }, fetchFalso);
  assert.equal(await r.relatar(pedido, 'run_started', { resumo: 'Admin', gesto: 'repensar' }), true);
  assert.deepEqual(chamadas.map((c) => c.funcao), ['upsert_hosted_agent', 'ingest_event']);
  assert.equal(chamadas[0].p.metadata.section, 'admin');
  assert.equal(chamadas[1].p.data.section, 'admin');
  assert.equal(chamadas[0].p.external_ref, 'vps:p-1');
  assert.equal(chamadas[0].p.retired, false);
  assert.equal(chamadas[1].p.summary, 'Repensando: Admin');
  await r.relatar(pedido, 'run_ended', { resumo: 'Concluído: Admin', gesto: 'pintar' });
  assert.equal(chamadas.at(-1).p.type, 'run_ended');
  assert.equal(chamadas.at(-1).p.summary, 'Concluído: Admin');
  assert.equal(await r.relatar({ ...pedido, ref: {} }, 'progress', {}), false);
});

test('frota: relato tenta de novo quando o RPC falha e registra a falha final', async () => {
  const { criarRelato } = await import('../src/frota.mjs');
  const pedido = { id: 'p-9', agente: 'distilla', titulo: 'Admin', tentativas: 1, ref: { projeto: 'iocus', secao: 'admin' } };
  let n = 0;
  const instavel = async () => { n += 1; if (n === 1) throw new Error('timeout'); return { ok: true, text: async () => '' }; };
  const r = criarRelato({ supabaseUrl: 'https://x', supabaseChave: 'k' }, instavel, { esperaMs: 1 });
  assert.equal(await r.relatar(pedido, 'run_ended', { resumo: 'fim' }), true);
  assert.equal(n, 2);
  const logs = [];
  const morto = criarRelato({ supabaseUrl: 'https://x', supabaseChave: 'k' }, async () => { throw new Error('caiu'); }, { esperaMs: 1, log: (m) => logs.push(m) });
  assert.equal(await morto.relatar(pedido, 'run_ended', { resumo: 'fim' }), false);
  assert.match(logs[0], /run_ended p-9.*caiu/);
});

test('frota: o fim nunca passa na frente do começo (eventos em fila por pedido)', async () => {
  const ordem = [];
  const api = {
    reivindicar: async () => null,
    batimento: async () => ({}),
    concluir: async () => { throw new Error('caiu'); },
    // o começo demora (espera o agente no banco); o fim é instantâneo
    relatar: async (_p, t) => { if (t === 'run_started') await new Promise((r) => setTimeout(r, 60)); ordem.push(t); return true; },
  };
  const pedido = { id: 'p-fila', agente: 'distilla', titulo: 'x', repo: 'nao-existe', tentativas: 1, ref: { tipo: 'codigo', projeto: 'iocus' } };
  await executarPedido(cfg(), api, pedido, 'v0');
  assert.deepEqual(ordem, ['run_started', 'run_ended']);
});

test('modelos e esforço (pedido do Gabriel, 01/11): Haiku no dia a dia, Sonnet no Spider e no código em esforço mínimo, Distilla no Sonnet alto', async () => {
  const { carregarConfig, tipoDoPedido } = await import('../src/config.mjs');
  const cfg = carregarConfig({ PAINEL_INTERNAL_KEY: 'x'.repeat(20) });
  const t = (agente, tipo) => tipoDoPedido(cfg, { agente, ref: tipo ? { tipo } : {} });
  assert.deepEqual([t('edwin').modelo, t('edwin').esforco], ['haiku', 'medium']);
  assert.deepEqual([t('distilla').modelo, t('distilla').esforco], ['sonnet', 'medium']);
  assert.deepEqual([t('spider').modelo, t('spider').esforco], ['sonnet', 'low']);
  assert.deepEqual([t('spider', 'leitura').modelo, t('spider', 'plano').modelo, t('spider', 'codigo').modelo], ['haiku', 'haiku', 'sonnet']);
  const trocado = carregarConfig({ PAINEL_INTERNAL_KEY: 'x'.repeat(20), EXECUTOR_ESFORCO_DISTILLA: 'medium' });
  assert.equal(tipoDoPedido(trocado, { agente: 'distilla', ref: {} }).esforco, 'medium');
});

// ---- motor Cursor (CLI `agent -p`): um "agent" falso que ecoa os argumentos e a chave usada
const agentFalso = path.join(pasta, 'agent-falso.mjs');
fs.writeFileSync(agentFalso, `
const a = process.argv.slice(2);
const prompt = a.at(-1);
const chave = process.env.CURSOR_API_KEY || '(login)';
if (process.env.CURSOR_AUTH_TOKEN) { process.stderr.write('permission_denied: token do Origin'); process.exit(1); }
if (prompt.includes('LIMITE') && chave !== 'k1') { process.stderr.write('ActionRequiredError: Weekly usage limit reached.'); process.exit(1); }
if (prompt.includes('SEMPRE_LIMITE')) { process.stderr.write('ActionRequiredError: Weekly usage limit reached.'); process.exit(1); }
if (prompt.includes('QUEBRA')) { process.stderr.write('falha qualquer'); process.exit(2); }
console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, duration_ms: 1500, result: 'ok ' + chave + ' ' + a.filter((x) => x.startsWith('--')).join(','), session_id: 'cs-1', usage: { inputTokens: 100, outputTokens: 5, cacheReadTokens: 50 } }));
`);
const cfgC = (extra = {}) => ({ ...cfg(), cursorBin: process.execPath, claudePrefixo: [agentFalso], cursorContas: [{ rotulo: 'cursor-2', chave: 'k2' }, { rotulo: 'cursor-1', chave: 'k1' }], ...extra });

test('lerSaida: JSON da CLI do Cursor (camelCase)', () => {
  const o = lerSaida(JSON.stringify({ type: 'result', is_error: false, result: 'oi', session_id: 'x', duration_ms: 900, usage: { inputTokens: 10, outputTokens: 3, cacheReadTokens: 7 } }));
  assert.equal(o.result, 'oi');
  assert.equal(o.tokensEntrada, 17);
  assert.equal(o.tokensSaida, 3);
  assert.equal(o.erro, null);
  assert.equal(lerSaida(JSON.stringify({ is_error: true, result: 'falhou', usage: { inputTokens: 1, outputTokens: 0 } })).erro, 'falhou');
});

test('config: tipos do Cursor e contas', () => {
  const c = carregarConfig({ PAINEL_INTERNAL_KEY: 'k', CURSOR_API_KEY_SINTETICA: 'a', CURSOR_API_KEY: 'b', EXECUTOR_MODELO_CURSOR_LEITURA: 'auto' });
  assert.equal(c.tipos['cursor-leitura'].motor, 'cursor');
  assert.equal(c.tipos['cursor-leitura'].modo, 'ask');
  assert.equal(c.tipos['cursor-leitura'].modelo, 'auto');
  assert.equal(c.tipos['cursor-codigo'].worktree, true);
  assert.deepEqual(c.cursorContas.map((x) => x.rotulo), ['cursor-2', 'cursor-1']);
  assert.equal(carregarConfig({}).cursorContas.length, 1); // só o login da máquina
  assert.equal(c.tipos.leitura.motor, 'claude'); // os tipos antigos não mudam
});

test('rodarCursor: --trust, ask/force, chave da conta e sem CURSOR_AUTH_TOKEN', async () => {
  process.env.CURSOR_AUTH_TOKEN = 'token-do-origin';
  try {
    const ask = await rodarCursor(cfgC(), { prompt: 'leia', repo: 'sintetica', modelo: 'composer-2.5-fast', modo: 'ask' });
    assert.equal(ask.ok, true);
    assert.match(ask.result, /ok k2 .*--trust.*--mode.*--model/);
    assert.doesNotMatch(ask.result, /--force/);
    assert.equal(ask.conta, 'cursor-2');
    assert.equal(ask.tokensEntrada, 150);
    const cod = await rodarCursor(cfgC(), { prompt: 'edite', repo: 'sintetica', modelo: 'auto' });
    assert.match(cod.result, /--force/);
    const login = await rodarCursor(cfgC({ cursorContas: [{ rotulo: 'cursor-2', chave: '' }] }), { prompt: 'x', repo: 'sintetica' });
    assert.match(login.result, /ok \(login\)/);
  } finally { delete process.env.CURSOR_AUTH_TOKEN; }
});

test('rodarCursor: limite da conta 2 passa para a conta 1; as duas no limite devolvem erro; erro comum não troca de conta', async () => {
  contasDeMolho.clear();
  const r = await rodarCursor(cfgC(), { prompt: 'LIMITE', repo: 'sintetica' });
  assert.equal(r.ok, true);
  assert.equal(r.conta, 'cursor-1');
  contasDeMolho.clear();
  const tudo = await rodarCursor(cfgC(), { prompt: 'SEMPRE_LIMITE', repo: 'sintetica' });
  assert.equal(tudo.ok, false);
  assert.match(tudo.erro, /cursor-2.*cursor-1/);
  contasDeMolho.clear();
  const q = await rodarCursor(cfgC(), { prompt: 'QUEBRA', repo: 'sintetica' });
  assert.equal(q.ok, false);
  assert.doesNotMatch(q.erro, /cursor-1/);
  assert.equal(cursorRecusou('Weekly usage limit reached'), true);
  assert.equal(cursorRecusou('Warning: The provided API key is invalid.'), true);
  assert.equal(cursorRecusou('erro de sintaxe'), false);
});

test('pedido cursor-leitura: roda pelo Cursor; no limite das duas contas cai para o Claude Code', async () => {
  const mk = (id, prompt) => ({ id, agente: 'spider', titulo: 't', repo: 'sintetica', prompt, tentativas: 1, ref: { tipo: 'cursor-leitura' } });
  const api1 = apiFalsa([mk('aaaaaaaa-1', 'leia')]);
  const c = cfgC();
  c.claudePrefixo = [agentFalso]; // a mesma saída falsa serve ao bin do cursor; o claude cai em outro falso abaixo
  await executarPedido(c, api1, await api1.reivindicar(), 'v0');
  assert.match(api1.feitos[0].saida, /^ok k2/);
  assert.equal(api1.feitos[0].tipo, 'cursor-leitura');
  assert.match(api1.feitos[0].modelo, /cursor-2/);
  // limite nas duas contas: o fallback roda `claude` (falso do Claude, "feito: …")
  const bins = { ...cfg(), cursorBin: process.execPath, claudeBin: process.execPath, cursorContas: [{ rotulo: 'cursor-2', chave: 'k2' }] };
  const dispatcher = fs.writeFileSync(path.join(pasta, 'duplo.mjs'), `
import { spawnSync } from 'node:child_process';
const a = process.argv.slice(2);
if (a.includes('--trust')) { process.stderr.write('ActionRequiredError: Weekly usage limit reached.'); process.exit(1); }
const r = spawnSync(process.execPath, [${JSON.stringify(falso)}, ...a], { input: await new Promise((ok) => { let d=''; process.stdin.on('data', (x)=>d+=x).on('end', ()=>ok(d)); }), encoding: 'utf8' });
process.stdout.write(r.stdout); process.exit(r.status);
`);
  bins.claudePrefixo = [path.join(pasta, 'duplo.mjs')];
  const api2 = apiFalsa([mk('bbbbbbbb-2', 'leia de novo')]);
  await executarPedido(bins, api2, await api2.reivindicar(), 'v0');
  assert.equal(api2.feitos[0].erro, null);
  assert.match(api2.feitos[0].saida, /^feito: /);
});

test('rodarCursor: conta que recusou fica de molho e o pedido seguinte vai direto para a outra', async () => {
  contasDeMolho.clear();
  const r1 = await rodarCursor(cfgC(), { prompt: 'LIMITE', repo: 'sintetica' });
  assert.equal(r1.conta, 'cursor-1');
  assert.ok(contasDeMolho.has('cursor-2'));
  const r2 = await rodarCursor(cfgC(), { prompt: 'qualquer', repo: 'sintetica' });
  assert.match(r2.result, /ok k1/); // nem tentou a cursor-2
  contasDeMolho.set('cursor-1', Date.now() + 60_000);
  const r3 = await rodarCursor(cfgC(), { prompt: 'qualquer', repo: 'sintetica' }); // todas de molho: tenta de novo
  assert.equal(r3.ok, true);
  contasDeMolho.clear();
});

test('rodarLaco: cada pedido reivindicado acorda o Atlas (GET /healthz), sem bloquear', async () => {
  const http = await import('node:http');
  const vistos = [];
  const srv = http.createServer((req, res) => { vistos.push(req.url); res.end('{"ok":true}'); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  try {
    const api = apiFalsa([{ id: 'aaaaaaaa-0000-4000-8000-000000000001', agente: 'edwin', titulo: 'acordar', prompt: 'olá', repo: 'sintetica', tentativas: 1, ref: {} }]);
    await rodarLaco(cfg({ atlasUrl: `http://127.0.0.1:${srv.address().port}` }), api, { uma: true });
    assert.deepEqual(vistos, ['/healthz']);
    assert.equal(api.feitos.length, 1, 'o pedido seguiu normalmente');
  } finally { srv.close(); }
  // Atlas fora do ar não derruba o pedido
  const api2 = apiFalsa([{ id: 'aaaaaaaa-0000-4000-8000-000000000002', agente: 'edwin', titulo: 'sem atlas', prompt: 'olá', repo: 'sintetica', tentativas: 1, ref: {} }]);
  await rodarLaco(cfg({ atlasUrl: 'http://127.0.0.1:9' }), api2, { uma: true });
  assert.equal(api2.feitos.length, 1);
});

test('pacote do Worker (processo/11): com ref.projeto o prompt leva os 2 MDs base, o aviso fica uma vez só e sem ref nada muda', async () => {
  const { comContextoDoPedido, textoDoAviso } = await import('../src/aviso.mjs');
  const aviso = textoDoAviso();
  const pedido = { agente: 'distilla', titulo: 'x', prompt: `${aviso}\n\n---\n\nLeia a página de preços e liste os planos.`, ref: { projeto: 'painel-a2a', retorno: 'texto' } };
  const base = comContextoDoPedido(pedido.prompt, pedido.ref);
  assert.match(base, /PACOTE DE PEDIDO AO WORKER/);
  assert.match(base, /Leia a página de preços/);
  assert.equal(base.includes(aviso), false);
  assert.equal(promptDoAgente(pedido).split('MÉTODO DO GABRIEL').length, 2);
  assert.equal(comContextoDoPedido('só isto', {}), 'só isto');
});

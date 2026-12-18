// Testes do Spider gerenciado (gerenciado.mjs): ids do estado, achados novos, mensagem, SSE e um turno inteiro com a
// plataforma e o banco falsos. Sem rede e sem modelo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { carregarConfig } from '../src/config.mjs';
import { achadosNovos, acordar, acordarAtlas, eventosSse, lerAgente, mensagem } from '../src/gerenciado.mjs';

const AGORA = Date.parse('2026-11-03T12:00:00Z');
const pasta = mkdtempSync(path.join(os.tmpdir(), 'spider-gerenciado-'));
const arqEstado = path.join(pasta, 'estado.json');
writeFileSync(arqEstado, JSON.stringify({ spider: 'agent_s', spider_versao: 3, ambiente_mcp: 'env_mcp', cofre_atlas: 'vlt_1', memoria_spider: 'mem_s' }));
const cfg = carregarConfig({ env: { A2A_SUPABASE_URL: 'https://x.supabase.co', A2A_SUPABASE_KEY: 'k', SPIDER_PASTA: pasta, ANTHROPIC_API_KEY_SPIDER: 'chave', SPIDER_GERENCIADO_ESTADO: arqEstado }, home: '/nao-existe', ler: () => null });

test('lerAgente: ids do estado; sem spider, ambiente ou cofre, nada', () => {
  assert.deepEqual(lerAgente(arqEstado), { id: 'agent_s', versao: 3, ambiente: 'env_mcp', cofre: 'vlt_1', memoria: 'mem_s', atlas: undefined });
  assert.equal(lerAgente(path.join(pasta, 'nao-existe.json')), null);
  const sem = path.join(pasta, 'sem.json');
  writeFileSync(sem, JSON.stringify({ spider: 'agent_s' }));
  assert.equal(lerAgente(sem), null);
});

test('config: ligado por padrão, ronda de 240 min, estado na cópia da main', () => {
  const c = carregarConfig({ env: {}, home: '/nao-existe', ler: () => null });
  assert.equal(c.gerenciado, true);
  assert.equal(c.gerenciadoMin, 240);
  assert.match(c.gerenciadoEstado.replaceAll('\\', '/'), /\/srv\/sintetica\/sintetica\/agentes\/camadas-piloto\/estado\.json$/);
});

test('achadosNovos: só aviso e alerta que ele não viu nas últimas 24 h', () => {
  const achados = [
    { check: 'fila_parada', gravidade: 'alerta', alvo: 'vps' },
    { check: 'conta', gravidade: 'aviso', alvo: 'grok-1' },
    { check: 'latencia', gravidade: 'info', alvo: 'x' },
  ];
  const vistos = { 'conta:grok-1': new Date(AGORA - 3600e3).toISOString(), 'fila_parada:vps': new Date(AGORA - 30 * 3600e3).toISOString() };
  assert.deepEqual(achadosNovos(achados, vistos, AGORA).map((a) => a.check), ['fila_parada']);
});

test('mensagem: horário de Brasília; achado leva o JSON enxuto; revisão é o próprio pedido', () => {
  assert.match(mensagem('ronda', { agora: AGORA }), /Ronda do Spider \(03\/11 09:00 \(Brasília\)\)/);
  assert.match(mensagem('achado', { achados: [{ check: 'c', gravidade: 'aviso', alvo: 'a', detalhe: 'd', extra: 'fora' }], agora: AGORA }), /\[\{"check":"c","gravidade":"aviso","alvo":"a","detalhe":"d"\}\]/);
  assert.equal(mensagem('revisao', { pedido: 'o pedido' }), 'o pedido');
});

const corpoSse = (eventos) => (async function* () {
  const t = new TextEncoder();
  for (const e of eventos) yield t.encode(`event: m\ndata: ${JSON.stringify(e)}\n\n`);
})();

test('eventosSse: um objeto por bloco, ignora o que não é JSON', async () => {
  const lidos = [];
  for await (const e of eventosSse((async function* () { yield new TextEncoder().encode('data: {"a":1}\n\ndata: ping\n\ndata: {"b"'); yield new TextEncoder().encode(':2}\n\n'); })())) lidos.push(e);
  assert.deepEqual(lidos, [{ a: 1 }, { b: 2 }]);
});

function plataformaFalsa({ parada = 'end_turn', listCost = '3' } = {}) {
  const chamadas = [];
  const fetchImpl = async (url, op = {}) => {
    const corpo = op.body ? JSON.parse(op.body) : undefined;
    chamadas.push({ url: String(url).replace('https://api.anthropic.com', ''), metodo: op.method ?? 'GET', corpo, beta: op.headers?.['anthropic-beta'] });
    const u = String(url);
    if (u.endsWith('/v1/sessions') && op.method === 'POST') return Response.json({ id: 'sesn_1', usage: { list_cost: { amount: '0' } } });
    if (u.endsWith('/events/stream')) {
      return new Response(corpoSse([
        { type: 'agent.mcp_tool_result', content: [{ type: 'text', text: JSON.stringify({ status: 'feito', atlas: { custo_usd: 0.004 } }) }] },
        { type: 'span.model_request_end', model_usage: { input_tokens: 10, output_tokens: 1000, cache_creation_input_tokens: 2000, cache_read_input_tokens: 20000 } },
        { type: 'agent.message', content: [{ type: 'text', text: 'grok-1 sem crédito até 05/11 00:00 (Brasília).' }] },
        { type: 'session.status_idle', stop_reason: { type: parada } },
      ]));
    }
    if (u.endsWith('/events') && op.method === 'POST') return Response.json({});
    if (u.endsWith('/v1/sessions/sesn_1')) return Response.json({ id: 'sesn_1', usage: { list_cost: { amount: listCost } } });
    return new Response('{}', { status: 404 });
  };
  return { fetchImpl, chamadas };
}

test('acordar: abre a sessão do dia com memória e cofre, junta texto e Atlas, registra com a conta vega', async () => {
  const p = plataformaFalsa();
  const registros = [];
  const rpc = async (nome, corpo) => { registros.push({ nome, corpo }); return {}; };
  const estado = {};
  const achados = [{ check: 'conta', gravidade: 'aviso', alvo: 'grok-1', detalhe: 'sem crédito' }];
  const r = await acordar({ cfg, rpc, estado, motivo: 'achado', achados, fetchImpl: p.fetchImpl, agora: AGORA });
  const criar = p.chamadas.find((c) => c.url === '/v1/sessions');
  assert.deepEqual(criar.corpo.agent, { type: 'agent', id: 'agent_s', version: 3 });
  assert.equal(criar.corpo.environment_id, 'env_mcp');
  assert.deepEqual(criar.corpo.vault_ids, ['vlt_1']);
  assert.equal(criar.corpo.resources[0].access, 'read_only');
  assert.equal(criar.beta, 'managed-agents-2026-04-01');
  assert.match(r.texto, /grok-1/);
  assert.equal(r.atlas.chamadas, 1);
  // tokens: 10*2 + 1000*10 + 2000*2.5 + 20000*0.2 = 19020 por milhão = US$0,01902; o list_cost andou 3 centavos: vale o maior
  assert.equal(r.custo_usd, 0.03);
  const reg = registros.find((x) => x.nome === 'spider_execucao_registrar').corpo.p;
  assert.equal(reg.conta, 'vega');
  assert.equal(reg.purpose, 'spider-gerenciado:achado');
  assert.equal(reg.tipo, 'gerenciado');
  assert.equal(reg.resultado, 'ok');
  assert.ok(estado.gerenciado.vistos['conta:grok-1']);
  assert.equal(estado.gerenciado.sessao.dia, '2026-11-03');
  // no mesmo dia, a mesma sessão
  await acordar({ cfg, rpc, estado, motivo: 'ronda', fetchImpl: p.fetchImpl, agora: AGORA + 3600e3 });
  assert.equal(p.chamadas.filter((c) => c.url === '/v1/sessions').length, 1);
});

test('acordar: sessão sem orçamento abre outra e tenta de novo', async () => {
  let vez = 0;
  const p = plataformaFalsa({ parada: 'end_turn' });
  const fetchImpl = async (url, op) => (String(url).endsWith('/events/stream') && vez++ === 0 ? plataformaFalsa({ parada: 'budget_reached' }).fetchImpl(url, op) : p.fetchImpl(url, op));
  const estado = { gerenciado: { vistos: {}, sessao: { id: 'sesn_1', dia: '2026-11-03', centavos: 0 } } };
  const r = await acordar({ cfg, rpc: async () => ({}), estado, motivo: 'ronda', fetchImpl, agora: AGORA });
  assert.equal(r.parada, 'end_turn');
  assert.equal(p.chamadas.filter((c) => c.url === '/v1/sessions').length, 1);
});

test('revisão diária com o Spider gerenciado no ar: vira turno da sessão do dia, não vai à API de mensagens', async () => {
  const { revisaoDiaria } = await import('../src/ia.mjs');
  const p = plataformaFalsa();
  const rpc = async (nome) => (nome === 'spider_logs' ? { janela: { horas: 24 } } : {});
  const r = await revisaoDiaria({ rpc, cfg, achadosRecentes: [], fetchImpl: p.fetchImpl, estado: {} });
  assert.equal(r.gerenciado, true);
  assert.ok(!p.chamadas.some((c) => c.url === '/v1/messages'));
  assert.ok(p.chamadas.some((c) => c.url === '/v1/sessions/sesn_1/events' && c.corpo.events[0].content[0].text.includes('{dados}') === false));
});

test('acordarAtlas: bate no /healthz até responder (a máquina do Fly dorme sem uso); sem URL, nada', async () => {
  const urls = [];
  let vez = 0;
  const fetchImpl = async (u) => { urls.push(u); if (vez++ < 2) throw new Error('subindo'); return new Response('{"ok":true}'); };
  assert.equal(await acordarAtlas('https://sintetica-atlas.fly.dev/mcp', fetchImpl, { pausaMs: 1 }), true);
  assert.deepEqual([...new Set(urls)], ['https://sintetica-atlas.fly.dev/healthz']);
  assert.equal(urls.length, 3);
  assert.equal(await acordarAtlas(undefined, fetchImpl), false);
  assert.equal(await acordarAtlas('https://x/mcp', async () => new Response('', { status: 502 }), { tentativas: 2, pausaMs: 1 }), false);
});

test('semGrupoInativo: bot central do grupo sem crédito vira informação, sem pedido de log; o do grupo ativo segue', async () => {
  const { semGrupoInativo } = await import('../src/ronda.mjs');
  const dossie = { agentes: [
    { slug: 'grok-task-giver', tipo: 'grok_bot', camada: 'diretor' },
    { slug: 'grok-task-giver-b', tipo: 'grok_bot', camada: 'diretor' },
    { slug: 'vps-x', tipo: 'other', camada: 'agente' },
  ] };
  const achados = [
    { check: 'log_ausente', gravidade: 'aviso', alvo: 'grok-task-giver', conserto: 'pedir_log', detalhe: 'sem log' },
    { check: 'log_ausente', gravidade: 'aviso', alvo: 'grok-task-giver-b', conserto: 'pedir_log', detalhe: 'sem log' },
    { check: 'log_ausente', gravidade: 'aviso', alvo: 'vps-x', conserto: 'pedir_log', detalhe: 'sem log' },
  ];
  const r = semGrupoInativo(achados, dossie, 'secundaria');
  assert.deepEqual(r.map((a) => [a.alvo, a.gravidade, a.conserto]), [['grok-task-giver', 'info', 'nenhum'], ['grok-task-giver-b', 'aviso', 'pedir_log'], ['vps-x', 'aviso', 'pedir_log']]);
  assert.deepEqual(semGrupoInativo(achados, dossie, null), achados);
});

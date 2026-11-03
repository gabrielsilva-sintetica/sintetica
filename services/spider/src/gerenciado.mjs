// O Spider gerenciado (Claude Platform, conta do Fernando) rodando o tempo inteiro, sozinho, a partir deste daemon (ordem
// do Gabriel, 03/11: "a ideia principal do Spider é ser um agente que roda o tempo inteiro, independente dos demais, e não
// subagente de algum outro; mas claro, ele conecta o tempo inteiro no Atlas"). O código continua fazendo o que é de código
// (sondas, ronda, auditor, caça); o agente gerenciado é a cabeça: uma sessão por dia (Brasília), acordada
//  - pela ronda dele (SPIDER_GERENCIADO_MIN): confere pelo Atlas contas, fila, custo, agentes parados e falhas;
//  - por achado novo da ronda de código (alerta ou aviso que ele não viu nas últimas 24 h), juntados por SPIDER_GERENCIADO_ACHADO_MIN;
//  - pela revisão diária (SPIDER_REVISAO_HORA), que antes ia direto na API de mensagens.
// Ele lê e conserta pelo Atlas (MCP, cofre da sessão). Cada turno vira execução em `spider_execucoes` e linha em
// `llm_usage` (conta `vega`, purpose `spider-gerenciado:<motivo>`). Sem dependências: REST da plataforma com `fetch`.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { cortar, emBrasilia, log } from './util.mjs';
import { comAviso } from './aviso.mjs';
import { execucaoDeClaude, registrarExecucao } from './execucoes.mjs';

const API = 'https://api.anthropic.com';
const BETA = 'managed-agents-2026-04-01';
// US$ por milhão de tokens do Sonnet 5.5 (escrita do cache de 5 min); o conselheiro Opus entra pela diferença do `list_cost`
const SONNET = { e: 2, s: 10, w: 2.5, r: 0.2 };

/** Ids do Spider gerenciado em `agentes/camadas-piloto/estado.json` (o mesmo arquivo do chat do painel). */
export function lerAgente(arquivo) {
  if (!arquivo || !existsSync(arquivo)) return null;
  try {
    const e = JSON.parse(readFileSync(arquivo, 'utf8'));
    if (!e.spider || !e.ambiente_mcp || !e.cofre_atlas) return null;
    return { id: e.spider, versao: e.spider_versao, ambiente: e.ambiente_mcp, cofre: e.cofre_atlas, memoria: e.memoria_spider, atlas: e.atlas_mcp_url };
  } catch { return null; }
}

/**
 * Acorda o Atlas antes do turno. No Fly ele dorme sem uso (decisão do Gabriel, 03/11; infra/atlas/README.md: "toda execução
 * de qualquer agente precisa acordar o Atlas"); sem isso a primeira chamada MCP pega a máquina subindo e volta 502.
 */
export async function acordarAtlas(urlMcp, fetchImpl = fetch, { tentativas = 10, pausaMs = 3000 } = {}) {
  if (!urlMcp) return false;
  const saude = urlMcp.replace(/\/mcp\/?$/, '') + '/healthz';
  for (let i = 0; i < tentativas; i += 1) {
    try {
      const r = await fetchImpl(saude, { signal: AbortSignal.timeout(15_000) });
      if (r.ok) return true;
    } catch { /* subindo: tenta de novo */ }
    await new Promise((ok) => setTimeout(ok, pausaMs));
  }
  return false;
}

export const chaveDoAchado = (a) => `${a.check}:${a.alvo ?? ''}`;

/** Avisos e alertas que o Spider gerenciado não viu nas últimas `horas` (o resto ele já tem na sessão do dia). */
export function achadosNovos(achados, vistos = {}, agora = Date.now(), horas = 24) {
  return achados.filter((a) => (a.gravidade === 'alerta' || a.gravidade === 'aviso') && !(Date.parse(vistos[chaveDoAchado(a)] ?? 0) > agora - horas * 3600e3));
}

const enxuto = (a) => ({ check: a.check, gravidade: a.gravidade, alvo: a.alvo, detalhe: cortar(a.detalhe, 400), causa: a.causa, correcao: a.correcao });

/** O texto de cada turno. Fixo no formato, para o Spider reconhecer o motivo; os dados vão em JSON enxuto. */
export function mensagem(motivo, { achados = [], pedido, agora = Date.now() } = {}) {
  const { dia, hora } = emBrasilia(agora);
  const quando = `${dia.slice(8)}/${dia.slice(5, 7)} ${hora} (Brasília)`;
  if (motivo === 'revisao') return pedido;
  if (motivo === 'achado') {
    return `Achado novo da ronda de código (${quando}). Investigue pelo Atlas só o que o dado pede, diga a causa provável e o conserto, e mande o conserto à fila da VPS quando for claro.\n${JSON.stringify(achados.map(enxuto))}`;
  }
  return comAviso(`Ronda do Spider (${quando}). Confira pelo Atlas, num pedido por assunto e do mais barato ao mais caro: contas sem crédito ou desconectadas, fila da VPS parada, custo fora do padrão desde a sua última ronda, agentes e bots parados na hora errada, falhas repetidas. Responda só o que mudou desde a sua última ronda de hoje; sem novidade, diga "sem novidade" em uma linha.${achados.length ? `\nAchados abertos da ronda de código: ${JSON.stringify(achados.map(enxuto))}` : ''}`);
}

/** Lê eventos SSE (`data: {...}`) de um corpo de resposta, um objeto por evento. */
export async function* eventosSse(corpo) {
  const dec = new TextDecoder();
  let resto = '';
  for await (const pedaco of corpo) {
    resto += dec.decode(pedaco, { stream: true });
    let i;
    while ((i = resto.indexOf('\n\n')) >= 0) {
      const bloco = resto.slice(0, i);
      resto = resto.slice(i + 2);
      const dados = bloco.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trimStart()).join('\n');
      if (!dados) continue;
      try { yield JSON.parse(dados); } catch { /* evento não-JSON (ping): ignora */ }
    }
  }
}

function cabecalhos(chave, extra = {}) {
  return { 'x-api-key': chave, 'anthropic-version': '2023-06-01', 'anthropic-beta': BETA, 'content-type': 'application/json', ...extra };
}

async function chamar(cfg, fetchImpl, metodo, caminho, corpo) {
  const r = await fetchImpl(`${API}${caminho}`, { method: metodo, headers: cabecalhos(cfg.apiChave), body: corpo ? JSON.stringify(corpo) : undefined, signal: AbortSignal.timeout(60_000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(`plataforma respondeu ${r.status}: ${j?.error?.message ?? 'sem detalhe'}`.slice(0, 300)), { status: r.status });
  return j;
}

/** Abre a sessão do dia (memória fixa só leitura, cofre do Atlas, orçamento em centavos). */
export async function abrirSessao(cfg, agente, fetchImpl = fetch, agora = Date.now()) {
  const { dia } = emBrasilia(agora);
  const s = await chamar(cfg, fetchImpl, 'POST', '/v1/sessions', {
    agent: { type: 'agent', id: agente.id, ...(agente.versao ? { version: agente.versao } : {}) },
    environment_id: agente.ambiente,
    vault_ids: [agente.cofre],
    title: `Spider: dia ${dia.slice(8)}/${dia.slice(5, 7)} (VPS, o tempo inteiro)`,
    budget: { type: 'limit', max_list_cost: { amount: String(cfg.gerenciadoTetoCentavos), currency: 'USD' } },
    ...(agente.memoria ? { resources: [{ type: 'memory_store', memory_store_id: agente.memoria, access: 'read_only', instructions: 'Memória fixa do Spider: quem é quem, onde roda cada peça, contas (só rótulos), modelos e decisões.' }] } : {}),
  });
  return { id: s.id, dia, centavos: Number(s.usage?.list_cost?.amount ?? 0) };
}

/** Um turno: abre o fluxo, manda a mensagem e junta texto, uso, chamadas ao Atlas e o motivo da parada. */
export async function turno(cfg, sessao, texto, fetchImpl = fetch) {
  const ctl = new AbortController();
  const tempo = setTimeout(() => ctl.abort(), cfg.gerenciadoTurnoS * 1000);
  const r = { texto: '', uso: { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }, atlas: { chamadas: 0, custo_usd: 0 }, conselheiro: false, parada: null };
  try {
    const fluxo = await fetchImpl(`${API}/v1/sessions/${sessao.id}/events/stream`, { headers: cabecalhos(cfg.apiChave, { accept: 'text/event-stream' }), signal: ctl.signal });
    if (!fluxo.ok || !fluxo.body) throw Object.assign(new Error(`fluxo da sessão respondeu ${fluxo.status}`), { status: fluxo.status });
    await chamar(cfg, fetchImpl, 'POST', `/v1/sessions/${sessao.id}/events`, { events: [{ type: 'user.message', content: [{ type: 'text', text: texto }] }] });
    for await (const ev of eventosSse(fluxo.body)) {
      if (ev.type === 'agent.message') r.texto += (ev.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('');
      else if (ev.type === 'span.model_request_end') {
        const u = ev.model_usage ?? {};
        for (const k of Object.keys(r.uso)) r.uso[k] += Number(u[k] ?? 0);
      } else if (ev.type === 'agent.mcp_tool_result') {
        r.atlas.chamadas += 1;
        try { r.atlas.custo_usd += Number(JSON.parse((ev.content ?? []).map((b) => b.text ?? '').join(''))?.atlas?.custo_usd ?? 0); } catch { /* resultado sem JSON */ }
      } else if (ev.type === 'session.thread_created' && /advisor/i.test(String(ev.agent_name ?? ev.thread_name ?? ''))) r.conselheiro = true;
      else if (ev.type === 'session.status_idle') { r.parada = ev.stop_reason?.type ?? 'idle'; break; }
      else if (ev.type === 'session.status_terminated') { r.parada = 'terminated'; break; }
    }
  } finally {
    clearTimeout(tempo);
    ctl.abort();
  }
  if (!r.parada) r.parada = 'tempo_esgotado';
  return r;
}

export const custoDosTokens = (u) => (u.input_tokens * SONNET.e + u.output_tokens * SONNET.s + u.cache_creation_input_tokens * SONNET.w + u.cache_read_input_tokens * SONNET.r) / 1e6;

/**
 * Acorda o Spider gerenciado. `estado.gerenciado` guarda a sessão do dia e os achados já vistos (sobrevive ao reinício).
 * Devolve o turno com custo; registra a execução. Sessão de outro dia, encerrada ou sem orçamento: abre outra e tenta de novo.
 */
// Um turno por vez na sessão do dia: a ronda dele, o achado novo e a revisão diária entram em fila.
let fila = Promise.resolve();
export function acordar(args) {
  const vez = fila.then(() => acordarAgora(args));
  fila = vez.catch(() => undefined);
  return vez;
}

async function acordarAgora({ cfg, rpc, estado, motivo, achados = [], pedido, fetchImpl = fetch, agora = Date.now() }) {
  const agente = lerAgente(cfg.gerenciadoEstado);
  if (!agente) throw new Error(`Spider gerenciado sem ids em ${cfg.gerenciadoEstado} (spider, ambiente_mcp, cofre_atlas)`);
  if (!cfg.apiChave) throw new Error('falta ANTHROPIC_API_KEY_SPIDER (conta do Fernando) para o Spider gerenciado');
  const g = (estado.gerenciado ??= { vistos: {} });
  const texto = mensagem(motivo, { achados, pedido, agora });
  if (cfg.seco) return { seco: true, texto };
  const inicio = Date.now();
  if (!(await acordarAtlas(agente.atlas, fetchImpl))) log('erro', 'spider gerenciado: o Atlas não respondeu ao /healthz; o turno segue e ele diz o que não conseguiu', { atlas: agente.atlas });
  let r;
  for (let tentativa = 0; tentativa < 2; tentativa += 1) {
    if (!g.sessao || g.sessao.dia !== emBrasilia(agora).dia || tentativa > 0) {
      g.sessao = await abrirSessao(cfg, agente, fetchImpl, agora);
      log('info', 'spider gerenciado: sessão do dia aberta', { sessao: g.sessao.id });
    }
    try {
      r = await turno(cfg, g.sessao, texto, fetchImpl);
    } catch (e) {
      if (tentativa === 0 && [400, 404, 409].includes(e.status)) { log('erro', 'spider gerenciado: sessão não aceitou, abrindo outra', { erro: String(e.message) }); continue; }
      throw e;
    }
    if (tentativa === 0 && (r.parada === 'budget_reached' || r.parada === 'terminated')) continue;
    break;
  }
  // custo: tokens pelo preço do Sonnet; se o `list_cost` da sessão andou mais (conselheiro Opus), vale a diferença
  let centavos = g.sessao.centavos;
  try { centavos = Number((await chamar(cfg, fetchImpl, 'GET', `/v1/sessions/${g.sessao.id}`)).usage?.list_cost?.amount ?? centavos); } catch { /* fica o dos tokens */ }
  const custo = Math.max(custoDosTokens(r.uso), (centavos - g.sessao.centavos) / 100);
  g.sessao.centavos = centavos;
  for (const a of achados) g.vistos[chaveDoAchado(a)] = new Date(agora).toISOString();
  for (const [k, v] of Object.entries(g.vistos)) if (Date.parse(v) < agora - 48 * 3600e3) delete g.vistos[k];
  g.ultimoTurno = { em: new Date(agora).toISOString(), motivo, parada: r.parada, custo_usd: Number(custo.toFixed(6)), atlas: r.atlas, conselheiro: r.conselheiro };
  const exec = execucaoDeClaude({
    tipo: 'gerenciado', achado: `spider-gerenciado:${motivo}`, alvo: 'frota', inicio, ms: Date.now() - inicio,
    resultado: r.parada === 'end_turn' ? 'ok' : 'erro', detalhe: cortar(r.texto || `sem texto (parada: ${r.parada})`, 8000),
    saida: { modelUsage: { 'claude-sonnet-5-5': {} }, usage: r.uso, total_cost_usd: custo, session_id: g.sessao.id },
  });
  exec.conta = 'vega';
  exec.purpose = `spider-gerenciado:${motivo}`;
  await registrarExecucao(rpc, cfg, exec);
  return { ...r, custo_usd: custo, sessao: g.sessao.id };
}

/** Caminho padrão do estado dos agentes gerenciados: a cópia da main na VPS. */
export const estadoPadrao = (repo) => path.join(repo, 'agentes', 'camadas-piloto', 'estado.json');

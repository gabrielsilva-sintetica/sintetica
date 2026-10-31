// O Spider pede o log que falta. Quem leva a mensagem é o Grok Bot que hospeda o agente (`painel.talk_to_agent`, a mesma
// função que o Vega usa), com `author: 'spider'` e `intent: 'ask'`. A resposta volta como mensagem do agente
// (`agent_messages`, direção from_agent) e a próxima ronda a lê no dossiê. Intervalo mínimo por agente: `pedirLogMin`.
import { minutosDesde } from './util.mjs';

export function textoDoPedido(a) {
  return [
    `Spider aqui (rotina de logs da frota). ${a.detalhe}.`,
    'Responda em até 15 linhas, só com o que aconteceu desde a sua última mensagem:',
    '1. o que você executou e quanto demorou cada coisa;',
    '2. erros, tentativas repetidas e esperas (com o texto do erro);',
    '3. o que ficou parado esperando outro agente ou conta;',
    '4. o que poderia ter rodado em paralelo (chats, worktrees, branches, Workers livres);',
    '5. o que você faria diferente na próxima.',
    'Não pare o que está fazendo: responda quando houver um intervalo.',
  ].join('\n');
}

/** Dos achados `pedir_log`, escolhe os que podem receber pedido agora (respeita o intervalo e o máximo por ronda). */
export function escolherPedidos(achados, d, cfg, agora = Date.now()) {
  if (!cfg.pedirLogs) return [];
  const porSlug = new Map((d.agentes ?? []).map((a) => [a.slug, a]));
  const escolhidos = [];
  for (const a of achados.filter((x) => x.conserto === 'pedir_log')) {
    if (escolhidos.length >= cfg.pedirLogPorRonda) break;
    const ag = porSlug.get(a.alvo);
    const desde = minutosDesde(ag?.ultimo_pedido_do_spider_em, agora);
    if (desde !== null && desde < cfg.pedirLogMin) continue;
    escolhidos.push(a);
  }
  return escolhidos;
}

/** Envia os pedidos. Devolve [{alvo, ok, bot?, erro?}]. No modo seco só lista. */
export async function pedirLogs(escolhidos, rpc, cfg) {
  const resultado = [];
  for (const a of escolhidos) {
    if (cfg.seco) { resultado.push({ alvo: a.alvo, ok: true, seco: true }); continue; }
    try {
      const r = await rpc('talk_to_agent', { p: { agent: a.alvo, intent: 'ask', author: 'spider', text: textoDoPedido(a), context: { origem: 'spider', check: a.check } } });
      resultado.push({ alvo: a.alvo, ok: true, bot: r?.bot, comando: r?.command_id });
    } catch (e) {
      resultado.push({ alvo: a.alvo, ok: false, erro: String(e?.message ?? e) });
    }
  }
  return resultado;
}

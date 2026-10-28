// Agente FALSO para os testes e2e do chat: fala o contrato do serviço do agente (docs/integracoes/agente.md §4–§6)
// sem chamar modelo nenhum. A painel-api (real) chama `POST /v1/chat/turn` aqui e repassa o SSE ao navegador.
//
// Roteiros pelo texto da mensagem:
//   "despachar:<código do packet>"  cria a pending_action na porta interna da API (como o agente real) e termina
//                                   esperando o clique (confirmation_request + done awaiting_confirmation);
//   "queda ..."                     manda dois pedaços e derruba a conexão sem `done` (queda no meio do turno);
//   "erro ..."                      manda `error` cost_ceiling + `done`;
//   "lento ..."                     texto devagar (para testar o botão parar);
//   qualquer outro                  scout delegado lê projetos, manager responde em 5 pedaços com intervalo, usage, done.
// `action_result` (depois do clique) confere o estado da ação na API e responde com texto.
//
// Variáveis (só nomes): PORT, PAINEL_API_URL, PAINEL_INTERNAL_KEY.
import http from 'node:http';

const PORTA = Number(process.env.PORT);
const API = (process.env.PAINEL_API_URL ?? '').replace(/\/+$/, '');
const CHAVE = process.env.PAINEL_INTERNAL_KEY ?? '';
const PASSO_MS = Number(process.env.AGENTE_FALSO_PASSO_MS ?? 300);

if (!PORTA || !API || !CHAVE) {
  console.error('agente-falso: defina PORT, PAINEL_API_URL e PAINEL_INTERNAL_KEY');
  process.exit(1);
}

const emAndamento = new Set();
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

function envelope(res, status, code, message) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: { code, message, details: [], request_id: null } }));
}

function abrirSse(res) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform' });
  let id = 0;
  return {
    enviar: (evento, dados) => {
      if (!res.destroyed) res.write(`id: ${++id}\nevent: ${evento}\ndata: ${JSON.stringify(dados)}\n\n`);
    },
    fim: () => res.end(),
  };
}

const layerManager = { layer: 'manager', model: 'claude-opus-5-5', effort: 'medium', delegated: false };

function uso(corpo, custo = 0.0123) {
  const gasto = Number(corpo.thread_spent_usd ?? 0) + custo;
  return {
    layer: 'manager',
    model: 'claude-opus-5-5',
    input_tokens: 1200,
    output_tokens: 40,
    cache_creation_input_tokens: 0,
    cache_read_input_tokens: 900,
    cost_usd: custo,
    thread_spent_usd: gasto,
    ceiling_usd: 1.2,
  };
}

const fim = (corpo, motivo = 'end_turn', rounds = 0) => ({
  stop_reason: motivo,
  turn_cost_usd: 0.0123,
  thread_spent_usd: Number(corpo.thread_spent_usd ?? 0) + 0.0123,
  tool_rounds: rounds,
});

async function internoApi(rota, metodo, sessao, corpo, idem) {
  const cab = { Authorization: `Bearer ${CHAVE}`, 'X-Painel-Session': sessao, 'Content-Type': 'application/json' };
  if (idem) cab['Idempotency-Key'] = idem;
  const r = await fetch(`${API}/v1/interno/${rota}`, { method: metodo, headers: cab, body: corpo ? JSON.stringify(corpo) : undefined });
  const texto = await r.text();
  let json = null;
  try {
    json = JSON.parse(texto);
  } catch {
    /* corpo fora do JSON */
  }
  return { status: r.status, json };
}

async function roteiroPadrao(s, corpo, texto) {
  s.enviar('layer', { layer: 'scout', model: 'claude-haiku-5-5', effort: 'low', delegated: true });
  s.enviar('tool_call', { tool_use_id: 'toolu_e2e_1', name: 'listar_projetos', class: 'read', summary: 'Lê os projetos ativos no banco do painel' });
  await espera(PASSO_MS / 2);
  s.enviar('tool_result', { tool_use_id: 'toolu_e2e_1', name: 'listar_projetos', ok: true, summary: 'Projetos lidos' });
  s.enviar('layer', layerManager);
  const pedacos = ['Primeiro pedaço. ', 'Segundo pedaço. ', 'Terceiro pedaço. ', 'Quarto pedaço. ', `Fim da resposta a: ${texto.slice(0, 60)}`];
  for (const p of pedacos) {
    await espera(PASSO_MS);
    s.enviar('text_delta', { text: p });
  }
  s.enviar('usage', uso(corpo));
  s.enviar('done', fim(corpo, 'end_turn', 1));
  s.fim();
}

async function roteiroDespacho(s, corpo, sessao, codigo) {
  s.enviar('layer', layerManager);
  s.enviar('tool_call', { tool_use_id: 'toolu_e2e_2', name: 'despachar_packet', class: 'confirm', summary: `Despachar o packet ${codigo} ao Claude Code` });
  const r = await internoApi('pending-actions', 'POST', sessao, {
    thread_id: corpo.thread_id,
    tool: 'despachar_packet',
    args: { packet_code: codigo },
    summary: `Despachar o packet ${codigo} ao Claude Code`,
  }, `${corpo.thread_id}:${codigo}:${Date.now()}`);
  if (r.status >= 300 || !r.json?.id) {
    s.enviar('error', { code: 'upstream_failed', message: `A porta interna recusou a confirmação (${r.status}).` });
    s.enviar('done', fim(corpo, 'error'));
    return s.fim();
  }
  s.enviar('confirmation_request', {
    action_id: r.json.id,
    tool: 'despachar_packet',
    summary: `Despachar o packet ${codigo} ao Claude Code`,
    expires_at: r.json.expires_at ?? null,
  });
  s.enviar('usage', uso(corpo));
  s.enviar('done', fim(corpo, 'awaiting_confirmation', 1));
  s.fim();
}

async function roteiroAcao(s, corpo, sessao) {
  const m = corpo.message;
  const estado = await internoApi(`pending-actions/${m.action_id}`, 'GET', sessao);
  s.enviar('layer', layerManager);
  await espera(PASSO_MS / 2);
  s.enviar('text_delta', {
    text: `Decisão ${m.decision} (painel: ${estado.json?.status ?? '?'}). ${m.detail ?? ''}`.trim(),
  });
  s.enviar('usage', uso(corpo, 0.004));
  s.enviar('done', fim(corpo));
  s.fim();
}

async function roteiroQueda(s, res, corpo) {
  s.enviar('layer', layerManager);
  await espera(PASSO_MS);
  s.enviar('text_delta', { text: 'Iniciando análise preliminar… ' });
  await espera(PASSO_MS);
  s.enviar('text_delta', { text: 'Conectando ao gateway do Fly… ' });
  await espera(PASSO_MS);
  res.socket?.destroy(); // queda no meio do turno: sem `done`, sem fim de fluxo
}

async function roteiroLento(s, corpo) {
  s.enviar('layer', layerManager);
  for (let i = 1; i <= 20; i += 1) {
    await espera(400);
    s.enviar('text_delta', { text: `parte-lenta-${i} ` });
  }
  s.enviar('done', fim(corpo));
  s.fim();
}

async function turno(req, res, bruto) {
  const auth = req.headers.authorization ?? '';
  const sessao = String(req.headers['x-painel-session'] ?? '');
  if (auth !== `Bearer ${CHAVE}` || !sessao) return envelope(res, 401, 'unauthorized', 'Credencial inválida.');
  let corpo;
  try {
    corpo = JSON.parse(bruto);
  } catch {
    return envelope(res, 400, 'validation_failed', 'Corpo JSON inválido.');
  }
  const thread = String(corpo.thread_id ?? '');
  if (emAndamento.has(thread)) return envelope(res, 409, 'conflict', 'Já existe uma resposta em andamento nesta conversa.');
  emAndamento.add(thread);
  res.on('close', () => emAndamento.delete(thread));

  const s = abrirSse(res);
  const m = corpo.message ?? {};
  try {
    if (m.kind === 'action_result') return await roteiroAcao(s, corpo, sessao);
    const texto = String(m.text ?? '');
    const despacho = /^despachar:([A-Za-z0-9-]+)/.exec(texto);
    if (despacho) return await roteiroDespacho(s, corpo, sessao, despacho[1]);
    if (/^queda/i.test(texto)) return await roteiroQueda(s, res, corpo);
    if (/^lento/i.test(texto)) return await roteiroLento(s, corpo);
    if (/^erro/i.test(texto)) {
      s.enviar('layer', layerManager);
      s.enviar('error', { code: 'cost_ceiling', message: 'O teto de custo da conversa foi atingido.' });
      s.enviar('done', fim(corpo, 'cost_ceiling'));
      return s.fim();
    }
    return await roteiroPadrao(s, corpo, texto);
  } catch (err) {
    s.enviar('error', { code: 'internal', message: 'O agente falso falhou.' });
    s.enviar('done', fim(corpo, 'error'));
    s.fim();
    console.error('agente-falso:', err instanceof Error ? err.message : err);
  }
}

http
  .createServer((req, res) => {
    if (req.method === 'GET' && (req.url === '/healthz' || req.url === '/readyz')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end('{"status":"ok"}');
    }
    if (req.method === 'POST' && req.url === '/v1/chat/turn') {
      const partes = [];
      req.on('data', (p) => partes.push(p));
      req.on('end', () => void turno(req, res, Buffer.concat(partes).toString('utf8')));
      return;
    }
    envelope(res, 404, 'not_found', 'Rota desconhecida.');
  })
  .listen(PORTA, '127.0.0.1', () => console.log(`agente-falso em http://127.0.0.1:${PORTA}`));

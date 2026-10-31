// Repositório pelo Cloud Cursor, pela CLI (regra do Gabriel, 31/10: "Cloud Cursor quando quiser por CLI (que é o mais ideal
// acima de tudo para os agentes do painel)"). Para Diretores, Gerentes e bots:
//   a2a repo achar --q <nome> [--repo dono/nome] [--limite 12]      índice dos repositórios (painel.repo_achar, sem IA, ~0)
//   a2a cursor ler --pedido "..." [--repo dono/nome] [--nome "..."]   leitura por um agente livre (VPS e Grok VM primeiro)
//   a2a cursor alterar --pedido "..." --branch cursor/x [--repo ...]  mudança numa branch com commit e push, sem PR
// Os agentes já existem (criados na tela, nos workers da VPS e da Grok VM); o follow-up pela API sai pelo plano. Cada
// execução fica em painel.cursor_execucoes (origem frota). Chaves: CURSOR_API_KEY_SINTETICA (cursor-2) e CURSOR_API_KEY (cursor-1).
import { ErroDeUso } from './dados.js';

const API = (process.env.CURSOR_API_URL || 'https://api.cursor.com').replace(/\/+$/, '');
const TERMINAIS = new Set(['FINISHED', 'COMPLETED', 'FAILED', 'ERROR', 'CANCELLED', 'CANCELED', 'EXPIRED']);
const donoNome = (u) => String(u || '').replace(/\.git$/, '').split(/[/:]/).filter(Boolean).slice(-2).join('/').toLowerCase();

export function contas(env = process.env) {
  const c = [];
  if (env.CURSOR_API_KEY_SINTETICA) c.push({ rotulo: 'cursor-2', chave: env.CURSOR_API_KEY_SINTETICA });
  if (env.CURSOR_API_KEY) c.push({ rotulo: 'cursor-1', chave: env.CURSOR_API_KEY });
  return c;
}

/** Agentes livres do repositório: os das nossas máquinas (VPS, Grok VM) antes dos da nuvem. Exportada para teste. */
export function livres(itens, repo) {
  const alvo = donoNome(repo);
  const ok = (itens || []).filter((a) => String(a.status || '').toUpperCase() === 'IDLE' && (a.repos || []).some((r) => donoNome(r.url) === alvo));
  return [...ok.filter((a) => a.env?.type === 'machine'), ...ok.filter((a) => a.env?.type !== 'machine')];
}

async function api(conta, metodo, caminho, corpo, f = fetch) {
  const r = await f(`${API}${caminho}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${conta.chave}`, 'Content-Type': 'application/json' },
    ...(corpo ? { body: JSON.stringify(corpo) } : {}),
    signal: AbortSignal.timeout(30_000),
  });
  const t = await r.text();
  let j = null; try { j = JSON.parse(t); } catch { /* não-JSON */ }
  return { status: r.status, json: j };
}

export function textoDoPedido(modo, pedido, branch) {
  return modo === 'ler'
    ? `Antes de tudo, rode: git fetch origin main && git checkout --detach FETCH_HEAD.\nSOMENTE LEITURA: não altere nada, sem commit nem push. Responda só o que o pedido pede, curto, com caminhos.\n\nPEDIDO:\n${pedido}`
    : `Antes de tudo, rode: git fetch origin main && git checkout -B ${branch} FETCH_HEAD.\nTrabalhe na branch ${branch}, faça commit e push dela, sem PR e sem tocar a main. Siga o CLAUDE.md e o MD da pasta. No fim: o que mudou, arquivos, branch e commit.\n\nPEDIDO:\n${pedido}`;
}

async function rodarNoCursor(ctx, flags, modo, f = fetch) {
  const pedido = flags.pedido;
  if (typeof pedido !== 'string' || pedido.length < 5) throw new ErroDeUso('Informe --pedido "..." (o pedido completo, autossuficiente).');
  const repo = typeof flags.repo === 'string' ? flags.repo : 'gabrielsilva-sintetica/sintetica';
  const branch = typeof flags.branch === 'string' ? flags.branch : `cursor/frota-${Date.now().toString(36).slice(-5)}`;
  const espera = Number(flags.esperar ?? 240);
  const cs = contas();
  if (!cs.length) throw new ErroDeUso('Sem chave do Cursor no ambiente (CURSOR_API_KEY_SINTETICA ou CURSOR_API_KEY).');
  const texto = textoDoPedido(modo, pedido, branch);
  const t0 = Date.now();
  for (const conta of cs) {
    const lista = await api(conta, 'GET', '/v1/agents?limit=100', null, f);
    for (const a of livres(lista.json?.items, repo)) {
      const r = await api(conta, 'POST', `/v1/agents/${encodeURIComponent(a.id)}/runs`, { prompt: { text: texto } }, f);
      const run = r.json?.run;
      if (r.status >= 300 || !run) continue;
      let s = run;
      while (!TERMINAIS.has(String(s.status).toUpperCase()) && Date.now() - t0 < espera * 1000) {
        await new Promise((ok) => setTimeout(ok, 4000));
        s = (await api(conta, 'GET', `/v1/agents/${a.id}/runs/${run.id}`, null, f)).json ?? s;
      }
      const saida = { conta: conta.rotulo, maquina: a.env?.type === 'machine' ? a.env.name : 'nuvem', agente: a.id, run: run.id, estado: s.status,
        segundos: Math.round((Date.now() - t0) / 1000), resultado: s.result ?? null, ...(modo === 'alterar' ? { branch } : {}) };
      try {
        await ctx.client._dados('cursor_execucao_gravar', { run: run.id, agente: a.id, conta: conta.rotulo, onde: a.env?.type === 'machine' ? 'vps' : 'nuvem',
          maquina: saida.maquina, modo, repo, nome: typeof flags.nome === 'string' ? flags.nome : pedido.slice(0, 80), origem: 'frota', estado: s.status,
          segundos: saida.segundos, chars_resultado: (s.result || '').length, branch: modo === 'alterar' ? branch : null, detalhe: { bot: ctx.config?.agentSlug ?? null } });
      } catch { /* o registro nunca derruba a leitura */ }
      return { saida };
    }
  }
  throw new ErroDeUso('Nenhum agente do Cursor livre para esse repositório agora. Crie um na tela (cursor.com/agents com a máquina vps-* ou grok-vm-*) ou rode local: env -u CURSOR_AUTH_TOKEN agent -p "<pedido>" numa worktree.');
}

export async function executarRepo(ctx, positional, flags) {
  if (positional[1] !== 'achar') throw new ErroDeUso('Uso: a2a repo achar --q <nome> [--repo dono/nome] [--limite 12]');
  const q = flags.q ?? positional[2];
  if (typeof q !== 'string' || q.length < 2) throw new ErroDeUso('Informe --q <nome> (função, rota, tabela, arquivo...).');
  const p = { q, limite: Number(flags.limite ?? 12) };
  if (typeof flags.repo === 'string') p.repo = flags.repo;
  return { saida: await ctx.client._dados('repo_achar', p) };
}

export async function executarCursor(ctx, positional, flags) {
  const acao = positional[1];
  if (acao === 'ler') return await rodarNoCursor(ctx, flags, 'ler');
  if (acao === 'alterar') return await rodarNoCursor(ctx, flags, 'alterar');
  if (acao === 'resumo') return { saida: await ctx.client._dados('cursor_execucoes_resumo', { horas: Number(flags.horas ?? 24) }) };
  throw new ErroDeUso('Uso: a2a cursor ler|alterar --pedido "..." [--repo dono/nome] [--branch cursor/x] [--nome "..."] | a2a cursor resumo [--horas 24]');
}

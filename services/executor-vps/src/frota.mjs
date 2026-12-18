// Relato do pedido na frota do painel (galáxia viva, frente 3, 31/10): cada pedido com projeto vira uma execução do agente
// `vps-<agente>-<projeto>` (run_started ao reivindicar, progress a cada batimento, run_ended ao concluir), pelas mesmas
// funções do banco do CLI a2a e do scripts/frota/registrar_sessoes.py (RPC do Supabase, A2A_SUPABASE_URL/KEY).
// A galáxia lê isso: a nave vai até a seção (`ref.secao`) do planeta do projeto (`ref.projeto`), age e vai embora no fim.
// O gesto (repensar, reconstruir, pintar) vem do que o pedido mudou de fato no worktree, nunca de sorteio.
import { execFile } from 'node:child_process';

const NOME_DO_AGENTE = { distilla: 'Distilla', spider: 'Spider', edwin: 'Edwin', gpt: 'Oficina GPT' };
// arquivos de aparência: mudar só eles é pintar
/** O verbo que abre o resumo da execução (a galáxia lê o gesto dele, porque GET fleet traz o resumo e não o `data`). */
export const VERBO_DO_GESTO = { repensar: 'Repensando', reconstruir: 'Reconstruindo', pintar: 'Pintando' };
const DE_PINTURA = /\.(css|scss|sass|less|svg|png|webp|jpe?g)$|(^|\/)(tailwind\.config|theme|tema|tokens?|estilos?|styles?)[^/]*$/i;

/** O projeto e a seção do pedido (`ref.projeto`, `ref.secao`); sem projeto não há planeta, e o pedido não aparece. */
export function alvoDoPedido(pedido) {
  const ref = pedido.ref || {};
  // pedido sobre um corpo de seção (`ref.corpo = secoes/<projeto>--<seção>`, os briefs da máquina viva) age nessa seção
  const corpo = typeof ref.corpo === 'string' ? /^secoes\/([a-z0-9-]+?)--([a-z0-9-]+)$/.exec(ref.corpo) : null;
  const projeto = typeof ref.projeto === 'string' && /^[a-z0-9-]+$/.test(ref.projeto) ? ref.projeto : corpo?.[1] ?? null;
  const secao = typeof ref.secao === 'string' && /^[a-z0-9-]+$/.test(ref.secao) ? ref.secao : projeto === corpo?.[1] ? corpo?.[2] ?? null : null;
  return { projeto, secao, secaoNome: typeof ref.secao_nome === 'string' ? ref.secao_nome.slice(0, 60) : null };
}

/** O agente da frota que representa o pedido: um por agente e projeto (o mesmo slug volta a cada pedido). */
export const slugNaFrota = (pedido, projeto) => `vps-${pedido.agente}-${projeto}`;

/** O gesto pelo que mudou no worktree: nada ainda = repensar; só aparência = pintar; código = reconstruir. */
export function gestoDasMudancas(arquivos) {
  if (!arquivos.length) return 'repensar';
  return arquivos.every((f) => DE_PINTURA.test(f)) ? 'pintar' : 'reconstruir';
}

const git = (cwd, ...args) => new Promise((res) => execFile('git', args, { cwd }, (e, out) => res(e ? '' : out)));

/** Arquivos mudados no worktree desde a base (commitados ou não). */
export async function mudancasDoWorktree(w) {
  if (!w) return [];
  const [commitados, soltos] = await Promise.all([git(w.dir, 'diff', '--name-only', `${w.base}..HEAD`), git(w.dir, 'status', '--porcelain')]);
  const nomes = [...commitados.split('\n'), ...soltos.split('\n').map((l) => l.slice(3))].map((s) => s.trim()).filter(Boolean);
  return [...new Set(nomes)];
}

// O RPC chegou a levar 18 s (31/10) e um run_ended estourou os 20 s: a nave ficou agindo depois do fim. Por isso o
// tempo maior, três tentativas (a chave de idempotência torna a repetição segura) e o erro no log.
const TENTATIVAS = 3;

export function criarRelato(cfg, fetchImpl = fetch, { log = () => {}, esperaMs = 5_000, timeoutMs = 45_000 } = {}) {
  const ligado = !!(cfg.supabaseUrl && cfg.supabaseChave);
  async function rpcUmaVez(funcao, p) {
    const r = await fetchImpl(`${cfg.supabaseUrl}/rest/v1/rpc/${funcao}`, {
      method: 'POST',
      headers: { apikey: cfg.supabaseChave, authorization: `Bearer ${cfg.supabaseChave}`, 'content-profile': 'painel', 'content-type': 'application/json' },
      body: JSON.stringify({ p }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!r.ok) throw new Error(`${funcao}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  }
  async function rpc(funcao, p) {
    for (let i = 1; ; i += 1) {
      try {
        return await rpcUmaVez(funcao, p);
      } catch (e) {
        if (i >= TENTATIVAS) throw e;
        await new Promise((r) => setTimeout(r, esperaMs * i));
      }
    }
  }

  /** `tipo` = run_started | progress | run_ended. Nunca lança: o relato não pode derrubar o pedido. */
  async function relatar(pedido, tipo, { resumo, gesto, ok = true, seq = 0, branch = null } = {}) {
    const { projeto, secao, secaoNome } = alvoDoPedido(pedido);
    if (!ligado || !projeto) return false;
    const slug = slugNaFrota(pedido, projeto);
    const nome = NOME_DO_AGENTE[pedido.agente] || pedido.agente;
    try {
      if (tipo === 'run_started') {
        await rpc('upsert_hosted_agent', {
          bot: 'grok-machine', kind: 'claude_code', slug, project: projeto, status: 'busy', surface: 'cloud_vm',
          name: `${nome} na VPS · ${secaoNome || secao || projeto}`,
          description: `Pedido da fila da VPS (${pedido.agente}) agindo em ${projeto}${secao ? `, seção ${secao}` : ''}.`,
          external_ref: `vps:${pedido.id}`,
          // o agente volta a cada pedido: se uma limpeza o aposentou, a execução nova o traz de volta (1/11: sumia da galáxia)
          retired: false,
          metadata: { registrado_por: 'services/executor-vps', especialista: pedido.agente, pedido: pedido.id, ...(secao ? { section: secao } : {}) },
        });
      }
      await rpc('ingest_event', {
        schema: 'a2a.event.v1', type: tipo, agent: slug, project: projeto, run_id: pedido.id,
        reporter: { agent: slug, host: cfg.nome },
        summary: `${gesto && tipo !== 'run_ended' ? `${VERBO_DO_GESTO[gesto]}: ` : ''}${resumo || pedido.titulo || pedido.agente}`.slice(0, 280),
        idempotency_key: `${slug}:${pedido.id}:${pedido.tentativas || 1}:${tipo}:${seq}`,
        severity: ok ? 'info' : 'error',
        data: {
          tool: 'claude_code', branch, state: tipo === 'run_ended' ? 'idle' : 'working',
          section: secao, gesto: gesto || null, especialista: pedido.agente, ok,
        },
      });
      return true;
    } catch (e) {
      log(`relato na frota falhou (${tipo} ${String(pedido.id).slice(0, 8)}): ${String(e?.message || e).slice(0, 200)}`);
      return false;
    }
  }
  return { ligado, relatar };
}

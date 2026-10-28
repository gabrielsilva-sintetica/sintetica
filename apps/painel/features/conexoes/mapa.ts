// Nós do mapa vivo do A2A (VegaMapaA2A) a partir das conexões reais (GET /connections).
// O mapa tem lugares fixos (vega, painel_api, supabase, grok_bot, ferramentas, github, drive); cada lugar acende com o
// estado da conexão que casa com ele. Lugar sem conexão fica neutro ("sem checagem"), nunca com dado de exemplo.
import type { NoA2A } from '@painel/vega';
import type { ConnectionRecord, ConnectionStatus } from './types';

type Lugar = { id: string; nome: string; categoria: NoA2A['categoria']; casa: RegExp };

const LUGARES: readonly Lugar[] = [
  { id: 'vega', nome: 'Vega (agente do painel)', categoria: 'core', casa: /vega|agente|anthropic|claude-api/i },
  { id: 'painel_api', nome: 'API do painel (Fly)', categoria: 'infra', casa: /fly|painel-api|painel_api|api-do-painel/i },
  { id: 'supabase', nome: 'Supabase', categoria: 'infra', casa: /supabase/i },
  { id: 'grok_bot', nome: 'Grok Bot', categoria: 'coordenador', casa: /grok|xai/i },
  { id: 'claude_code', nome: 'Claude Code', categoria: 'executor', casa: /claude-code|claude_code/i },
  { id: 'antigravity', nome: 'Antigravity', categoria: 'executor', casa: /antigravity|gemini/i },
  { id: 'cursor_cloud', nome: 'Cursor Cloud', categoria: 'executor', casa: /cursor/i },
  { id: 'colab', nome: 'Colab', categoria: 'executor', casa: /colab/i },
  { id: 'github', nome: 'GitHub', categoria: 'destino', casa: /github/i },
  { id: 'drive', nome: 'Google Drive', categoria: 'destino', casa: /drive|google/i },
];

const ESTADO: Record<ConnectionStatus, NoA2A['estado']> = {
  ok: 'working',
  degraded: 'waiting',
  down: 'error',
  unknown: 'idle',
};

function quando(iso: string | undefined, agora: number): string {
  if (!iso) return 'sem checagem';
  const s = Math.max(0, Math.round((agora - new Date(iso).getTime()) / 1000));
  if (Number.isNaN(s)) return 'sem checagem';
  if (s < 60) return `há ${s} s`;
  if (s < 3600) return `há ${Math.round(s / 60)} min`;
  if (s < 86400) return `há ${Math.round(s / 3600)} h`;
  return `há ${Math.round(s / 86400)} d`;
}

/** Pior estado entre as conexões que casam com o lugar (erro > atenção > ok > desconhecido). */
function pior(lista: readonly ConnectionRecord[]): ConnectionRecord | undefined {
  const peso: Record<ConnectionStatus, number> = { down: 3, degraded: 2, ok: 1, unknown: 0 };
  return [...lista].sort((a, b) => peso[b.status] - peso[a.status])[0];
}

export function nosDasConexoes(conexoes: readonly ConnectionRecord[], agora: number): NoA2A[] {
  return LUGARES.map((lugar) => {
    const casadas = conexoes.filter((c) => lugar.casa.test(`${c.slug} ${c.name}`));
    const c = pior(casadas);
    if (!c) {
      return { id: lugar.id, nome: lugar.nome, categoria: lugar.categoria, estado: 'idle', ultimoBatimento: 'sem conexão cadastrada' };
    }
    const latencia = c.last_check_result?.latency_ms;
    return {
      id: lugar.id,
      nome: lugar.nome,
      categoria: lugar.categoria,
      contaAtiva: c.name,
      estado: ESTADO[c.status],
      ultimoBatimento: quando(c.last_check_at, agora),
      execucaoAtual: latencia !== undefined ? `checagem em ${latencia} ms` : c.last_check_result?.message,
    };
  });
}

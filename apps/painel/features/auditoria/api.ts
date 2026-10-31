// Auditoria (só o admin): GET admin/users, PATCH admin/users/{id}, GET admin/activity. Rotas da painel-api em
// `services/painel-api/src/rotas/admin.rs`; a auditoria é gravada pela camada `usuarios.rs` em cada escrita.
import { apiRequest } from '../../lib/http';
import { mapearUsoDoVega, type UsoDoVega } from '../../lib/usuario';
import { ehLinha, numero, texto } from '../../lib/valores';

export interface UsuarioDoPainel {
  id: string;
  username: string;
  admin: boolean;
  foco: string | null;
  online: boolean;
  vistoEm: string | null;
  ultimoLogin: string | null;
  telaAtual: string | null;
  aparelho: string | null;
  ip: string | null;
  sessoes: number;
  acoesHoje: number;
  vega: UsoDoVega;
}

export type TipoDeAcao = 'acesso' | 'telas' | 'vega' | 'tarefas' | 'agentes' | 'clientes' | 'crm' | 'conexoes' | 'outros';

export interface Acao {
  id: number;
  em: string;
  userId: string | null;
  username: string;
  tipo: TipoDeAcao;
  resumo: string;
  status: number | null;
  ms: number | null;
}

export const TIPOS: { id: TipoDeAcao | 'all'; nome: string }[] = [
  { id: 'all', nome: 'Tudo' },
  { id: 'vega', nome: 'Vega' },
  { id: 'crm', nome: 'CRM' },
  { id: 'clientes', nome: 'Clientes' },
  { id: 'tarefas', nome: 'Tarefas' },
  { id: 'agentes', nome: 'Agentes' },
  { id: 'telas', nome: 'Telas' },
  { id: 'acesso', nome: 'Acesso' },
  { id: 'conexoes', nome: 'Conexões' },
];

/** "Chrome · Windows", "Safari · iPhone"… a partir do user agent (exportada para teste). */
export function aparelhoDo(ua: string | null): string | null {
  if (!ua) return null;
  const navegador = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Chrome\//.test(ua)
        ? 'Chrome'
        : /Firefox\//.test(ua)
          ? 'Firefox'
          : /Safari\//.test(ua)
            ? 'Safari'
            : 'Navegador';
  const sistema = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? /Mobile/.test(ua)
          ? 'Android'
          : 'Tablet Android'
        : /Windows/.test(ua)
          ? 'Windows'
          : /Mac OS X/.test(ua)
            ? 'Mac'
            : /Linux/.test(ua)
              ? 'Linux'
              : null;
  return sistema ? `${navegador} · ${sistema}` : navegador;
}

export function mapearUsuarioDoPainel(v: unknown): UsuarioDoPainel | null {
  if (!ehLinha(v) || !texto(v.id)) return null;
  return {
    id: texto(v.id)!,
    username: texto(v.username) ?? '',
    admin: v.role === 'admin',
    foco: texto(v.focus),
    online: v.online === true,
    vistoEm: texto(v.last_seen_at),
    ultimoLogin: texto(v.last_login_at),
    telaAtual: texto(v.last_path),
    aparelho: aparelhoDo(texto(v.user_agent)),
    ip: texto(v.ip),
    sessoes: numero(v.sessions) ?? 0,
    acoesHoje: numero(v.actions_today) ?? 0,
    vega: mapearUsoDoVega(v.vega),
  };
}

export function mapearAcao(v: unknown): Acao | null {
  if (!ehLinha(v) || numero(v.id) === null) return null;
  return {
    id: numero(v.id)!,
    em: texto(v.ts) ?? '',
    userId: texto(v.user_id),
    username: texto(v.username) ?? 'sem sessão',
    tipo: (texto(v.kind) ?? 'outros') as TipoDeAcao,
    resumo: texto(v.summary) ?? '',
    status: numero(v.status),
    ms: numero(v.duration_ms),
  };
}

function itens(v: unknown): unknown[] {
  return ehLinha(v) && Array.isArray(v.items) ? v.items : [];
}

export async function listarUsuarios(signal?: AbortSignal): Promise<UsuarioDoPainel[]> {
  const v = await apiRequest<unknown>('admin/users', { signal });
  return itens(v).map(mapearUsuarioDoPainel).filter((x): x is UsuarioDoPainel => x !== null);
}

export async function listarAtividade(
  filtro: { usuario?: string; tipo?: string; antes?: number },
  signal?: AbortSignal,
): Promise<Acao[]> {
  const q = new URLSearchParams({ limit: '80' });
  if (filtro.usuario) q.set('user', filtro.usuario);
  if (filtro.tipo && filtro.tipo !== 'all') q.set('kind', filtro.tipo);
  if (filtro.antes) q.set('before', String(filtro.antes));
  const v = await apiRequest<unknown>(`admin/activity?${q}`, { signal });
  return itens(v).map(mapearAcao).filter((x): x is Acao => x !== null);
}

/** `null` tira o teto. */
export async function ajustarLimite(id: string, limites: { dia: number | null; mes: number | null }): Promise<void> {
  await apiRequest(`admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    json: { vega_limit_day_usd: limites.dia, vega_limit_month_usd: limites.mes },
  });
}

/** "agora", "há 5 min", "há 3 h", "há 2 d". */
export function haQuanto(iso: string | null, agora = Date.now()): string {
  if (!iso) return 'nunca';
  const s = Math.max(0, Math.round((agora - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'agora';
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  if (s < 86_400) return `há ${Math.floor(s / 3600)} h`;
  return `há ${Math.floor(s / 86_400)} d`;
}

export function dolares(v: number): string {
  return `US$ ${v.toFixed(2).replace('.', ',')}`;
}

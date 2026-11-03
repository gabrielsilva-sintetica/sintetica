// Seção Contas (só admin e quem tem `acesso_creditos`): GET contas, GET contas/catalogo, POST contas/adicionar,
// POST contas/{label}/testar, POST contas/{label}/estado. Rotas em `services/painel-api/src/rotas/contas.rs`.
// O segredo colado no formulário vai só em `adicionar` (campo `segredo`) e nunca volta nas respostas.
import { apiRequest } from '../../lib/http';
import { ehLinha, lista, listaDeTexto, numero, texto, textoOu } from '../../lib/valores';

export type TipoDeConta = 'api_modelo' | 'worker_navegador' | 'vm' | 'assinatura' | 'outro';
export type EstadoDaConta = 'active' | 'pending_login' | 'limit_reached' | 'disabled';

export const ORDEM_DOS_TIPOS: TipoDeConta[] = ['api_modelo', 'worker_navegador', 'vm', 'assinatura', 'outro'];

export const NOMES_DOS_TIPOS: Record<TipoDeConta, { titulo: string; descricao: string }> = {
  api_modelo: { titulo: 'APIs de modelo', descricao: 'Chaves de API que cobram por uso (Claude, Gemini, xAI, OpenAI).' },
  worker_navegador: { titulo: 'Workers de navegador', descricao: 'Contas logadas em janelas de navegador (ChatGPT, Gemini, Grok, DeepSeek, Claude).' },
  vm: { titulo: 'VMs e Colab', descricao: 'Contas que abrem as máquinas do Colab.' },
  assinatura: { titulo: 'Grok, Cursor e Claude Max', descricao: 'Assinaturas que os agentes usam em rodízio: Claude Code, Antigravity, Cursor, Grok, ChatGPT.' },
  outro: { titulo: 'Outros', descricao: 'Tokens e acessos que não são de modelo (GitHub, Vercel e afins).' },
};

export interface UsoDaConta {
  slug: string;
  nome: string;
  camada: string | null;
  maquina: string | null;
}

export interface TesteDaConta {
  ok: boolean | null;
  http: number | null;
  ms: number | null;
  fonte: string | null;
  motivo: string | null;
  em: string | null;
}

export interface Conta {
  label: string;
  provider: string;
  servico: string | null;
  servicoNome: string | null;
  estado: EstadoDaConta;
  tipo: TipoDeConta;
  tier: string | null;
  notas: string | null;
  envVar: string | null;
  llmConta: string | null;
  acessoRotulo: string | null;
  segredoNoCofre: boolean;
  ultimoTeste: TesteDaConta | null;
  usadoPor: UsoDaConta[];
  usadoEm: string[];
  ativaEm: { camada: string; provider: string }[];
  gasto30dUsd: number | null;
  gastoMesUsd: number | null;
  creditoUsd: number | null;
  saldoEstimadoUsd: number | null;
  limitResetsAt: string | null;
  atualizadoEm: string | null;
}

export interface ResumoDeContas {
  contas: Conta[];
  pendentes: number;
}

export interface CampoDoServico {
  id: string;
  rotulo: string;
  tipo: 'texto' | 'email' | 'numero';
  obrigatorio: boolean;
  ajuda: string | null;
}

export interface ServicoDoCatalogo {
  slug: string;
  nome: string;
  tipo: TipoDeConta;
  provider: string;
  prefixoLabel: string;
  envPrefixo: string | null;
  temTeste: boolean;
  campos: CampoDoServico[];
  segredoRotulo: string | null;
  segredoObrigatorio: boolean;
  urlLogin: string | null;
  instrucoes: string | null;
  usadoPara: string[];
}

export interface PassoDoAssistente {
  passo: string;
  ok: boolean;
  detalhe: string;
  ms: number | null;
}

export interface ResultadoDoAssistente {
  ok: boolean;
  simulado: boolean;
  label: string | null;
  rotulo: string | null;
  estado: EstadoDaConta | null;
  passos: PassoDoAssistente[];
  teste: { feito: boolean; ok: boolean | null; http: number | null; ms: number | null } | null;
}

const TIPOS = new Set<string>(ORDEM_DOS_TIPOS);
const ESTADOS = new Set<string>(['active', 'pending_login', 'limit_reached', 'disabled']);

function tipo(v: unknown): TipoDeConta {
  return typeof v === 'string' && TIPOS.has(v) ? (v as TipoDeConta) : 'outro';
}
function estado(v: unknown): EstadoDaConta {
  return typeof v === 'string' && ESTADOS.has(v) ? (v as EstadoDaConta) : 'disabled';
}

function teste(v: unknown): TesteDaConta | null {
  if (!ehLinha(v)) return null;
  return {
    ok: typeof v.ok === 'boolean' ? v.ok : null,
    http: numero(v.http),
    ms: numero(v.ms),
    fonte: texto(v.fonte),
    motivo: texto(v.motivo),
    em: texto(v.em),
  };
}

export function mapearConta(v: unknown): Conta | null {
  if (!ehLinha(v) || !texto(v.label)) return null;
  return {
    label: texto(v.label)!,
    provider: textoOu(v.provider, ''),
    servico: texto(v.servico),
    servicoNome: texto(v.servico_nome),
    estado: estado(v.estado),
    tipo: tipo(v.tipo),
    tier: texto(v.tier),
    notas: texto(v.notas),
    envVar: texto(v.env_var),
    llmConta: texto(v.llm_conta),
    acessoRotulo: texto(v.acesso_rotulo),
    segredoNoCofre: v.segredo_no_cofre === true,
    ultimoTeste: teste(v.ultimo_teste),
    usadoPor: lista(v.usado_por).flatMap((u) =>
      ehLinha(u) && texto(u.slug) ? [{ slug: texto(u.slug)!, nome: textoOu(u.nome, texto(u.slug)!), camada: texto(u.camada), maquina: texto(u.maquina) }] : [],
    ),
    usadoEm: listaDeTexto(v.usado_em),
    ativaEm: lista(v.ativa_em).flatMap((a) => (ehLinha(a) && texto(a.camada) && texto(a.provider) ? [{ camada: texto(a.camada)!, provider: texto(a.provider)! }] : [])),
    gasto30dUsd: numero(v.gasto_30d_usd),
    gastoMesUsd: numero(v.gasto_mes_usd),
    creditoUsd: numero(v.credito_usd),
    saldoEstimadoUsd: numero(v.saldo_estimado_usd),
    limitResetsAt: texto(v.limit_resets_at),
    atualizadoEm: texto(v.atualizado_em),
  };
}

export function mapearResumo(v: unknown): ResumoDeContas {
  const o = ehLinha(v) ? v : {};
  const contas = lista(o.contas).flatMap((c) => {
    const x = mapearConta(c);
    return x ? [x] : [];
  });
  return { contas, pendentes: contas.filter((c) => c.estado === 'pending_login').length };
}

export function mapearCatalogo(v: unknown): ServicoDoCatalogo[] {
  const o = ehLinha(v) ? v : {};
  return lista(o.servicos).flatMap((s) => {
    if (!ehLinha(s) || !texto(s.slug)) return [];
    return [
      {
        slug: texto(s.slug)!,
        nome: textoOu(s.nome, texto(s.slug)!),
        tipo: tipo(s.tipo),
        provider: textoOu(s.provider, ''),
        prefixoLabel: textoOu(s.prefixo_label, texto(s.slug)!),
        envPrefixo: texto(s.env_prefixo),
        temTeste: s.tem_teste === true,
        campos: lista(s.campos).flatMap((c) =>
          ehLinha(c) && texto(c.id)
            ? [{ id: texto(c.id)!, rotulo: textoOu(c.rotulo, texto(c.id)!), tipo: (['texto', 'email', 'numero'] as const).find((t) => t === c.tipo) ?? 'texto', obrigatorio: c.obrigatorio === true, ajuda: texto(c.ajuda) }]
            : [],
        ),
        segredoRotulo: texto(s.segredo_rotulo),
        segredoObrigatorio: s.segredo_obrigatorio === true,
        urlLogin: texto(s.url_login),
        instrucoes: texto(s.instrucoes),
        usadoPara: listaDeTexto(s.usado_para),
      },
    ];
  });
}

export function mapearResultado(v: unknown): ResultadoDoAssistente {
  const o = ehLinha(v) ? v : {};
  const t = ehLinha(o.teste) ? o.teste : null;
  return {
    ok: o.ok === true,
    simulado: o.simulado === true,
    label: texto(o.label),
    rotulo: texto(o.rotulo),
    estado: typeof o.estado === 'string' && ESTADOS.has(o.estado) ? (o.estado as EstadoDaConta) : null,
    passos: lista(o.passos).flatMap((p) =>
      ehLinha(p) && texto(p.passo) ? [{ passo: texto(p.passo)!, ok: p.ok === true, detalhe: textoOu(p.detalhe, ''), ms: numero(p.ms) }] : [],
    ),
    teste: t ? { feito: t.feito === true, ok: typeof t.ok === 'boolean' ? t.ok : null, http: numero(t.http), ms: numero(t.ms) } : null,
  };
}

export function agruparPorTipo(contas: Conta[]): { tipo: TipoDeConta; contas: Conta[] }[] {
  return ORDEM_DOS_TIPOS.map((t) => ({ tipo: t, contas: contas.filter((c) => c.tipo === t) })).filter((g) => g.contas.length > 0);
}

export const ROTULOS_DO_ESTADO: Record<EstadoDaConta, { texto: string; variante: 'ok' | 'warm' | 'danger' | 'neutral' }> = {
  active: { texto: 'Ativa', variante: 'ok' },
  pending_login: { texto: 'Aguardando login ou chave', variante: 'warm' },
  limit_reached: { texto: 'No limite', variante: 'danger' },
  disabled: { texto: 'Desativada', variante: 'neutral' },
};

export const ROTULOS_DOS_PASSOS: Record<string, string> = {
  catalogo: 'Catálogo e nomes',
  cofre_do_painel: 'Cofre do painel',
  cofre: 'Cofre (leitura do Atlas)',
  teste: 'Teste real da conta',
  registro: 'Registro (conta, conexão, contas ativas)',
  auditoria: 'Auditoria',
  atlas: 'Atlas',
};

/** O nome da conta usa minúsculas, números e hífen (mesma regra de `painel.conta_nomes`). */
export function nomeValido(nome: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,30}$/.test(nome.trim().toLowerCase());
}

/** O que o nome vai virar, para a pessoa ver antes de enviar. */
export function previaDosNomes(s: ServicoDoCatalogo, nome: string): { label: string; envVar: string | null } {
  const n = nome.trim().toLowerCase();
  return { label: `${s.prefixoLabel}-${n}`, envVar: s.envPrefixo ? `${s.envPrefixo}${n.toUpperCase().replace(/-/g, '_')}` : null };
}

/** Nome da conta a partir do label e do prefixo do serviço no catálogo (claude-api-hermes, claude-api → hermes). */
export function nomeDaConta(label: string, prefixoLabel: string): string {
  return label.startsWith(`${prefixoLabel}-`) ? label.slice(prefixoLabel.length + 1) : label;
}

export function dolares(v: number): string {
  return `US$ ${v.toFixed(2).replace('.', ',')}`;
}

export async function lerContas(signal?: AbortSignal): Promise<ResumoDeContas> {
  return mapearResumo(await apiRequest('contas', { signal }));
}

export async function lerCatalogo(signal?: AbortSignal): Promise<ServicoDoCatalogo[]> {
  return mapearCatalogo(await apiRequest('contas/catalogo', { signal }));
}

export interface PedidoDoAssistente {
  servico: string;
  nome: string;
  campos: Record<string, string>;
  /** Colado no formulário; vai ao cofre e para por aí. */
  segredo?: string;
  simulado?: boolean;
}

export async function adicionarConta(p: PedidoDoAssistente): Promise<ResultadoDoAssistente> {
  return mapearResultado(await apiRequest('contas/adicionar', { method: 'POST', json: p }));
}

export async function testarConta(label: string, simulado = false): Promise<ResultadoDoAssistente> {
  return mapearResultado(await apiRequest(`contas/${encodeURIComponent(label)}/testar`, { method: 'POST', json: { simulado } }));
}

export async function mudarEstado(label: string, novo: EstadoDaConta): Promise<void> {
  await apiRequest(`contas/${encodeURIComponent(label)}/estado`, { method: 'POST', json: { estado: novo } });
}

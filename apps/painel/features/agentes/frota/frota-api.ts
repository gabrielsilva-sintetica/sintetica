// Frota do Grok (D1): GET fleet (bots por papel e o que cada um opera, com projeto, onde roda, ref real e conta),
// GET agents/{slug}/messages (conversa do painel com o agente), POST agents/{slug}/talk (mensagem direta) e GET notices.
// Nomes e rótulos em português ficam aqui, num lugar só, para a tela, a constelação e o chat focado usarem os mesmos.

import { apiRequest } from '../../../lib/http';
import { type Linha, ehLinha, texto, textoOu, numero } from '../../../lib/valores';
import { type Camada, camadaDe } from '../../../lib/camadas';
import { type Passagem, rastrosDaFrota } from './rastros';

export type PapelDoBot = 'machine' | 'task_giver' | 'vega_chat' | 'vega_retro' | 'task_bot' | 'legacy';

export interface AgenteDaFrota {
  slug: string;
  nome: string;
  tipo: string;
  papel: string | null;
  /** camada da frota (sol, diretor, gerente, agente, fabrica, worker), do banco ou pelo tipo */
  camada: Camada;
  onde: string | null;
  provedor: string | null;
  status: 'online' | 'idle' | 'busy' | 'offline' | 'error';
  vistoEm: string | null;
  secao: string | null;
  ref: string | null;
  conta: string | null;
  descricao: string | null;
  pai: { slug: string; nome: string; papel: string | null } | null;
  projeto: { slug: string; nome: string } | null;
  /** a seção do projeto em que ele age agora (painel.project_sections; `metadata.section` ou `data.section` do evento) */
  secaoDoProjeto?: { slug: string; nome: string; tipo: string } | null;
  /**
   * A execução aberta (run sem fim). `secao` = slug da seção do projeto onde ela age: `section` do run (migration
   * 20261031220000, pelo `data.section` dos eventos) ou, sem ela, a seção do agente (`section.slug`, pelo `metadata.section`).
   * `desde` = último evento.
   */
  execucao: {
    id: string | null;
    estado: string;
    resumo: string | null;
    branch: string | null;
    secao: string | null;
    desde: string | null;
    /** a seção não veio marcada (execução de antes da marcação): foi deduzida pela branch e pelo resumo (`secaoPelaPista`) */
    secaoDeduzida?: boolean;
  } | null;
  ultimaMensagem: { volta: boolean; texto: string; em: string } | null;
  filhos: number;
}

export interface ProjetoDaFrota {
  slug: string;
  nome: string;
  tipo: string | null;
}

/** Uma seção real de um projeto (Admin, App e WebApp, Site do IOCUS; Sistema de Parcerias da K2CON), tirada do
 *  repositório pela varredura (scripts/galaxia/varrer_secoes.py). Contrato: docs/integracoes/secoes-dos-projetos.md. */
export interface SecaoDoProjeto {
  projeto: string;
  slug: string;
  nome: string;
  tipo: 'admin' | 'app' | 'site' | 'api' | 'portal' | 'module' | 'agent' | 'package' | 'infra';
  estado: 'active' | 'idle' | 'planned' | 'archived';
  resumo: string | null;
  /** por que a seção existe (o dado do repositório ou o MD de contexto) */
  porque: string;
  origem: 'repo' | 'context';
  pastas: string[];
  arquivos: number | null;
  commits: number | null;
  commits30d: number | null;
  ultimoCommit: string | null;
  agentes: number;
  agentesTrabalhando: number;
  /** onde a seção sobe (`deploy.targets` da varredura: vercel, fly, docker, expo, android, instalador_windows) */
  deploy: string[];
  /** execuções abertas marcadas nesta seção (`runs_open`) */
  execucoesAbertas: number;
  /** as últimas execuções da seção, da mais recente (`recent_runs`, migration 20261031250000) */
  ultimasExecucoes: ExecucaoDaSecao[];
}

export interface ExecucaoDaSecao {
  id: string;
  estado: string;
  resumo: string | null;
  branch: string | null;
  ferramenta: string | null;
  inicio: string | null;
  fim: string | null;
  visto: string | null;
  agente: { slug: string; nome: string; tipo: string } | null;
}

export interface Frota {
  agentes: AgenteDaFrota[];
  projetos: ProjetoDaFrota[];
  /** seções de cada projeto (vem junto do GET fleet; API antiga sem elas = lista vazia) */
  secoes?: SecaoDoProjeto[];
  /** quem trabalhou e trabalha em cada seção: commits das últimas 48 h e execuções marcadas (rastros.ts) */
  rastros?: Passagem[];
}

export interface MensagemDoAgente {
  id: string;
  seq: number;
  volta: boolean;
  autor: string;
  texto: string;
  em: string;
  estadoDoComando: string | null;
  bot: string | null;
  foco: string | null;
}

const STATUS = ['online', 'idle', 'busy', 'offline', 'error'] as const;

// ---------------------------------------------------------------- nome que aparece
const FERRAMENTAS =
  '(claude[ -]?code|claude|chat ?gpt|gpt(-?[0-9.]+)?|openai|google gemini|gemini|grok( bot)?|xai|cursor( cloud)?( agent)?|google colab|vm( do| da| no)? colab|colab|antigravity|vm|m[aá]quina virtual|terminal|navegador|browser|cloud agent)';
// `·`, `•`, `|`, `:` com ou sem espaço; `/`, `-`, `–`, `—` só com espaço dos dois lados (hífen colado é do nome:
// a VM `grok-bot-vm-418548245` não vira "Bot-vm-…")
const SEP = '(\\s*[·•|:]\\s*|\\s+[/–—-]\\s+)';
const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * O nome que aparece na tela: o do chat, da tarefa ou da sessão, sem a ferramenta (a logo já diz) e sem o projeto
 * quando ele se repete (o grupo, ou planeta, já diz). Mesma regra do banco (`painel._nome_do_agente`, migration
 * 20261030000000 e 20261030010000), para nome antigo ou de qualquer caminho sair igual. Nome sem prefixo fica
 * exatamente como veio; só o que perdeu prefixo ganha maiúscula. Bots centrais e o Cobaia ficam como estão.
 */
export function nomeDeExibicao(nome: string, projeto?: string | null, papel?: string | null): string {
  const original = nome.trim();
  if (!original || (papel && !['hosted', 'task_bot'].includes(papel))) return original;
  const daFerramenta = new RegExp(`^${FERRAMENTAS}(\\s*\\([^)]*\\))?${SEP}`, 'i');
  const doProjeto = projeto && projeto.trim().length > 1 ? new RegExp(`^${escapar(projeto.trim())}${SEP}`, 'i') : null;
  let n = original;
  for (;;) {
    const antes = n;
    n = n.replace(daFerramenta, '');
    if (doProjeto) n = n.replace(doProjeto, '');
    if (n === antes) break;
  }
  n = n.replace(/\s+/g, ' ').trim();
  if (!n) return original;
  if (n === original.replace(/\s+/g, ' ')) return n;
  return n.charAt(0).toUpperCase() + n.slice(1);
}

/** A seção do run: texto (`section`/`secao`) ou objeto `{slug}`. */
function secaoDoRun(run: Linha): string | null {
  for (const v of [run.section, run.secao, run.section_slug]) {
    if (typeof v === 'string' && v.trim()) return v.trim();
    if (ehLinha(v) && typeof v.slug === 'string' && v.slug.trim()) return v.slug.trim();
  }
  return null;
}

export function mapearAgente(a: Linha): AgenteDaFrota {
  const pai = ehLinha(a.parent) ? { slug: textoOu(a.parent.slug, ''), nome: textoOu(a.parent.name, ''), papel: texto(a.parent.role) } : null;
  const projeto = ehLinha(a.project) ? { slug: textoOu(a.project.slug, ''), nome: textoOu(a.project.name, '') } : null;
  const run = ehLinha(a.current_run) ? a.current_run : null;
  const ultima = ehLinha(a.last_message) ? a.last_message : null;
  const status = texto(a.status);
  const papelDoAgente = texto(a.role);
  return {
    slug: textoOu(a.slug, ''),
    nome: nomeDeExibicao(textoOu(a.name, textoOu(a.slug, '(sem nome)')), projeto?.nome ?? null, papelDoAgente),
    tipo: textoOu(a.kind, 'other'),
    papel: papelDoAgente,
    camada: camadaDe(a.camada, textoOu(a.kind, 'other'), texto(a.surface)),
    onde: texto(a.surface),
    provedor: texto(a.provider),
    status: (STATUS as readonly string[]).includes(status ?? '') ? (status as AgenteDaFrota['status']) : 'offline',
    vistoEm: texto(a.last_seen_at),
    secao: texto(a.grok_section),
    ref: texto(a.external_ref),
    conta: texto(a.account_label),
    descricao: texto(a.description),
    pai,
    projeto,
    secaoDoProjeto: ehLinha(a.section)
      ? { slug: textoOu(a.section.slug, ''), nome: textoOu(a.section.name, textoOu(a.section.slug, '')), tipo: textoOu(a.section.kind, 'module') }
      : null,
    execucao: run
      ? {
          id: texto(run.id),
          estado: textoOu(run.state, ''),
          resumo: texto(run.summary),
          branch: texto(run.branch),
          secao: secaoDoRun(run) ?? (ehLinha(a.section) ? texto(a.section.slug) : null),
          desde: texto(run.last_event_at),
        }
      : null,
    ultimaMensagem: ultima ? { volta: texto(ultima.direction) === 'from_agent', texto: textoOu(ultima.text, ''), em: textoOu(ultima.at, '') } : null,
    filhos: numero(a.children) ?? 0,
  };
}

/** Texto sem acento, minúsculo, em palavras separadas por hífen: "Sistema de Parcerias" -> "sistema-de-parcerias". */
function emPalavras(t: string): string {
  return t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** As chaves de uma seção que uma branch ou um resumo podem trazer: o slug, o nome e o fim de cada pasta. */
function chavesDaSecao(s: SecaoDoProjeto): string[] {
  const pastas = s.pastas.map((p) => p.split('/').filter(Boolean).pop() ?? '').filter((p) => p && !p.includes('.'));
  return [...new Set([s.slug, s.nome, ...pastas].map(emPalavras).filter((k) => k.length >= 3))];
}

/**
 * A seção de uma execução que veio sem marca (de antes da migration 20261031220000, ou de quem ainda não manda
 * `data.section`), pelo que ela diz: a branch e o resumo. Conta só palavra inteira; a chave que cabe dentro de outra
 * achada não conta ("admin" dentro de "admin-apk"). Duas seções citadas = dúvida = nenhuma. Só as seções do projeto.
 */
export function secaoPelaPista(pistas: Array<string | null | undefined>, secoes: SecaoDoProjeto[]): string | null {
  const texto = `-${pistas.filter(Boolean).map((p) => emPalavras(p!)).join('-')}-`;
  if (texto === '--') return null;
  const achadas = secoes.flatMap((s) => chavesDaSecao(s).filter((k) => texto.includes(`-${k}-`)).map((k) => ({ slug: s.slug, k })));
  const valem = achadas.filter((x) => !achadas.some((y) => y.slug !== x.slug && y.k !== x.k && `-${y.k}-`.includes(`-${x.k}-`)));
  const slugs = new Set(valem.map((x) => x.slug));
  return slugs.size === 1 ? [...slugs][0] : null;
}

/** Execução aberta sem seção: ganha a seção deduzida pela pista, com a marca `secaoDeduzida`. */
export function comSecaoDeduzida(a: AgenteDaFrota, secoes: SecaoDoProjeto[]): AgenteDaFrota {
  const ex = a.execucao;
  if (!ex || ex.secao || !a.projeto) return a;
  const doProjeto = secoes.filter((s) => s.projeto === a.projeto!.slug && s.estado !== 'archived');
  const secao = secaoPelaPista([ex.branch, ex.resumo], doProjeto);
  return secao ? { ...a, execucao: { ...ex, secao, secaoDeduzida: true } } : a;
}

export function mapearFrota(d: unknown): Frota {
  const o = ehLinha(d) ? d : {};
  const itens = Array.isArray(o.items) ? o.items.filter(ehLinha) : [];
  const projetos = Array.isArray(o.projects) ? o.projects.filter(ehLinha) : [];
  const secoes = Array.isArray(o.sections) ? o.sections.filter(ehLinha) : [];
  const secoesDaFrota = secoes.map(mapearSecao).filter((s) => s.projeto && s.slug);
  return {
    agentes: itens.map(mapearAgente).map((a) => comSecaoDeduzida(a, secoesDaFrota)),
    projetos: projetos.map((p) => ({ slug: textoOu(p.slug, ''), nome: textoOu(p.name, textoOu(p.slug, '')), tipo: texto(p.kind) })),
    secoes: secoesDaFrota,
    rastros: rastrosDaFrota(secoes),
  };
}

const TIPOS_DE_SECAO = ['admin', 'app', 'site', 'api', 'portal', 'module', 'agent', 'package', 'infra'] as const;
const ESTADOS_DE_SECAO = ['active', 'idle', 'planned', 'archived'] as const;

export function mapearSecao(s: Linha): SecaoDoProjeto {
  const tipo = textoOu(s.kind, 'module');
  const estado = textoOu(s.status, 'active');
  return {
    projeto: ehLinha(s.project) ? textoOu(s.project.slug, '') : '',
    slug: textoOu(s.slug, ''),
    nome: textoOu(s.name, textoOu(s.slug, '')),
    tipo: (TIPOS_DE_SECAO as readonly string[]).includes(tipo) ? (tipo as SecaoDoProjeto['tipo']) : 'module',
    estado: (ESTADOS_DE_SECAO as readonly string[]).includes(estado) ? (estado as SecaoDoProjeto['estado']) : 'active',
    resumo: texto(s.summary),
    porque: textoOu(s.porque, ''),
    origem: texto(s.source_kind) === 'context' ? 'context' : 'repo',
    pastas: Array.isArray(s.repo_paths) ? s.repo_paths.filter((x): x is string => typeof x === 'string') : [],
    arquivos: numero(s.files),
    commits: numero(s.commits),
    commits30d: numero(s.commits_30d),
    ultimoCommit: texto(s.last_commit_at),
    agentes: numero(s.agents) ?? 0,
    agentesTrabalhando: numero(s.agents_busy) ?? 0,
    deploy: ehLinha(s.deploy) && Array.isArray(s.deploy.targets) ? s.deploy.targets.filter((x): x is string => typeof x === 'string') : [],
    execucoesAbertas: numero(s.runs_open) ?? 0,
    ultimasExecucoes: Array.isArray(s.recent_runs)
      ? s.recent_runs.filter(ehLinha).map((r) => ({
          id: textoOu(r.id, ''),
          estado: textoOu(r.state, ''),
          resumo: texto(r.summary),
          branch: texto(r.branch),
          ferramenta: texto(r.tool),
          inicio: texto(r.started_at),
          fim: texto(r.ended_at),
          visto: texto(r.last_event_at),
          agente: ehLinha(r.agent) ? { slug: textoOu(r.agent.slug, ''), nome: nomeDeExibicao(textoOu(r.agent.name, textoOu(r.agent.slug, ''))), tipo: textoOu(r.agent.kind, 'other') } : null,
        }))
      : [],
  };
}

export async function buscarFrota(signal?: AbortSignal): Promise<Frota> {
  return mapearFrota(await apiRequest<unknown>('fleet', { signal }));
}

export function mapearMensagens(d: unknown): MensagemDoAgente[] {
  const o = ehLinha(d) ? d : {};
  const itens = Array.isArray(o.items) ? o.items.filter(ehLinha) : [];
  return itens.map((m) => ({
    id: textoOu(m.id, ''),
    seq: numero(m.seq) ?? 0,
    volta: texto(m.direction) === 'from_agent',
    autor: textoOu(m.author, ''),
    texto: textoOu(m.text, ''),
    em: textoOu(m.created_at, ''),
    estadoDoComando: texto(m.command_status),
    bot: texto(m.bot),
    foco: texto(m.focus),
  }));
}

export async function buscarMensagens(slug: string, conversa?: string | null, signal?: AbortSignal): Promise<MensagemDoAgente[]> {
  const q = conversa ? `?thread_id=${encodeURIComponent(conversa)}` : '';
  return mapearMensagens(await apiRequest<unknown>(`agents/${encodeURIComponent(slug)}/messages${q}`, { signal }));
}

// ---------------------------------------------------------------- nomes e rótulos
export const NOME_DO_PAPEL: Record<string, string> = {
  machine: 'Grok Machine',
  task_giver: 'Task Giver',
  vega_chat: 'VEGA Chat',
  vega_retro: 'VEGA Retro',
  task_bot: 'Bot de tarefa',
  legacy: 'Cobaia',
  hosted: 'Agente',
};

export const FUNCAO_DO_PAPEL: Record<string, string> = {
  machine: 'Máquina, programas e logins',
  task_giver: 'Cria os bots de tarefa',
  vega_chat: 'Olhos do Vega na máquina',
  vega_retro: 'Atualiza o Vega e o painel',
  task_bot: 'Executa uma tarefa',
  legacy: 'Bot de testes; faz o papel de quem ainda não chegou',
};

export const NOME_DO_TIPO: Record<string, string> = {
  grok_bot: 'Grok Bot',
  claude_code: 'Claude Code',
  antigravity: 'Antigravity',
  gpt: 'GPT',
  cursor_cloud: 'Cursor Cloud',
  colab: 'VM do Colab',
  sim_studio: 'Sim Studio',
  panel_agent: 'Vega',
  claude_web: 'Claude no navegador',
  chatgpt_web: 'ChatGPT no navegador',
  gemini_web: 'Gemini no navegador',
  grok_web: 'Grok no navegador',
  deepseek_web: 'DeepSeek no navegador',
  origin_web: 'Origin do Cursor',
  cloud_vm: 'VM na nuvem',
  terminal: 'Terminal',
  other: 'Agente',
};

export const NOME_DO_LUGAR: Record<string, string> = {
  grok_bot: 'no Grok',
  desktop_app: 'app no computador',
  cli: 'terminal',
  browser: 'navegador',
  cloud_vm: 'VM na nuvem',
  colab_vm: 'VM do Colab',
  api: 'API',
  panel: 'painel',
};

export const NOME_DO_STATUS: Record<AgenteDaFrota['status'], string> = {
  busy: 'trabalhando',
  online: 'no ar',
  idle: 'parado',
  offline: 'fora do ar',
  error: 'com erro',
};

/** Arquivo do ícone (public/painel/icons) para cada tipo de agente. */
export function iconeDoTipo(tipo: string): string {
  switch (tipo) {
    case 'grok_bot':
    case 'grok_web':
      return 'grok-bot';
    case 'claude_code':
    case 'claude_web':
      return 'claude-code';
    case 'gpt':
    case 'chatgpt_web':
      return 'gpt';
    case 'gemini_web':
      return 'gemini';
    case 'deepseek_web':
      return 'deepseek';
    case 'antigravity':
      return 'antigravity';
    case 'cursor_cloud':
    case 'origin_web':
      return 'cursor';
    case 'colab':
      return 'colab';
    case 'cloud_vm':
      return 'vm';
    case 'terminal':
      return 'terminal';
    case 'sim_studio':
      return 'sim-studio';
    case 'panel_agent':
      return 'painel-agent';
    default:
      return 'navegador';
  }
}

export const ehCentral = (a: AgenteDaFrota) => ['machine', 'task_giver', 'vega_chat', 'vega_retro'].includes(a.papel ?? '');
export const ehBot = (a: AgenteDaFrota) => a.tipo === 'grok_bot';

/** Link clicável do ref (só http/https); outro ref (tmux:…, id da VM) aparece como texto. */
export function linkDoRef(ref: string | null): string | null {
  if (!ref) return null;
  return /^https?:\/\//i.test(ref) ? ref : null;
}

/** "há 3 min" a partir de um ISO. */
export function haQuanto(iso: string | null, agora: number = Date.now()): string {
  if (!iso) return 'nunca visto';
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return 'nunca visto';
  const s = Math.max(0, Math.round((agora - t) / 1000));
  if (s < 60) return 'agora';
  const m = Math.round(s / 60);
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 48) return `há ${h} h`;
  return `há ${Math.round(h / 24)} d`;
}

/**
 * Agrupa a frota por projeto para a tela: cada projeto com os bots dele (e o que cada bot opera); os 4 centrais e o
 * Cobaia (bot de testes) ficam num grupo próprio no topo; agente sem projeto cai em "Sem projeto".
 */
export interface GrupoDeProjeto {
  chave: string;
  titulo: string;
  bots: { bot: AgenteDaFrota; agentes: AgenteDaFrota[] }[];
  soltos: AgenteDaFrota[];
}

export function agruparPorProjeto(f: Frota): GrupoDeProjeto[] {
  const porSlug = new Map(f.agentes.map((a) => [a.slug, a]));
  const grupos = new Map<string, GrupoDeProjeto>();
  const grupo = (chave: string, titulo: string) => {
    if (!grupos.has(chave)) grupos.set(chave, { chave, titulo, bots: [], soltos: [] });
    return grupos.get(chave)!;
  };
  const centrais = grupo('__central', 'Painel de Controle VEGA');
  for (const a of f.agentes) {
    if (ehBot(a) && (ehCentral(a) || a.papel === 'legacy')) {
      centrais.bots.push({ bot: a, agentes: [] });
    }
  }
  for (const a of f.agentes) {
    if (ehBot(a) && !ehCentral(a) && a.papel !== 'legacy') {
      const p = a.projeto;
      grupo(p?.slug ?? '__sem', p?.nome ?? 'Sem projeto').bots.push({ bot: a, agentes: [] });
    }
  }
  // agentes hospedados: no projeto deles; o bot pai aparece ali também (mesmo que seja central ou de outro projeto)
  for (const a of f.agentes) {
    if (ehBot(a) || a.tipo === 'panel_agent') continue;
    const pai = a.pai ? porSlug.get(a.pai.slug) : undefined;
    // o projeto do próprio agente manda; sem ele, o lugar do bot pai (centrais, projeto do bot ou "Sem projeto")
    const destino = a.projeto
      ? grupo(a.projeto.slug, a.projeto.nome)
      : pai && (ehCentral(pai) || pai.papel === 'legacy')
        ? centrais
        : pai?.projeto
          ? grupo(pai.projeto.slug, pai.projeto.nome)
          : grupo('__sem', 'Sem projeto');
    if (pai) {
      let par = destino.bots.find((b) => b.bot.slug === pai.slug);
      if (!par) {
        par = { bot: pai, agentes: [] };
        destino.bots.push(par);
      }
      par.agentes.push(a);
    } else {
      destino.soltos.push(a);
    }
  }
  const nomeDoProjeto = new Map(f.projetos.map((p) => [p.slug, p.nome]));
  const lista = [...grupos.values()].filter((g) => g.bots.length > 0 || g.soltos.length > 0);
  for (const g of lista) if (nomeDoProjeto.has(g.chave)) g.titulo = nomeDoProjeto.get(g.chave)!;
  const ordem = (g: GrupoDeProjeto) => (g.chave === '__central' ? 0 : g.chave === '__sem' ? 2 : 1);
  return lista.sort((a, b) => ordem(a) - ordem(b) || a.titulo.localeCompare(b.titulo, 'pt-BR'));
}

/** Toda a conversa com agentes de uma conversa do Vega (ida e volta, de todos os agentes dela). */
export async function buscarMensagensDaConversa(conversa: string, signal?: AbortSignal): Promise<MensagemDoAgente[]> {
  return mapearMensagens(await apiRequest<unknown>(`agent-messages?thread_id=${encodeURIComponent(conversa)}`, { signal }));
}

/**
 * Frota mínima a partir da lista de agentes de sempre (GET agents): serve para a demonstração e para quando a rota da
 * frota não responde. Sem pai, sem projeto: cada agente aparece sozinho, com o nome e o estado reais.
 */
export function frotaDosAgentes(agentes: { slug: string; kind: string; display_name: string; status: string; last_seen_at: string | null; current_step?: string | null }[]): Frota {
  return {
    agentes: agentes.map((a) => {
      const ehCentral = ['grok-machine', 'grok-task-giver', 'grok-vega-chat', 'grok-vega-retro'].includes(a.slug);
      return mapearAgente({
        slug: a.slug,
        kind: a.kind,
        name: a.display_name,
        status: a.status,
        last_seen_at: a.last_seen_at,
        role: ehCentral ? a.slug.replace('grok-', '').replace(/-/g, '_') : a.kind === 'grok_bot' ? 'task_bot' : 'hosted',
        project: null,
        current_run: a.current_step ? { state: 'working', summary: a.current_step } : null,
      });
    }),
    projetos: [],
  };
}

// Frota do Grok (D1): GET fleet (bots por papel e o que cada um opera, com projeto, onde roda, ref real e conta),
// GET agents/{slug}/messages (conversa do painel com o agente), POST agents/{slug}/talk (mensagem direta) e GET notices.
// Nomes e rótulos em português ficam aqui, num lugar só, para a tela, a constelação e o chat focado usarem os mesmos.

import { apiRequest } from '../../../lib/http';
import { type Linha, ehLinha, texto, textoOu, numero } from '../../../lib/valores';

export type PapelDoBot = 'machine' | 'task_giver' | 'vega_chat' | 'vega_retro' | 'task_bot' | 'legacy';

export interface AgenteDaFrota {
  slug: string;
  nome: string;
  tipo: string;
  papel: string | null;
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
  execucao: { estado: string; resumo: string | null; branch: string | null } | null;
  ultimaMensagem: { volta: boolean; texto: string; em: string } | null;
  filhos: number;
}

export interface ProjetoDaFrota {
  slug: string;
  nome: string;
  tipo: string | null;
}

export interface Frota {
  agentes: AgenteDaFrota[];
  projetos: ProjetoDaFrota[];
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
const SEP = '\\s*[·•|:/–—-]\\s*';
const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * O nome que aparece na tela: o do chat, da tarefa ou da sessão, sem a ferramenta (a logo já diz) e sem o projeto
 * quando ele se repete (o grupo, ou planeta, já diz). Mesma regra do banco (`painel._nome_do_agente`, migration
 * 20261030000000), para nome antigo ou de qualquer caminho sair igual. Bots centrais e o antigo ficam como estão.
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
  return n.charAt(0).toUpperCase() + n.slice(1);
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
    execucao: run ? { estado: textoOu(run.state, ''), resumo: texto(run.summary), branch: texto(run.branch) } : null,
    ultimaMensagem: ultima ? { volta: texto(ultima.direction) === 'from_agent', texto: textoOu(ultima.text, ''), em: textoOu(ultima.at, '') } : null,
    filhos: numero(a.children) ?? 0,
  };
}

export function mapearFrota(d: unknown): Frota {
  const o = ehLinha(d) ? d : {};
  const itens = Array.isArray(o.items) ? o.items.filter(ehLinha) : [];
  const projetos = Array.isArray(o.projects) ? o.projects.filter(ehLinha) : [];
  return {
    agentes: itens.map(mapearAgente),
    projetos: projetos.map((p) => ({ slug: textoOu(p.slug, ''), nome: textoOu(p.name, textoOu(p.slug, '')), tipo: texto(p.kind) })),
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
  legacy: 'Grok antigo',
  hosted: 'Agente',
};

export const FUNCAO_DO_PAPEL: Record<string, string> = {
  machine: 'Máquina, programas e logins',
  task_giver: 'Cria os bots de tarefa',
  vega_chat: 'Olhos do Vega na máquina',
  vega_retro: 'Atualiza o Vega e o painel',
  task_bot: 'Executa uma tarefa',
  legacy: 'Faz o papel de quem ainda não chegou',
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
    case 'antigravity':
      return 'antigravity';
    case 'cursor_cloud':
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
 * antigo ficam num grupo próprio no topo; agente sem projeto cai em "Sem projeto".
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
  const projetosPadrao: ProjetoDaFrota[] = [
    { slug: 'painel-a2a', nome: 'Painel A2A', tipo: 'internal' },
    { slug: 'sintetica-engine', nome: 'Sintetica Multi-Agent Engine', tipo: 'product' },
    { slug: 'k2con', nome: 'K2CON', tipo: 'client' },
    { slug: 'aurea-custodia', nome: 'Áurea Custódia', tipo: 'client' },
    { slug: 'valida-ai', nome: 'Valida AI', tipo: 'client' },
    { slug: 'nexus-crm', nome: 'Nexus CRM', tipo: 'product' },
    { slug: 'oraculo', nome: 'Oráculo Fiscal', tipo: 'client' },
    { slug: 'sentinela', nome: 'Sentinela Infra', tipo: 'internal' },
    { slug: 'quantum-mesh', nome: 'Quantum Mesh', tipo: 'product' },
    { slug: 'atlas-bi', nome: 'Atlas BI', tipo: 'client' },
    { slug: 'pulsar-pay', nome: 'Pulsar Pay', tipo: 'client' },
    { slug: 'hyper-flow', nome: 'Hyper Flow', tipo: 'product' },
  ];

  return {
    agentes: agentes.map((a, i) => {
      const ehCentral = ['grok-machine', 'grok-task-giver', 'grok-vega-chat', 'grok-vega-retro'].includes(a.slug);
      const proj = !ehCentral && projetosPadrao.length > 0 ? projetosPadrao[i % projetosPadrao.length]! : null;
      return mapearAgente({
        slug: a.slug,
        kind: a.kind,
        name: a.display_name,
        status: a.status,
        last_seen_at: a.last_seen_at,
        role: ehCentral ? a.slug.replace('grok-', '').replace(/-/g, '_') : a.kind === 'grok_bot' ? 'task_bot' : 'hosted',
        project: proj ? { slug: proj.slug, name: proj.nome } : null,
        current_run: a.current_step ? { state: 'working', summary: a.current_step } : null,
      });
    }),
    projetos: projetosPadrao,
  };
}

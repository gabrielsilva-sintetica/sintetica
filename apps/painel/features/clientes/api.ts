// Seção Clientes: busca, gravação e mapeamento puro (rotas /api/clients, /api/crm, /api/routines do BFF, que repassa
// para /v1/painel/* da painel-api). Erro vira ApiError e estado de erro na tela; nunca dado de exemplo.

import { apiRequest } from '../../lib/http';
import {
  type Linha,
  ehLinha,
  escolher,
  linhas,
  listaDeTexto,
  numero,
  numeroOu,
  texto,
  textoOu,
} from '../../lib/valores';
import type {
  AcaoDoVega,
  Atividade,
  Cadastro,
  Cliente,
  ClienteDetalhe,
  ContagemDeTarefas,
  DadoDoPorte,
  Receita,
  Etapa,
  Negocio,
  NegocioDoCrm,
  NegocioResumo,
  Rotina,
  StatusDoCliente,
  TarefaDoCliente,
  Temperatura,
  TipoDeAtividade,
  TipoDeTicket,
} from './types';

const STATUS: readonly StatusDoCliente[] = ['prospect', 'active', 'paused', 'former'];
const ETAPAS: readonly Etapa[] = ['inbound', 'contacted', 'follow_up', 'proposal', 'closed'];
const TEMPERATURAS: readonly Temperatura[] = ['cold', 'warm', 'hot'];
const TICKETS: readonly TipoDeTicket[] = ['one_off', 'monthly', 'yearly'];
const ATIVIDADES: readonly TipoDeAtividade[] = ['task', 'note', 'meeting', 'call', 'email', 'research', 'drive', 'repo', 'proposal', 'vega'];

// ---------------------------------------------------------------- mapeadores (puros, testados)
function contagem(v: unknown): ContagemDeTarefas {
  const l = ehLinha(v) ? v : {};
  return {
    total: numeroOu(l.total, 0),
    done: numeroOu(l.done, 0),
    running: numeroOu(l.running, 0),
    review: numeroOu(l.review, 0),
    blocked: numeroOu(l.blocked, 0),
    open: numeroOu(l.open, 0),
    progress: numeroOu(l.progress, 0),
    last_update: texto(l.last_update),
  };
}

function negocioResumo(v: Linha): NegocioResumo {
  return {
    id: textoOu(v.id, ''),
    slug: textoOu(v.slug, ''),
    title: textoOu(v.title, '(sem título)'),
    stage: escolher<Etapa>(v.stage, ETAPAS, 'inbound'),
    outcome: escolher(v.outcome, ['open', 'won', 'lost'] as const, 'open'),
    temperature: escolher<Temperatura>(v.temperature, TEMPERATURAS, 'cold'),
    priority: numeroOu(v.priority, 3),
    ticket_cents: numero(v.ticket_cents),
    ticket_kind: escolher<TipoDeTicket>(v.ticket_kind, TICKETS, 'one_off'),
    next_step: texto(v.next_step),
    next_step_at: texto(v.next_step_at),
    ticket_ref_min_cents: numero(v.ticket_ref_min_cents),
    ticket_ref_max_cents: numero(v.ticket_ref_max_cents),
    decision_maker: texto(v.decision_maker),
  };
}

function dadoDoPorte(v: unknown): DadoDoPorte | null {
  if (!ehLinha(v)) return null;
  const valor = texto(v.value);
  return valor ? { value: valor, source: texto(v.source) } : null;
}

export function mapearReceita(v: unknown, consultado_em: unknown): Receita | null {
  if (!ehLinha(v) || !texto(v.situacao)) return null;
  const cnae = ehLinha(v.cnae) ? texto(v.cnae.descricao) : '';
  const capital = typeof v.capital_social === 'number' && Number.isFinite(v.capital_social) ? v.capital_social : null;
  return {
    situacao: texto(v.situacao) ?? '',
    situacao_desde: texto(v.situacao_desde),
    abertura: texto(v.abertura),
    natureza_juridica: texto(v.natureza_juridica) ?? '',
    atividade: cnae ?? '',
    capital_social: capital,
    endereco: texto(v.endereco) ?? '',
    socios: linhas(v.socios)
      .map((s) => ({ nome: texto(s.nome) ?? '', qualificacao: texto(s.qualificacao) ?? '' }))
      .filter((s) => s.nome),
    consultado_em: texto(consultado_em),
  };
}

export function mapearCadastro(v: Linha): Cadastro {
  const porte = ehLinha(v.size) ? v.size : {};
  const meta = ehLinha(v.metadata) ? v.metadata : {};
  return {
    legal_name: texto(v.legal_name),
    cnpj: texto(v.cnpj),
    cnpj_duvida: texto(meta.cnpj_duvida),
    receita: mapearReceita(meta.receita, meta.receita_em),
    city: texto(v.city),
    region: texto(v.region),
    size: { employees: dadoDoPorte(porte.employees), units: dadoDoPorte(porte.units), revenue: dadoDoPorte(porte.revenue) },
    competitors: linhas(v.competitors)
      .map((c) => ({ name: textoOu(c.name, textoOu(c.url, '')), url: texto(c.url) }))
      .filter((c) => c.name),
    tools: listaDeTexto(v.tools),
    sources: linhas(v.sources)
      .map((f) => ({ label: texto(f.label), url: textoOu(f.url, '') }))
      .filter((f) => f.url),
    researched_at: texto(v.researched_at),
  };
}

export function mapearNegocio(v: Linha): Negocio {
  return {
    ...negocioResumo(v),
    offer_md: texto(v.offer_md),
    pains_md: texto(v.pains_md),
    owner: texto(v.owner),
    source: texto(v.source),
    position: numeroOu(v.position, 0),
    stage_changed_at: textoOu(v.stage_changed_at, ''),
    closed_at: texto(v.closed_at),
    created_at: textoOu(v.created_at, ''),
    updated_at: textoOu(v.updated_at, ''),
  };
}

export function mapearCliente(v: Linha): Cliente {
  const ultima = ehLinha(v.last_activity) ? v.last_activity : null;
  return {
    ...mapearCadastro(v),
    id: textoOu(v.id, ''),
    slug: textoOu(v.slug, ''),
    name: textoOu(v.name, textoOu(v.slug, '(sem nome)')),
    status: escolher<StatusDoCliente>(v.status, STATUS, 'prospect'),
    segment: texto(v.segment),
    website: texto(v.website),
    summary: texto(v.summary),
    drive_folder_id: texto(v.drive_folder_id),
    repos: listaDeTexto(v.repos),
    tags: listaDeTexto(v.tags),
    contacts: linhas(v.contacts).map((c) => ({
      name: textoOu(c.name, ''),
      role: texto(c.role) ?? undefined,
      email: texto(c.email) ?? undefined,
      phone: texto(c.phone) ?? undefined,
      notes: texto(c.notes) ?? undefined,
    })),
    vega_synced_at: texto(v.vega_synced_at),
    drive_synced_at: texto(v.drive_synced_at),
    created_at: textoOu(v.created_at, ''),
    updated_at: textoOu(v.updated_at, ''),
    projects: linhas(v.projects).map((p) => ({ slug: textoOu(p.slug, ''), name: textoOu(p.name, ''), status: textoOu(p.status, '') })),
    tasks: contagem(v.tasks),
    open_tasks: numeroOu(v.open_tasks, 0),
    last_activity: ultima
      ? {
          id: textoOu(ultima.id, ''),
          kind: escolher<TipoDeAtividade>(ultima.kind, ATIVIDADES, 'note'),
          title: textoOu(ultima.title, ''),
          created_at: textoOu(ultima.created_at, ''),
          created_by: textoOu(ultima.created_by, 'human'),
        }
      : null,
    deal: ehLinha(v.deal) ? negocioResumo(v.deal) : null,
  };
}

export function mapearAtividade(a: Linha): Atividade {
  return {
    id: textoOu(a.id, ''),
    deal_id: texto(a.deal_id),
    key: texto(a.key),
    kind: escolher<TipoDeAtividade>(a.kind, ATIVIDADES, 'note'),
    title: textoOu(a.title, ''),
    body_md: texto(a.body_md),
    due_at: texto(a.due_at),
    done_at: texto(a.done_at),
    source_url: texto(a.source_url),
    created_by: textoOu(a.created_by, 'human'),
    created_at: textoOu(a.created_at, ''),
  };
}

export function mapearClienteDetalhe(v: Linha): ClienteDetalhe {
  return {
    ...mapearCliente(v),
    context_md: texto(v.context_md),
    scope_md: texto(v.scope_md),
    research_md: texto(v.research_md),
    deals: linhas(v.deals).map(mapearNegocio),
    activities: linhas(v.activities).map(mapearAtividade),
    task_list: linhas(v.task_list).map(
      (t): TarefaDoCliente => ({
        id: textoOu(t.id, ''),
        title: textoOu(t.title, '(sem título)'),
        status: textoOu(t.status, 'backlog'),
        priority: numeroOu(t.priority, 3),
        progress: numeroOu(t.progress, 0),
        project: textoOu(t.project, ''),
        assignee: texto(t.assignee),
        branch: texto(t.branch),
        description_md: texto(t.description_md),
        updated_at: textoOu(t.updated_at, ''),
        completed_at: texto(t.completed_at),
      }),
    ),
    runs: linhas(v.runs).map((r) => ({
      id: textoOu(r.id, ''),
      tool: textoOu(r.tool, ''),
      state: textoOu(r.state, ''),
      summary: texto(r.summary),
      started_at: textoOu(r.started_at, ''),
      last_event_at: texto(r.last_event_at),
    })),
  };
}

export function mapearCrm(v: unknown): { deals: NegocioDoCrm[] } {
  const corpo = ehLinha(v) ? v : {};
  return {
    deals: linhas(corpo.deals).map((d) => {
      const c = ehLinha(d.client) ? d.client : {};
      const prox = ehLinha(d.next_task) ? d.next_task : null;
      return {
        ...mapearNegocio(d),
        client: {
          id: textoOu(c.id, ''),
          slug: textoOu(c.slug, ''),
          name: textoOu(c.name, '(sem nome)'),
          status: escolher<StatusDoCliente>(c.status, STATUS, 'prospect'),
          segment: texto(c.segment),
          summary: texto(c.summary),
          website: texto(c.website),
          drive_folder_id: texto(c.drive_folder_id),
          vega_synced_at: texto(c.vega_synced_at),
          city: texto(c.city),
          region: texto(c.region),
          tools: listaDeTexto(c.tools),
        },
        open_tasks: numeroOu(d.open_tasks, 0),
        next_task: prox ? { id: textoOu(prox.id, ''), title: textoOu(prox.title, ''), due_at: texto(prox.due_at) } : null,
        last_activity_at: texto(d.last_activity_at),
        overdue_tasks: numeroOu(d.overdue_tasks, 0),
      };
    }),
  };
}

export function mapearRotinas(v: unknown): Rotina[] {
  const corpo = ehLinha(v) ? v : {};
  return linhas(corpo.items).map((r) => ({
    id: textoOu(r.id, ''),
    slug: textoOu(r.slug, ''),
    title: textoOu(r.title, ''),
    description: textoOu(r.description, ''),
    cadence: escolher(r.cadence, ['hourly', 'daily', 'weekly'] as const, 'daily'),
    at_time: textoOu(r.at_time, '07:30:00').slice(0, 5),
    weekday: numero(r.weekday),
    enabled: r.enabled !== false,
    next_run_at: texto(r.next_run_at),
    last_run_at: texto(r.last_run_at),
    last_status: r.last_status === 'running' || r.last_status === 'ok' || r.last_status === 'error' ? r.last_status : null,
    last_error: texto(r.last_error),
    last_thread_id: texto(r.last_thread_id),
  }));
}

// ---------------------------------------------------------------- formatação
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export function formatarTicket(cents: number | null, tipo: TipoDeTicket = 'one_off'): string {
  if (cents === null) return 'sem ticket';
  const valor = BRL.format(cents / 100);
  return tipo === 'monthly' ? `${valor}/mês` : tipo === 'yearly' ? `${valor}/ano` : valor;
}

/** Valor do negócio em 12 meses (mensal x 12), para somar a esteira numa unidade só. */
export function valorDoNegocio(n: { ticket_cents: number | null; ticket_kind: TipoDeTicket }): number {
  if (n.ticket_cents === null) return 0;
  return n.ticket_kind === 'monthly' ? n.ticket_cents * 12 : n.ticket_cents;
}

export function formatarValor(cents: number): string {
  return BRL.format(cents / 100);
}

/** Ticket de referência (estimativa): "R$ 2.000 a R$ 4.500/mês", um só valor quando a faixa é um ponto, null sem faixa. */
export function formatarFaixa(min: number | null, max: number | null, tipo: TipoDeTicket = 'one_off'): string | null {
  if (min === null && max === null) return null;
  const a = min ?? max!;
  const b = max ?? min!;
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  const sufixo = tipo === 'monthly' ? '/mês' : tipo === 'yearly' ? '/ano' : '';
  return lo === hi ? `${BRL.format(lo / 100)}${sufixo}` : `${BRL.format(lo / 100)} a ${BRL.format(hi / 100)}${sufixo}`;
}

/** Potencial estimado do negócio em 12 meses (mensal x 12), mínimo e máximo, para somar a coluna ao lado do combinado. */
export function potencialDoNegocio(n: {
  ticket_ref_min_cents: number | null;
  ticket_ref_max_cents: number | null;
  ticket_kind: TipoDeTicket;
}): { min: number; max: number } {
  const a = n.ticket_ref_min_cents ?? n.ticket_ref_max_cents ?? 0;
  const b = n.ticket_ref_max_cents ?? n.ticket_ref_min_cents ?? 0;
  const k = n.ticket_kind === 'monthly' ? 12 : 1;
  return { min: Math.min(a, b) * k, max: Math.max(a, b) * k };
}

const BRL_CURTO = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1 });

/** Faixa somada em texto curto: "R$ 24–54 mil" (mesma unidade), "R$ 900 mil a R$ 1,2 mi" ou um valor só. */
export function formatarPotencial(p: { min: number; max: number }): string {
  const a = BRL_CURTO.format(p.min / 100).replace(/ /g, ' ');
  const b = BRL_CURTO.format(p.max / 100).replace(/ /g, ' ');
  if (a === b) return a;
  const [, va, ua] = /^R\$ ?([\d.,]+) ?(.*)$/.exec(a) ?? [];
  const [, vb, ub] = /^R\$ ?([\d.,]+) ?(.*)$/.exec(b) ?? [];
  return va && vb && ua === ub ? `R$ ${va}–${vb}${ub ? ` ${ub}` : ''}` : `${a} a ${b}`;
}

/** Dias de atraso do próximo passo de um negócio aberto (0 = vence hoje ou ainda não venceu; null = sem prazo). */
export function diasDeAtraso(n: { next_step_at: string | null; outcome: string }, agora: Date = new Date()): number | null {
  if (!n.next_step_at || n.outcome !== 'open') return null;
  const t = new Date(n.next_step_at).getTime();
  if (!Number.isFinite(t)) return null;
  const dia = (x: number) => Math.floor((x - 3 * 3600_000) / 86_400_000); // dia no horário de Brasília
  return Math.max(0, dia(agora.getTime()) - dia(t));
}

/** Cidades e ferramentas que existem na lista, com a contagem, para os filtros da Carteira e do CRM. */
export function opcoesDeFiltro(itens: { city: string | null; tools: string[] }[]) {
  const conta = (valores: string[]) => {
    const m = new Map<string, { nome: string; n: number }>();
    for (const v of valores) {
      const k = v.trim().toLocaleLowerCase('pt-BR');
      if (!k) continue;
      const atual = m.get(k);
      m.set(k, { nome: atual?.nome ?? v.trim(), n: (atual?.n ?? 0) + 1 });
    }
    return [...m.values()].sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome, 'pt-BR'));
  };
  return {
    cidades: conta(itens.map((i) => i.city ?? '')),
    ferramentas: conta(itens.flatMap((i) => i.tools)),
  };
}

/** Passa no filtro de cidade e de ferramenta ('' = todas), sem diferenciar maiúsculas. */
export function passaNoFiltro(i: { city: string | null; tools: string[] }, cidade: string, ferramenta: string): boolean {
  const igual = (a: string, b: string) => a.trim().toLocaleLowerCase('pt-BR') === b.trim().toLocaleLowerCase('pt-BR');
  return (!cidade || igual(i.city ?? '', cidade)) && (!ferramenta || i.tools.some((t) => igual(t, ferramenta)));
}

/** Lê `?city=` e `?tool=` do endereço (vazio = todas). */
export function lerFiltrosDoEndereco(consulta: string | { get(nome: string): string | null }): { cidade: string; ferramenta: string } {
  const q = typeof consulta === 'string' ? new URLSearchParams(consulta) : consulta;
  return { cidade: (q.get('city') ?? '').trim(), ferramenta: (q.get('tool') ?? '').trim() };
}

/** Devolve a consulta atual com `city`/`tool` trocados (vazio remove), mantendo os demais parâmetros. */
export function consultaComFiltros(atual: string, cidade: string, ferramenta: string): string {
  const q = new URLSearchParams(atual);
  if (cidade) q.set('city', cidade);
  else q.delete('city');
  if (ferramenta) q.set('tool', ferramenta);
  else q.delete('tool');
  return q.toString();
}

/** "R$ 15.000" ou "15000,50" -> centavos; vazio -> null. */
export function lerTicket(texto: string): number | null {
  const limpo = texto.replace(/[^\d,.-]/g, '').trim();
  if (!limpo) return null;
  const normal = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo.replace(/\.(?=\d{3}(\D|$))/g, '');
  const n = Number(normal);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

export function tempoRelativo(iso: string | null, agora: Date = new Date()): string {
  if (!iso) return 'nunca';
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '—';
  const s = Math.round((agora.getTime() - t) / 1000);
  const futuro = s < 0;
  const a = Math.abs(s);
  const r =
    a < 60 ? 'agora há pouco' : a < 3600 ? `${Math.round(a / 60)} min` : a < 86400 ? `${Math.round(a / 3600)} h` : `${Math.round(a / 86400)} d`;
  if (r === 'agora há pouco') return r;
  return futuro ? `em ${r}` : `há ${r}`;
}

export function dataCurta(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: 'America/Sao_Paulo' }).replace('.', '');
}

export function linkDoDrive(id: string | null): string | null {
  return id ? `https://drive.google.com/drive/folders/${encodeURIComponent(id)}` : null;
}

export function linkDoRepo(repo: string): string {
  return /^https?:\/\//.test(repo) ? repo : `https://github.com/${repo}`;
}

export function textoDaCadencia(r: Pick<Rotina, 'cadence' | 'at_time' | 'weekday'>): string {
  const dias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  if (r.cadence === 'hourly') return `A cada hora, no minuto ${r.at_time.slice(3)}`;
  if (r.cadence === 'weekly') return `Toda ${dias[r.weekday ?? 1]} às ${r.at_time}`;
  return `Todo dia às ${r.at_time}`;
}

// ---------------------------------------------------------------- chamadas
export async function buscarCarteira(signal?: AbortSignal): Promise<Cliente[]> {
  const corpo = await apiRequest<unknown>('clients', { signal });
  return linhas(ehLinha(corpo) ? corpo.items : []).map(mapearCliente);
}

export async function buscarCliente(slug: string, signal?: AbortSignal): Promise<ClienteDetalhe> {
  const corpo = await apiRequest<unknown>(`clients/${encodeURIComponent(slug)}`, { signal });
  return mapearClienteDetalhe(ehLinha(corpo) ? corpo : {});
}

export async function buscarCrm(signal?: AbortSignal): Promise<NegocioDoCrm[]> {
  return mapearCrm(await apiRequest<unknown>('crm', { signal })).deals;
}

export async function buscarRotinas(signal?: AbortSignal): Promise<Rotina[]> {
  return mapearRotinas(await apiRequest<unknown>('routines', { signal }));
}

export function salvarCliente(slug: string, campos: Record<string, unknown>) {
  return apiRequest<{ slug: string }>(`clients/${encodeURIComponent(slug)}`, { method: 'PATCH', json: campos });
}

export function criarCliente(campos: Record<string, unknown>) {
  return apiRequest<{ id: string; slug: string }>('clients', { method: 'POST', json: campos });
}

export function criarNegocio(campos: Record<string, unknown>) {
  return apiRequest<{ id: string; stage: Etapa }>('crm/deals', { method: 'POST', json: campos });
}

export function salvarNegocio(id: string, campos: Record<string, unknown>) {
  return apiRequest<{ id: string; stage: Etapa; outcome: string }>(`crm/deals/${encodeURIComponent(id)}`, { method: 'PATCH', json: campos });
}

export function moverNegocio(id: string, stage: Etapa, index: number) {
  return apiRequest<{ id: string; stage: Etapa }>(`crm/deals/${encodeURIComponent(id)}/move`, { method: 'POST', json: { stage, index } });
}

export function criarAtividade(slug: string, campos: Record<string, unknown>) {
  return apiRequest<{ id: string }>(`clients/${encodeURIComponent(slug)}/activities`, { method: 'POST', json: campos });
}

export function salvarAtividade(id: string, campos: Record<string, unknown>) {
  return apiRequest<{ id: string }>(`activities/${encodeURIComponent(id)}`, { method: 'PATCH', json: campos });
}

export function vegaAtualizarCliente(slug: string) {
  return apiRequest<{ thread_id: string }>(`clients/${encodeURIComponent(slug)}/vega`, { method: 'POST' });
}

/** Ação do Vega num negócio: abre a conversa "Vega: <ação> <Nome>" no Chat (pesquisa é o padrão de antes). */
export function vegaPesquisarNegocio(id: string, acao: AcaoDoVega = 'pesquisa') {
  return apiRequest<{ thread_id: string; acao?: string; title?: string }>(
    `crm/deals/${encodeURIComponent(id)}/vega?acao=${encodeURIComponent(acao)}`,
    { method: 'POST' },
  );
}

/** As ações do Vega na ordem da gaveta, com o texto do botão e o que cada uma deixa pronto. */
export const ACOES_DO_VEGA: { id: AcaoDoVega; nome: string; resultado: string }[] = [
  { id: 'pesquisa', nome: 'Pesquisar', resultado: 'pesquisa com fonte, dores, oferta e próximo passo' },
  { id: 'follow_up', nome: 'Follow-up', resultado: 'duas versões da próxima mensagem e a tarefa de hoje' },
  { id: 'reuniao', nome: 'Roteiro de reunião', resultado: 'perguntas, objeções e oferta, salvo no Drive' },
  { id: 'proposta', nome: 'Proposta', resultado: 'rascunho no Drive no formato das propostas da casa' },
  { id: 'referencia', nome: 'Ticket de referência', resultado: 'faixa estimada revista com os contratos da casa' },
  { id: 'decisor', nome: 'Quem decide', resultado: 'mapa de quem decide e influencia, com fonte' },
];

/** Dias sem nenhuma atividade no cliente do negócio (sem atividade: desde a última troca de etapa). */
export function diasParado(n: { last_activity_at: string | null; stage_changed_at: string }, agora: Date = new Date()): number {
  const t = new Date(n.last_activity_at ?? n.stage_changed_at).getTime();
  return Number.isFinite(t) ? Math.max(0, Math.floor((agora.getTime() - t) / 86_400_000)) : 0;
}

export type FaixaDoRadar = 'vencidos' | 'parados' | 'sem_decisor' | 'tarefas';

/** Radar do CRM: negócios abertos que pedem ação, em quatro faixas (um negócio pode estar em mais de uma). */
export function radarDoCrm<T extends {
  outcome: string;
  next_step_at: string | null;
  last_activity_at: string | null;
  stage_changed_at: string;
  decision_maker: string | null;
  overdue_tasks: number;
}>(deals: T[], agora: Date = new Date()): Record<FaixaDoRadar, T[]> {
  const abertos = deals.filter((d) => d.outcome === 'open');
  return {
    vencidos: abertos.filter((d) => (diasDeAtraso(d, agora) ?? 0) > 0),
    parados: abertos.filter((d) => diasParado(d, agora) >= 14),
    sem_decisor: abertos.filter((d) => !d.decision_maker || /a confirmar/i.test(d.decision_maker)),
    tarefas: abertos.filter((d) => d.overdue_tasks > 0),
  };
}

export function rodarRotina(slug: string) {
  return apiRequest<{ thread_id: string }>(`routines/${encodeURIComponent(slug)}/run`, { method: 'POST' });
}

export function ajustarRotina(slug: string, campos: Record<string, unknown>) {
  return apiRequest<{ slug: string }>(`routines/${encodeURIComponent(slug)}`, { method: 'PATCH', json: campos });
}

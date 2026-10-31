// Seção Clientes: tipos da Carteira, do Cliente e do CRM (formato das funções SQL das migrations 20261028260000 e
// 20261030241500, que somou o cadastro da empresa, o ticket de referência e quem decide).

export type StatusDoCliente = 'prospect' | 'active' | 'paused' | 'former';
export type Etapa = 'inbound' | 'contacted' | 'follow_up' | 'proposal' | 'closed';
export type Resultado = 'open' | 'won' | 'lost';
export type Temperatura = 'cold' | 'warm' | 'hot';
export type TipoDeTicket = 'one_off' | 'monthly' | 'yearly';
export type TipoDeAtividade =
  | 'task'
  | 'note'
  | 'meeting'
  | 'call'
  | 'email'
  | 'research'
  | 'drive'
  | 'repo'
  | 'proposal'
  | 'vega';

export interface ContagemDeTarefas {
  total: number;
  done: number;
  running: number;
  review: number;
  blocked: number;
  open: number;
  progress: number;
  last_update: string | null;
}

export interface NegocioResumo {
  id: string;
  slug: string;
  title: string;
  stage: Etapa;
  outcome: Resultado;
  temperature: Temperatura;
  priority: number;
  ticket_cents: number | null;
  ticket_kind: TipoDeTicket;
  next_step: string | null;
  next_step_at: string | null;
  /** Ticket de referência: estimativa, nunca misturada ao `ticket_cents` combinado. */
  ticket_ref_min_cents: number | null;
  ticket_ref_max_cents: number | null;
  decision_maker: string | null;
}

export interface Contato {
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  notes?: string;
}

/** Um dado de porte como a fonte diz ("cerca de 2 mil lojas") e de onde veio. */
export interface DadoDoPorte {
  value: string;
  source: string | null;
}

export interface Porte {
  employees: DadoDoPorte | null;
  units: DadoDoPorte | null;
  revenue: DadoDoPorte | null;
}

export interface Concorrente {
  name: string;
  url: string | null;
}

export interface Fonte {
  label: string | null;
  url: string;
}

/** O que a Receita Federal diz do CNPJ (BrasilAPI, guardado em metadata.receita pela API; ninguém digita). */
export interface Receita {
  situacao: string;
  situacao_desde: string | null;
  abertura: string | null;
  natureza_juridica: string;
  atividade: string;
  capital_social: number | null;
  endereco: string;
  socios: { nome: string; qualificacao: string }[];
  consultado_em: string | null;
}

/** Cadastro da empresa (C2h): campos de verdade para filtrar, somar e alertar. */
export interface Cadastro {
  legal_name: string | null;
  cnpj: string | null;
  /** Dúvida anotada quando duas fontes divergem (metadata.cnpj_duvida); quem decide é o Gabriel. */
  cnpj_duvida: string | null;
  /** Dados públicos da Receita; `undefined`/`null` enquanto o CNPJ não foi consultado. */
  receita?: Receita | null;
  city: string | null;
  region: string | null;
  size: Porte;
  competitors: Concorrente[];
  tools: string[];
  sources: Fonte[];
  researched_at: string | null;
}

export interface Cliente extends Cadastro {
  id: string;
  slug: string;
  name: string;
  status: StatusDoCliente;
  segment: string | null;
  website: string | null;
  summary: string | null;
  drive_folder_id: string | null;
  repos: string[];
  tags: string[];
  contacts: Contato[];
  vega_synced_at: string | null;
  drive_synced_at: string | null;
  created_at: string;
  updated_at: string;
  projects: { slug: string; name: string; status: string }[];
  tasks: ContagemDeTarefas;
  open_tasks: number;
  last_activity: { id: string; kind: TipoDeAtividade; title: string; created_at: string; created_by: string } | null;
  deal: NegocioResumo | null;
}

export interface Atividade {
  id: string;
  deal_id: string | null;
  key: string | null;
  kind: TipoDeAtividade;
  title: string;
  body_md: string | null;
  due_at: string | null;
  done_at: string | null;
  source_url: string | null;
  created_by: string;
  created_at: string;
}

export interface TarefaDoCliente {
  id: string;
  title: string;
  status: string;
  priority: number;
  progress: number;
  project: string;
  assignee: string | null;
  branch: string | null;
  description_md: string | null;
  updated_at: string;
  completed_at: string | null;
}

export interface Negocio extends NegocioResumo {
  offer_md: string | null;
  pains_md: string | null;
  owner: string | null;
  source: string | null;
  position: number;
  stage_changed_at: string;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExecucaoDoCliente {
  id: string;
  tool: string;
  state: string;
  summary: string | null;
  started_at: string;
  last_event_at: string | null;
}

export interface ClienteDetalhe extends Cliente {
  context_md: string | null;
  scope_md: string | null;
  research_md: string | null;
  deals: Negocio[];
  activities: Atividade[];
  task_list: TarefaDoCliente[];
  runs: ExecucaoDoCliente[];
}

export interface NegocioDoCrm extends Negocio {
  client: {
    id: string;
    slug: string;
    name: string;
    status: StatusDoCliente;
    segment: string | null;
    summary: string | null;
    website: string | null;
    drive_folder_id: string | null;
    vega_synced_at: string | null;
    city: string | null;
    region: string | null;
    tools: string[];
  };
  open_tasks: number;
  next_task: { id: string; title: string; due_at: string | null } | null;
  /** Última atividade do cliente (radar do CRM, C2i). */
  last_activity_at: string | null;
  /** Tarefas comerciais vencidas do cliente. */
  overdue_tasks: number;
}

/** Ações do Vega sobre um negócio (rota `/crm/deals/{id}/vega?acao=`): ele só rascunha, nunca envia. */
export type AcaoDoVega = 'pesquisa' | 'follow_up' | 'reuniao' | 'proposta' | 'referencia' | 'decisor';

export interface Rotina {
  id: string;
  slug: string;
  title: string;
  description: string;
  cadence: 'hourly' | 'daily' | 'weekly';
  at_time: string;
  weekday: number | null;
  enabled: boolean;
  next_run_at: string | null;
  last_run_at: string | null;
  last_status: 'running' | 'ok' | 'error' | null;
  last_error: string | null;
  last_thread_id: string | null;
}

export const ETAPAS: { id: Etapa; nome: string; cor: string }[] = [
  { id: 'inbound', nome: 'Entrada', cor: 'var(--text-muted)' },
  { id: 'contacted', nome: 'Em contato', cor: 'var(--accent-lo)' },
  { id: 'follow_up', nome: 'Follow-up', cor: 'var(--warm)' },
  { id: 'proposal', nome: 'Em proposta', cor: 'var(--accent-glow)' },
  { id: 'closed', nome: 'Fechado', cor: 'var(--ok)' },
];

export const TEMPERATURAS: { id: Temperatura; nome: string }[] = [
  { id: 'hot', nome: 'Quente' },
  { id: 'warm', nome: 'Morno' },
  { id: 'cold', nome: 'Frio' },
];

export const NOME_DO_STATUS: Record<StatusDoCliente, string> = {
  active: 'Ativo',
  paused: 'Pausado',
  prospect: 'Prospect',
  former: 'Ex-cliente',
};

export const NOME_DA_ATIVIDADE: Record<TipoDeAtividade, string> = {
  task: 'Tarefa',
  note: 'Nota',
  meeting: 'Reunião',
  call: 'Ligação',
  email: 'E-mail',
  research: 'Pesquisa',
  drive: 'Drive',
  repo: 'Repositório',
  proposal: 'Proposta',
  vega: 'Vega',
};

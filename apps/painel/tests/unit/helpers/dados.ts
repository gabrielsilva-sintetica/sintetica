// Linhas no formato que a painel-api devolve (services/painel-api/src/rotas/painel.rs), para os testes.

export const T0 = '2026-10-28T12:00:00Z';
export const T1 = '2026-10-28T12:30:00Z';

export const PROJETO = {
  id: 'p-1',
  slug: 'painel-a2a',
  name: 'Painel A2A de Teste',
  kind: 'product',
  status: 'active',
  summary: 'Projeto vindo da API falsa',
  repo_url: null,
  created_at: T0,
  updated_at: T0,
};

export const DEMANDA = {
  id: 'd-1',
  project_id: 'p-1',
  project_slug: 'painel-a2a',
  title: 'Demanda da API falsa',
  concept: 'front',
  description_md: null,
  status: 'open',
  priority: 2,
  created_at: T0,
  updated_at: T0,
};

export const TAREFA = {
  id: 't-1',
  project_id: 'p-1',
  project_slug: 'painel-a2a',
  demand_id: 'd-1',
  title: 'Tarefa da API falsa',
  status: 'ready',
  priority: 1,
  branch: 'feat/api-falsa',
  progress: 40,
  created_at: T0,
  updated_at: T0,
};

export const AGENTE = {
  id: 'a-1',
  slug: 'claude-code-a',
  kind: 'claude_code',
  display_name: 'Agente da API falsa',
  host: 'maquina-do-teste',
  status: 'busy',
  last_seen_at: T1,
  capabilities: { tools: ['git'] },
};

export const CONTA = {
  id: 'c-1',
  provider: 'claude',
  label: 'claude-max-1',
  tier: 'max',
  state: 'active',
  limit_resets_at: null,
  failover_order: 1,
  notes: null,
};

export const RUN = {
  id: 'r-1',
  agent_id: 'a-1',
  project_id: 'p-1',
  task_id: 't-1',
  tool: 'claude_code',
  host: null,
  branch: 'feat/api-falsa',
  state: 'working',
  summary: 'Rodando os testes',
  started_at: T0,
  last_event_at: T1,
  ended_at: null,
};

export const EVENTO = {
  seq: 5,
  id: 'e-5',
  occurred_at: T1,
  type: 'progress',
  severity: 'info',
  summary: 'Evento da API falsa na metade',
  data: { state: 'working', tool: 'claude_code', percent: 50, current_step: 'Rodando os testes' },
  run_id: 'r-1',
  task_id: 't-1',
};

export const PACKET = {
  id: 'k-1',
  code: 'PKT-20261028-001',
  task_id: 't-1',
  status: 'draft',
  assignee_agent_id: null,
  created_at: T0,
  dispatched_at: null,
  claimed_at: null,
  completed_at: null,
};

export const COLAB_JOB = {
  id: 'j-1',
  project_id: 'p-1',
  task_id: 't-1',
  session_name: 'sessao-colab-da-api-falsa',
  runtime: 'gpu-t4',
  state: 'running',
  cu_used: '12.40',
  started_at: T0,
  ended_at: null,
  created_at: T0,
};

export const CONEXAO = {
  id: 'n-1',
  slug: 'api-de-teste',
  kind: 'api',
  name: 'Conexão da API falsa',
  base_url: 'https://exemplo.invalid/v1',
  doc_path: 'docs/integracoes/teste.md',
  secret_name: 'CHAVE_DE_TESTE',
  status: 'unknown',
  last_check_at: null,
  updated_at: T0,
};

export const DOC = {
  id: 'doc-2',
  repo: 'dono/repositorio',
  path: 'docs/diario/execucoes/B9--MD_EXECUCAO.md',
  kind: 'execution_md',
  commit_sha: 'abc1234',
  content_hash: 'h2',
  structured: { summary: 'Resumo do documento da API falsa', next_act: 'Ligar as telas à API', done: ['Hooks'], risks: [] },
  created_at: T1,
};

export const DOC_ANTERIOR = {
  ...DOC,
  id: 'doc-1',
  content_hash: 'h1',
  created_at: T0,
  structured: { summary: 'Versão antiga', next_act: 'Começar' },
};

export const USO_POR_DIA = {
  from: '2026-10-22',
  to: '2026-10-28',
  group: 'day',
  total: { cost_usd: 12.34, input_tokens: 1000, output_tokens: 200, cache_write_tokens: 100, cache_read_tokens: 900, calls: 7 },
  groups: [
    { key: '2026-10-27', cost_usd: 5, input_tokens: 400, output_tokens: 80, cache_write_tokens: 40, cache_read_tokens: 360, calls: 3 },
    { key: '2026-10-28', cost_usd: 7.34, input_tokens: 600, output_tokens: 120, cache_write_tokens: 60, cache_read_tokens: 540, calls: 4 },
  ],
};

export const USO_POR_CAMADA = {
  ...USO_POR_DIA,
  group: 'layer',
  groups: [
    { key: 'worker', cost_usd: 10, input_tokens: 800, output_tokens: 150, cache_write_tokens: 80, cache_read_tokens: 700, calls: 5 },
    { key: 'scout', cost_usd: 2.34, input_tokens: 200, output_tokens: 50, cache_write_tokens: 20, cache_read_tokens: 200, calls: 2 },
  ],
};

export const USO_POR_MODELO = {
  ...USO_POR_DIA,
  group: 'model',
  groups: [{ key: 'modelo-de-teste', cost_usd: 12.34, input_tokens: 1000, output_tokens: 200, cache_write_tokens: 100, cache_read_tokens: 900, calls: 7 }],
};

export const COMANDO_PENDENTE = {
  id: 'cmd-1',
  seq: 3,
  target_agent_id: 'a-1',
  kind: 'stop',
  status: 'awaiting_confirmation',
  payload: { summary: 'Parar a execução do teste' },
  created_by: 'human',
  created_at: T1,
  delivered_at: null,
  finished_at: null,
};

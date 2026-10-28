import {
  AgentRecord,
  RunRecord,
  PendingActionRecord,
  DailyUsageSummary,
  StreamEventPayload,
} from './api-client';

export const MOCK_AGENTS: AgentRecord[] = [
  {
    slug: 'claude-code-a',
    kind: 'claude_code',
    roleName: 'Claude Code A (Sonnet 3.5)',
    host: 'desktop-gabriel-local',
    status: 'running',
    lastSeenAt: new Date(Date.now() - 1000 * 5).toISOString(),
    activeRunId: 'run_9011',
    activeAccount: 'conta-1-sintetica',
    progressPercent: 74,
  },
  {
    slug: 'claude-code-b',
    kind: 'claude_code',
    roleName: 'Claude Code B (Opus 3)',
    host: 'desktop-gabriel-local',
    status: 'idle',
    lastSeenAt: new Date(Date.now() - 1000 * 25).toISOString(),
    activeAccount: 'conta-2-reserva',
  },
  {
    slug: 'antigravity-ui',
    kind: 'antigravity',
    roleName: 'Antigravity (Front-End & UI Base)',
    host: 'desktop-gabriel-local',
    status: 'running',
    lastSeenAt: new Date().toISOString(),
    activeRunId: 'run_9012',
    progressPercent: 92,
  },
  {
    slug: 'grok-bot',
    kind: 'grok_bot',
    roleName: 'Grok Bot (Automação Contínua)',
    host: 'srv-grok-brasilia',
    status: 'running',
    lastSeenAt: new Date(Date.now() - 1000 * 8).toISOString(),
    activeAccount: 'servico-supabase-direto',
  },
  {
    slug: 'cursor-cloud',
    kind: 'cursor',
    roleName: 'Cursor Cloud Agent',
    host: 'vm-cloud-us-east',
    status: 'idle',
    lastSeenAt: new Date(Date.now() - 1000 * 60).toISOString(),
  },
  {
    slug: 'colab-runner',
    kind: 'colab',
    roleName: 'Colab Runner (L4 GPU)',
    host: 'colab-enterprise-br',
    status: 'idle',
    lastSeenAt: new Date(Date.now() - 1000 * 180).toISOString(),
  },
];

export const MOCK_RUNS: RunRecord[] = [
  {
    id: 'run_9011',
    agentSlug: 'claude-code-a',
    taskTitle: 'A1: Pacote de Contratos e Sincronização de Schemas',
    status: 'running',
    startedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    progress: 74,
    model: 'claude-3-5-sonnet-20241022',
    currentStep: 'Executando suíte de testes de fixtures válidas e inválidas',
  },
  {
    id: 'run_9012',
    agentSlug: 'antigravity-ui',
    taskTitle: 'A5: Casca do Painel e Sistema de Design Base',
    status: 'running',
    startedAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    progress: 92,
    model: 'gemini-3.8-flash',
    currentStep: 'Validação de testes Playwright e acessibilidade axe',
  },
];

export const MOCK_PENDING_ACTIONS: PendingActionRecord[] = [
  {
    id: 'act_101',
    agentSlug: 'claude-code-a',
    action: 'Criação de Banco Supabase',
    description: 'Executar migration 01_schema_supabase_v1.sql no ambiente do projeto.',
    riskLevel: 'crítico',
    createdAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
    status: 'pending',
  },
  {
    id: 'act_102',
    agentSlug: 'antigravity-ui',
    action: 'Commit de Mudança de Servidor',
    description: 'Subir configuração de proxy BFF com cabeçalhos de segurança restritos.',
    riskLevel: 'médio',
    createdAt: new Date(Date.now() - 1000 * 60 * 7).toISOString(),
    status: 'pending',
  },
];

export const MOCK_DAILY_USAGE: DailyUsageSummary = {
  date: new Date().toISOString().slice(0, 10),
  totalCostBrl: 47.85,
  tokensTotal: 1485200,
  tokensCached: 894000,
  costCeilingBrl: 150.0,
  cacheSavingsBrl: 32.4,
};

export const MOCK_INITIAL_EVENTS: StreamEventPayload[] = [
  {
    seq: 1,
    type: 'agent',
    source: 'claude-code-a',
    summary: 'Agente Claude Code A iniciou sessão de desenvolvimento da onda A.',
    timestamp: new Date(Date.now() - 1000 * 120).toISOString(),
    status: 'ok',
  },
  {
    seq: 2,
    type: 'run',
    source: 'antigravity-ui',
    summary: 'Execução A5 atingiu 92% de conclusão com sucesso dos componentes do kit.',
    timestamp: new Date(Date.now() - 1000 * 60).toISOString(),
    status: 'accent',
  },
  {
    seq: 3,
    type: 'command',
    source: 'grok-bot',
    summary: 'Polling de comandos do Grok Bot ativo no canal painel_changes.',
    timestamp: new Date(Date.now() - 1000 * 15).toISOString(),
    status: 'ok',
  },
];

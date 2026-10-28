import {
  ChatMessage,
  ChatThread,
  PacketPreview,
  UsageMetrics,
  ConfirmationRequest,
} from '../types';

export const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'thread-01-planejamento',
    title: 'Despacho de tarefas e roteamento da Onda B',
    createdAt: '2026-10-28T10:30:00Z',
    updatedAt: '2026-10-28T11:15:00Z',
    messageCount: 4,
    spentUsd: 0.14,
    status: 'awaiting_confirmation',
  },
  {
    id: 'thread-02-auditoria',
    title: 'Auditoria de limites e rodízio de contas Grok Bot',
    createdAt: '2026-10-28T09:00:00Z',
    updatedAt: '2026-10-28T09:40:00Z',
    messageCount: 6,
    spentUsd: 0.08,
    status: 'completed',
  },
  {
    id: 'thread-03-seguranca',
    title: 'Verificação de sanitização e dados seguros',
    createdAt: '2026-10-28T08:15:00Z',
    updatedAt: '2026-10-28T08:30:00Z',
    messageCount: 2,
    spentUsd: 0.02,
    status: 'active',
  },
];

export const DEMO_PACKET_EXAMPLE: PacketPreview = {
  schema: 'a2a.packet.v1',
  code: 'PKT-2026-10-28-RUST-API',
  project: 'painel-a2a',
  title: 'Implementação de rotas internas da painel-api em Rust',
  status: 'draft',
  assignee: {
    tool: 'cursor_cloud',
    reason: 'Trabalho estrutural em Rust com endpoints CRUD e tipagem isolada em worktree',
  },
  repo: 'gabrielsilva-sintetica/sintetica',
  branch: 'feat/painel-api-rust',
  ref_commit: '08a0e4d',
  objective_md: 'Construir os manipuladores de rotas /v1/interno/* da painel-api conforme Contratos 06 e 07.',
  read: [
    'painel/contratos/06_api_rest_endpoints.md',
    'painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md',
  ],
  touch: [
    'crates/painel-api/src/routes/**',
    'crates/painel-api/src/handlers/**',
  ],
  do_not_touch: [
    'crates/painel-api/src/auth/**',
    'supabase/**',
  ],
  invariants: [
    'Todas as rotas /v1/interno/* exigem cabeçalho Authorization: Bearer e X-Painel-Session',
    'Respostas no envelope padrão de erro em PT-BR',
  ],
  acceptance: [
    {
      id: 'API-1',
      check: 'cargo test na crate painel-api passa sem falhas',
      verify: 'command',
      command: 'cargo test -p painel-api',
      passed: true,
    },
    {
      id: 'API-2',
      check: 'Rota POST /v1/interno/pending-actions retorna 201 com action_id e expires_at',
      verify: 'command',
      command: 'cargo test test_pending_actions',
      passed: false,
    },
    {
      id: 'API-3',
      check: 'Zero segredos expostos em logs',
      verify: 'grep',
      command: 'grep -rn "PAINEL_INTERNAL_KEY" target/ || true',
      passed: true,
    },
  ],
  budget_hint: {
    layer: 'worker',
    max_minutes: 30,
    max_usd: 0.5,
  },
};

export const DEMO_INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'thread-01-planejamento': [
    {
      id: 'msg-01',
      role: 'user',
      content: 'Por favor, consulte os projetos em andamento e prepare o despacho do packet de rotas da API Rust para o Cursor Cloud Agent.',
      timestamp: '2026-10-28T11:10:00Z',
      status: 'done',
    },
    {
      id: 'msg-02',
      role: 'assistant',
      content: 'Consultei a organização do trabalho através do `scout` e localizei o projeto **painel-a2a**. Em seguida, validei o rascunho do packet com seus critérios de aceite verificáveis.\n\nPara prosseguir com o despacho para o **Cursor Cloud Agent**, é necessária a sua autorização formal.',
      timestamp: '2026-10-28T11:11:00Z',
      layer: 'manager',
      status: 'done',
      toolCalls: [
        {
          toolUseId: 'call-01',
          name: 'listar_projetos',
          toolClass: 'read',
          summary: 'Consulta lista de projetos ativos no banco do painel',
          status: 'completed',
          resultSummary: '3 projetos encontrados (painel-a2a, grokbot, colab-runner)',
          startedAt: Date.now() - 35000,
          durationMs: 420,
        },
        {
          toolUseId: 'call-02',
          name: 'rascunhar_packet',
          toolClass: 'internal_write',
          summary: 'Monta e valida PKT-2026-10-28-RUST-API com schema a2a.packet.v1',
          status: 'completed',
          resultSummary: 'Packet validado com 3 itens de aceite verificáveis',
          startedAt: Date.now() - 25000,
          durationMs: 650,
        },
        {
          toolUseId: 'call-03',
          name: 'despachar_packet',
          toolClass: 'confirm',
          summary: 'Despachar PKT-2026-10-28-RUST-API para Cursor Cloud Agent (branch feat/painel-api-rust)',
          status: 'running',
          startedAt: Date.now() - 10000,
        },
      ],
      confirmation: {
        actionId: 'act-101',
        tool: 'despachar_packet',
        summary: 'Despachar PKT-2026-10-28-RUST-API para Cursor Cloud Agent com estimativa de US$ 0,15',
        costEstimateUsd: 0.15,
        expiresAt: new Date(Date.now() + 29 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        status: 'pending',
        targetAgent: 'cursor',
      },
      packet: DEMO_PACKET_EXAMPLE,
    },
  ],
  'thread-02-auditoria': [
    {
      id: 'msg-03',
      role: 'user',
      content: 'Verifique o estado das contas de IA e das execuções ao vivo do Grok Bot.',
      timestamp: '2026-10-28T09:30:00Z',
      status: 'done',
    },
    {
      id: 'msg-04',
      role: 'assistant',
      content: 'Verifiquei o estado dos agentes e do rodízio:\n\n- **Grok Bot 1**: Online na máquina local, escutando canal `painel_changes`.\n- **Contas de IA**: Conta Primária ativa (82% de limite consumido), Conta Secundária pronta para rodízio automático.\n\nNenhuma intervenção necessária no momento.',
      timestamp: '2026-10-28T09:31:00Z',
      layer: 'manager',
      status: 'done',
      toolCalls: [
        {
          toolUseId: 'call-04',
          name: 'ver_agentes',
          toolClass: 'read',
          summary: 'Consulta status e batimento cardíaco dos agentes',
          status: 'completed',
          resultSummary: 'Todos os agentes operacionais',
          startedAt: Date.now() - 60000,
          durationMs: 310,
        },
      ],
    },
  ],
  'thread-03-seguranca': [
    {
      id: 'msg-05',
      role: 'user',
      content: 'Demonstre a resposta segura ao encontrar um conteúdo potencialmente hostil.',
      timestamp: '2026-10-28T08:20:00Z',
      status: 'done',
    },
    {
      id: 'msg-06',
      role: 'assistant',
      content: 'Todo dado recebido é sanitizado. Por exemplo, o payload: `<script>alert("XSS")</script>` ou links como `[tentativa](javascript:exploit())` são neutralizados e renderizados estritamente como texto inofensivo.',
      timestamp: '2026-10-28T08:21:00Z',
      layer: 'manager',
      status: 'done',
    },
  ],
};

export const INITIAL_USAGE: UsageMetrics = {
  layer: 'manager',
  model: 'claude-opus-5-5',
  inputTokens: 16800,
  outputTokens: 1420,
  cacheCreationInputTokens: 0,
  cacheReadInputTokens: 15400,
  costUsd: 0.14,
  threadSpentUsd: 0.14,
  ceilingUsd: 1.0,
};

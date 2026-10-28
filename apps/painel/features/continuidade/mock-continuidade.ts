import { ContinuityDoc } from './types';

export const MOCK_CONTINUITY_DOCS: ContinuityDoc[] = [
  {
    id: 'cont-001',
    project_slug: 'painel-a2a',
    repo: 'gabrielsilva-sintetica/sintetica',
    path: 'docs/diario/execucoes/A5-painel-ui-base--MD_EXECUCAO.md',
    kind: 'execution_md',
    commit_sha: 'a105a12',
    content_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    saved_by: 'antigravity-1',
    authored_by: 'antigravity',
    created_at: '2026-10-28T04:13:00Z',
    version: 2,
    previous_version_md:
      '# MD de Execução — A5: feat/painel-ui-base (v1)\n\n' +
      '## Estado\n' +
      '- Em andamento: montando tokens e botões.\n' +
      '- Próximo ato: adicionar AppShell e rodar typecheck.',
    content_md:
      '# MD de Execução — A5: feat/painel-ui-base (v2)\n\n' +
      '## Identificação\n' +
      '- ID: A5\n' +
      '- Branch: feat/painel-ui-base\n\n' +
      '## O que foi feito\n' +
      '- Implementado packages/ui com tokens CSS e primitivos.\n' +
      '- Implementado AppShell, LiveFeed, ConfirmCard e KanbanColumn.\n' +
      '- Testes Playwright e Axe aprovados sem violações.\n\n' +
      '## Próximo Ato\n' +
      'Executar as telas de operação da Onda B (B3: Colab, Continuidade, Conexões e Custos).',
    structured: {
      summary: 'Fundação da interface UI base e componentes primitivos com Design System da Sintetica.',
      done: [
        'Criação do pacote @painel/ui com tokens em @layer e tema dark-only',
        'Componentes primitivos: Button, Input, Card, Badge, StatusDot, Tabs, Dialog',
        'AppShell com Sidebar responsivo e paleta de comandos',
        'Testes de acessibilidade Axe sem violações severas/críticas',
      ],
      in_progress: [],
      not_done: [
        'Componente de gráficos interativos complexos (postergado para a tela de Custos B3)',
      ],
      next_act: 'Iniciar desenvolvimento das quatro telas de operação B3 (Colab, Continuidade, Conexões e Custos).',
      decisions: [
        'Adotado Archivo e JetBrains Mono como tipografia oficial',
        'Uso de Tailwind CSS com variáveis CSS mapeadas para o contrato 09',
      ],
      risks: [
        'Orçamento de bundle JS nas telas de dados (limite estrito de 170 KB gz)',
      ],
      key_files: [
        'packages/ui/src/index.ts',
        'apps/painel/app/(painel)/page.tsx',
        'apps/painel/lib/api-client.ts',
      ],
      git_state: '## feat/painel-ui-base...origin/main (limpo, 3 commits à frente)',
    },
  },
  {
    id: 'cont-002',
    project_slug: 'painel-a2a',
    repo: 'gabrielsilva-sintetica/sintetica',
    path: 'docs/diario/execucoes/A3-painel-api-rust--MD_EXECUCAO.md',
    kind: 'execution_md',
    commit_sha: '96e761c',
    content_hash: 'c89307d06587d540cc8c02c9171f76fd4a0f443b74b8823126f588c830dd5fb4',
    saved_by: 'grok-bot-1',
    authored_by: 'claude-code-a',
    created_at: '2026-10-28T04:41:00Z',
    version: 1,
    content_md:
      '# MD de Execução — A3: feat/painel-api-rust\n\n' +
      '## Identificação\n' +
      '- ID: A3\n' +
      '- Backend Rust Axum\n\n' +
      '## Estado\n' +
      'Rotas de ingestão, comandos e SSE implementadas com sucesso.',
    structured: {
      summary: 'Servidor Rust / Axum com conexões Supabase, SSE broadcast e validação de tokens de agentes.',
      done: [
        'Setup do monorepo com workspace Cargo para services/painel-api',
        'Implementação de rotas /v1/agent/* e /v1/ingest/*',
        'Transmissão Server-Sent Events via LISTEN canal painel_changes',
      ],
      in_progress: [],
      not_done: [],
      next_act: 'Integrar endpoints de colab_jobs e connections com o proxy do Next.js.',
      decisions: [
        'Pooler Supabase em modo sessão para suportar LISTEN / NOTIFY nativo',
      ],
      risks: [
        'Sobrecarga de conexões caso o pooler transacional seja utilizado por engano',
      ],
      key_files: [
        'services/painel-api/src/main.rs',
        'services/painel-api/src/routes/sse.rs',
      ],
      git_state: '## feat/painel-api-rust...origin/main (limpo)',
    },
  },
  {
    id: 'cont-003',
    project_slug: 'sintetica-core',
    repo: 'gabrielsilva-sintetica/sintetica',
    path: 'docs/diario/execucoes/A7-grokbot-kit--MD_EXECUCAO.md',
    kind: 'execution_md',
    commit_sha: 'a105a12',
    content_hash: '7d29486c8f498c56fa769a7c36a6e8b2b62d3a985e5d326f51f50a80479101d2',
    saved_by: 'grok-bot-1',
    authored_by: 'antigravity',
    created_at: '2026-10-28T11:08:00Z',
    version: 1,
    content_md:
      '# MD de Execução — A7: feat/grokbot-kit\n\n' +
      'Kit CLI do Grok Bot para leitura e escrita direta no Supabase via RPC.',
    structured: {
      summary: 'Biblioteca CLI e cliente RPC para ingestão de continuidade, eventos e polling de comandos.',
      done: [
        'Cliente RPC com chamadas diretas às funções painel.*',
        'Parser de MD para extração de blocos RETOMADA e seções estruturadas',
        'Outbox offline para tolerância a falhas transitórias de rede',
      ],
      in_progress: [],
      not_done: [],
      next_act: 'Executar testes de ponta a ponta com simulação de interrupção de rede e retomada de sessão.',
      decisions: [
        'Idempotência por sha256 de conteúdo para evitar duplicidade de MDs',
      ],
      risks: [],
      key_files: [
        'agentes/grokbot/cli/src/client.mjs',
        'agentes/grokbot/cli/src/continuity.mjs',
      ],
      git_state: '## feat/grokbot-kit...origin/main (limpo)',
    },
  },
];

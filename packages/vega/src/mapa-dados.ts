// Dados e tipos do Mapa A2A (Contrato 02, Contrato 10 §4, Plano Mestre §2).
// Arquivo .ts puro para consumo pelo pacote, testes e páginas.

import type { EstadoDeProgresso } from './tipos';

export interface EventoHistorico {
  readonly tipo: string;
  readonly sumario: string;
  readonly reacaoVega: string;
  readonly timestamp: string;
}

export interface NoA2A {
  readonly id: string;
  readonly nome: string;
  readonly categoria: 'core' | 'infra' | 'coordenador' | 'executor' | 'destino';
  readonly contaAtiva?: string;
  readonly estado: EstadoDeProgresso;
  readonly ultimoBatimento: string;
  readonly execucaoAtual?: string;
  readonly percentual?: number;
  readonly eventosRecentes?: readonly EventoHistorico[];
}

export const DADOS_DEMO_NOS: readonly NoA2A[] = [
  {
    id: 'vega',
    nome: 'Vega (Core Fly)',
    categoria: 'core',
    contaAtiva: 'claude-opus-5-5 (Manager)',
    estado: 'working',
    ultimoBatimento: 'há 10 s',
    execucaoAtual: 'Supervisão do ecossistema e chat A2A',
    percentual: 88,
    eventosRecentes: [
      { tipo: 'run_started', sumario: 'Chat iniciado pelo operador', reacaoVega: 'pensando', timestamp: '14:20' },
      { tipo: 'packet_claimed', sumario: 'Roteamento aprovado para Claude Code', reacaoVega: 'roteando', timestamp: '14:21' },
    ],
  },
  {
    id: 'painel_api',
    nome: 'API do Painel (Rust)',
    categoria: 'infra',
    contaAtiva: 'Axum Service (Fly)',
    estado: 'working',
    ultimoBatimento: 'há 15 s',
    execucaoAtual: 'Stream SSE e controle de comandos',
    percentual: 100,
    eventosRecentes: [
      { tipo: 'command_ack', sumario: 'Comando start_task emitido', reacaoVega: 'repouso', timestamp: '14:21' },
    ],
  },
  {
    id: 'supabase',
    nome: 'Supabase (DB + Vault)',
    categoria: 'infra',
    contaAtiva: 'Postgres RPC + Vault Cifrado',
    estado: 'idle',
    ultimoBatimento: 'há 30 s',
    execucaoAtual: 'Persistência de tarefas e continuidade',
    percentual: 100,
  },
  {
    id: 'grok_bot',
    nome: 'Grok Bot (Local)',
    categoria: 'coordenador',
    contaAtiva: 'grok-bot-1',
    estado: 'working',
    ultimoBatimento: 'há 45 s (polling 5–10 s)',
    execucaoAtual: 'Auditoria e monitoramento de processos',
    percentual: 75,
    eventosRecentes: [
      { tipo: 'progress', sumario: 'Grok coletou progresso dos terminais', reacaoVega: 'pensando', timestamp: '14:22' },
    ],
  },
  {
    id: 'claude_code',
    nome: 'Claude Code (A & B)',
    categoria: 'executor',
    contaAtiva: 'conta-sintetica-01',
    estado: 'working',
    ultimoBatimento: 'há 1 min',
    execucaoAtual: 'Refatoração da arquitetura e contratos',
    percentual: 85,
    eventosRecentes: [
      { tipo: 'progress', sumario: 'Compilação e testes de integração', reacaoVega: 'pensando', timestamp: '14:23' },
    ],
  },
  {
    id: 'antigravity',
    nome: 'Antigravity',
    categoria: 'executor',
    contaAtiva: 'antigravity-pro-01',
    estado: 'working',
    ultimoBatimento: 'há 2 min',
    execucaoAtual: 'Polimento de UI e fidelidade visual do site',
    percentual: 92,
    eventosRecentes: [
      { tipo: 'progress', sumario: 'Componentes VegaMapaA2A e VegaAbertura', reacaoVega: 'pensando', timestamp: '14:24' },
    ],
  },
  {
    id: 'cursor_cloud',
    nome: 'Cursor Cloud Agent',
    categoria: 'executor',
    contaAtiva: 'cursor-team',
    estado: 'idle',
    ultimoBatimento: 'há 4 min',
    execucaoAtual: 'Aguardando próxima frente em background',
    percentual: 100,
  },
  {
    id: 'colab',
    nome: 'Google Colab (VM)',
    categoria: 'executor',
    contaAtiva: 'colab-gpu-pro',
    estado: 'waiting',
    ultimoBatimento: 'há 3 min',
    execucaoAtual: 'Processamento de lotes e renderização',
    percentual: 60,
  },
  {
    id: 'github',
    nome: 'GitHub',
    categoria: 'destino',
    contaAtiva: 'gabrielsilva-sintetica',
    estado: 'idle',
    ultimoBatimento: 'há 5 min',
    execucaoAtual: 'Sincronização de PRs e MDs de execução',
    percentual: 100,
  },
  {
    id: 'drive',
    nome: 'Google Drive',
    categoria: 'destino',
    contaAtiva: 'drive-sintetica-vault',
    estado: 'idle',
    ultimoBatimento: 'há 12 min (ocioso)',
    execucaoAtual: 'Armazenamento de assets 4K e capturas',
    percentual: 100,
  },
];

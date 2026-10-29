// Tipos do Vega (contrato 10) e o recorte do evento ao vivo (contrato 02) que ele usa.

export type VegaModo = 'monograma' | 'garra' | 'estrela';

export const ESTADOS = [
  'nascendo',
  'repouso',
  'pensando',
  'roteando',
  'esperando_voce',
  'ouvindo',
  'erro',
  'concluido',
  'mascarado',
] as const;
export type VegaEstado = (typeof ESTADOS)[number];

// Contrato 02: os 17 tipos de evento.
export const TIPOS_DE_EVENTO = [
  'run_started',
  'progress',
  'run_ended',
  'error',
  'blocked',
  'account_limit_reached',
  'account_switched',
  'commit_made',
  'continuity_saved',
  'audit_finding',
  'packet_claimed',
  'packet_completed',
  'packet_failed',
  'cursor_run',
  'colab_job',
  'command_ack',
  'note',
] as const;
export type TipoDeEvento = (typeof TIPOS_DE_EVENTO)[number];

// Contrato 02: os 6 valores de progress.state.
export const ESTADOS_DE_PROGRESSO = ['working', 'waiting', 'blocked', 'idle', 'limit_reached', 'error'] as const;
export type EstadoDeProgresso = (typeof ESTADOS_DE_PROGRESSO)[number];

export type Severidade = 'info' | 'warning' | 'error' | 'critical';

// Contrato 02: valores de `tool`.
export const FERRAMENTAS = [
  'claude_code',
  'antigravity',
  'gpt',
  'cursor_cloud',
  'colab',
  'grok_bot',
  'shell',
  'sim_studio',
] as const;
export type Ferramenta = (typeof FERRAMENTAS)[number];

export const NOME_DA_FERRAMENTA: Record<Ferramenta, string> = {
  claude_code: 'Claude Code',
  antigravity: 'Antigravity',
  gpt: 'GPT',
  cursor_cloud: 'Cursor Cloud',
  colab: 'Colab',
  grok_bot: 'Grok',
  shell: 'Shell',
  sim_studio: 'Sim Studio',
};

export interface EventoVivo {
  type: TipoDeEvento;
  severity?: Severidade;
  summary?: string;
  data?: {
    state?: EstadoDeProgresso;
    tool?: string;
    [chave: string]: unknown;
  };
}

// Efeitos que acompanham uma reação, além do estado do símbolo.
export type Efeito = 'golpe' | 'garra_caiu' | 'garra_volta' | 'mascara';

// Momentos que têm frase de brincadeira (contrato 10, seção 3).
export type Momento =
  | 'concluido'
  | 'onda'
  | 'erro_recuperavel'
  | 'garra_volta'
  | 'fila_vazia'
  | 'custo_baixo'
  | 'nome'
  | 'rolling'
  | 'barcelona';

export type Segredo = 'rolling' | 'barcelona';

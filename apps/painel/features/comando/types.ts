// Modelos de tela do centro de comando (home). Montados a partir de GET agents, runs, tasks, commands e usage.

export type EstadoDoAgente = 'running' | 'idle' | 'offline' | 'error';

export interface CentroAgente {
  slug: string;
  nome: string;
  host: string | null;
  status: EstadoDoAgente;
  conta: string | null;
  progresso: number | null;
}

export interface CentroExecucao {
  id: string;
  titulo: string;
  agente: string | null;
  ferramenta: string;
  estado: string;
  progresso: number | null;
  passo: string | null;
}

export interface CentroPendente {
  id: string;
  agente: string;
  acao: string;
  descricao: string;
  criadoEm: string;
}

export interface CentroUso {
  hojeUsd: number;
  tokensHoje: number;
  tokensCacheHoje: number;
  /** custo por dia, do mais antigo ao mais novo */
  serieUsd: number[];
}

export interface DadosDoCentro {
  agentes: CentroAgente[];
  execucoes: CentroExecucao[];
  pendentes: CentroPendente[];
  uso: CentroUso;
}

// Textos curtos da página do Spider: nomes dos achados, durações e o tempo desde um instante.
const NOME_DO_ACHADO: Record<string, string> = {
  log_ausente: 'Log ausente',
  erro_repetido: 'Erro que se repete',
  execucoes_falhando: 'Execuções falhando',
  limite_de_conta: 'Conta no limite',
  execucoes_bloqueadas: 'Execuções bloqueadas',
  fluxo_sequencial: 'Fluxo em série',
  latencia_alta: 'Cauda de latência',
  comandos_falhando: 'Comandos falhando',
  pedido_repetido: 'Pedido repetido',
  regra_sem_origem: 'Regra sem origem',
  servico_fora: 'Serviço fora',
  servico_lento: 'Serviço lento',
  maquina_memoria: 'Máquina: memória',
  maquina_disco: 'Máquina: disco',
  maquina_carga: 'Máquina: carga',
  agente_preso: 'Agente preso',
  comando_parado: 'Comando parado',
  rotina_travada: 'Rotina travada',
  rotina_atrasada: 'Rotina atrasada',
  cache_frio: 'Cache frio',
  custo_do_dia: 'Custo do dia',
};

export function nomeDoAchado(check: string): string {
  return NOME_DO_ACHADO[check] ?? check.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

/** Segundos em palavras curtas: "40 s", "12 min", "3,5 h". */
export function duracao(segundos: number | null | undefined): string {
  if (segundos == null || !Number.isFinite(segundos)) return '—';
  if (segundos < 90) return `${Math.round(segundos)} s`;
  if (segundos < 5400) return `${Math.round(segundos / 60)} min`;
  return `${(segundos / 3600).toFixed(1).replace('.', ',')} h`;
}

/** Alvo do caso sem o hash de agrupamento ("task-giver:1a2b3c4d" → "task-giver"). */
export function alvoLegivel(alvo: string | null): string {
  return (alvo ?? '').replace(/:[0-9a-f]{8}$/, '');
}

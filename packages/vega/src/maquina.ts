// Máquina de estados do símbolo: sinais com prazo, prioridade e tempo mínimo em cada estado (para não tremer).

import type { VegaEstado } from './tipos';

// Ordem do contrato 10 / prompt da B8: erro > esperando você > roteando > pensando > repouso.
// O nascimento fica acima de tudo (dura 1,1 s) e a conclusão é um lampejo entre esperando você e roteando.
export const PRIORIDADE: Record<VegaEstado, number> = {
  nascendo: 8,
  erro: 7,
  ouvindo: 6.5, // o Gabriel está falando com ele: acima de qualquer espera, abaixo do erro
  esperando_voce: 6,
  concluido: 5,
  roteando: 4,
  pensando: 3,
  mascarado: 2,
  repouso: 1,
};

// Quanto tempo cada sinal dura sem ser renovado (null = até alguém limpar).
export const DURACAO_PADRAO_MS: Record<VegaEstado, number | null> = {
  nascendo: 1100,
  erro: 8000,
  esperando_voce: null,
  ouvindo: 60000,
  concluido: 1600,
  roteando: 45000,
  pensando: 30000,
  mascarado: null,
  repouso: null,
};

export const PERMANENCIA_MINIMA_MS = 700;
export const ROLLING_DEPOIS_DE_MS = 20000;

interface Sinal {
  desde: number;
  ate: number | null;
}

export interface Maquina {
  sinais: Partial<Record<VegaEstado, Sinal>>;
  visivel: VegaEstado;
  visivelDesde: number;
}

export function criarMaquina(agora: number, nascer = true): Maquina {
  const maquina: Maquina = { sinais: {}, visivel: 'repouso', visivelDesde: agora };
  return nascer ? resolver(sinalizar(maquina, 'nascendo', agora), agora) : maquina;
}

export function sinalizar(m: Maquina, estado: VegaEstado, agora: number, duracaoMs?: number | null): Maquina {
  const duracao = duracaoMs === undefined ? DURACAO_PADRAO_MS[estado] : duracaoMs;
  return { ...m, sinais: { ...m.sinais, [estado]: { desde: m.sinais[estado]?.desde ?? agora, ate: duracao === null ? null : agora + duracao } } };
}

export function limpar(m: Maquina, estado: VegaEstado): Maquina {
  if (!m.sinais[estado]) return m;
  const sinais = { ...m.sinais };
  delete sinais[estado];
  return { ...m, sinais };
}

function ativos(m: Maquina, agora: number): Partial<Record<VegaEstado, Sinal>> {
  const vivos: Partial<Record<VegaEstado, Sinal>> = {};
  for (const [estado, sinal] of Object.entries(m.sinais) as [VegaEstado, Sinal][]) {
    if (sinal.ate === null || sinal.ate > agora) vivos[estado] = sinal;
  }
  return vivos;
}

export function candidato(m: Maquina, agora: number): VegaEstado {
  let melhor: VegaEstado = 'repouso';
  for (const estado of Object.keys(ativos(m, agora)) as VegaEstado[]) {
    if (PRIORIDADE[estado] > PRIORIDADE[melhor]) melhor = estado;
  }
  return melhor;
}

export function resolver(m: Maquina, agora: number): Maquina {
  const sinais = ativos(m, agora);
  const limpa = { ...m, sinais };
  const proximo = candidato(limpa, agora);
  if (proximo === m.visivel) return limpa;
  const sobe = PRIORIDADE[proximo] > PRIORIDADE[m.visivel];
  const cumpriu = agora - m.visivelDesde >= PERMANENCIA_MINIMA_MS;
  if (sobe || cumpriu) return { ...limpa, visivel: proximo, visivelDesde: agora };
  return limpa;
}

// Daqui a quanto tempo vale chamar `resolver` de novo (prazo que vence ou fim da permanência mínima).
export function proximaRevisaoEmMs(m: Maquina, agora: number): number | null {
  let menor: number | null = null;
  const considerar = (t: number) => {
    const falta = Math.max(0, t - agora);
    if (menor === null || falta < menor) menor = falta;
  };
  for (const sinal of Object.values(m.sinais)) if (sinal?.ate != null) considerar(sinal.ate);
  if (candidato(m, agora) !== m.visivel) considerar(m.visivelDesde + PERMANENCIA_MINIMA_MS);
  return menor;
}

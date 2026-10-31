// O desenho de cada aranha do Spider, por programa: proporção das pernas e do tronco, cor de destaque e o equipamento no
// dorso que diz o que ela faz. Uma tabela só para a galáxia (AranhasDaGalaxia.tsx) e o mapa da /spider (cor e tamanho).
// Gabriel (31/10): "essas aranhas têm que ter designs diferentes e mais legais".
import type { ModuloDoSpider } from './casos';

export type Equipamento = 'olho' | 'antena' | 'lupa' | 'presas' | 'carga' | 'macarico' | 'anel';

export interface DesenhoDaAranha {
  /** comprimento das pernas (1 = padrão) */
  perna: number;
  /** espessura das pernas (unidades do corpo) */
  grossura: number;
  /** tamanho do tronco (1 = padrão) */
  corpo: number;
  /** cor de destaque (núcleo, pés, equipamento) */
  destaque: string;
  equipamento: Equipamento;
}

export const DESENHO_DO_MODULO: Record<ModuloDoSpider, DesenhoDaAranha> = {
  // batedora: pernas longas e finas, um olho grande que varre
  ronda: { perna: 1.28, grossura: 0.028, corpo: 0.82, destaque: '#a5d6ff', equipamento: 'olho' },
  // sentinela das sondas: pequena, antena parabólica no dorso
  sondas: { perna: 0.92, grossura: 0.032, corpo: 0.8, destaque: '#5eead4', equipamento: 'antena' },
  // auditora: lupa na cabeça
  auditor: { perna: 1.02, grossura: 0.034, corpo: 1, destaque: '#c4b5fd', equipamento: 'lupa' },
  // caçadora: presas grandes e listras vermelhas
  caca: { perna: 1.08, grossura: 0.04, corpo: 0.95, destaque: '#f87171', equipamento: 'presas' },
  // carregadora: módulos de carga no dorso (o que ela delega)
  capacidade: { perna: 0.96, grossura: 0.038, corpo: 1.1, destaque: '#86efac', equipamento: 'carga' },
  // soldadora do conserto: braço-maçarico na frente
  conserto: { perna: 0.9, grossura: 0.046, corpo: 1.1, destaque: '#ffcf70', equipamento: 'macarico' },
  // blindada do ciclo da painel-api: anel que gira no dorso (a varredura de 15 min)
  ciclo: { perna: 0.86, grossura: 0.05, corpo: 1.2, destaque: '#eaf3ff', equipamento: 'anel' },
};

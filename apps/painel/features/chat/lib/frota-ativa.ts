// Resumo da frota por camada para a gaveta "Trabalho do Vega": só dado que a API já devolve (GET fleet e o Manual de
// Bordo). Nada de nó fixo: o que não está na frota não aparece.
import { CAMADAS, CAMADA_PADRAO, type Camada, type ManualDeBordo } from '../../../lib/camadas';
import type { AgenteDaFrota, Frota } from '../../agentes/frota/frota-api';
import type { AgentTarget } from '../types';

/** Nomes com que o Gabriel fala da frota (a narrativa da galáxia vem do Manual e fica como legenda). */
export const NOME_DA_CAMADA_NA_GAVETA: Record<Camada, string> = {
  sol: 'Vega',
  diretor: 'Diretores',
  gerente: 'Gerentes',
  agente: 'Agentes',
  fabrica: 'VMs',
  worker: 'Workers',
};

/** Camada que cada alvo de despacho do turno ocupa (o `target` do evento `routing`). */
export const CAMADA_DO_ALVO: Record<AgentTarget, Camada> = {
  grok: 'diretor',
  claude_code: 'gerente',
  antigravity: 'gerente',
  cursor: 'fabrica',
  colab: 'fabrica',
};

export interface CamadaDaGaveta {
  camada: Camada;
  nome: string;
  /** nome da narrativa (Estações de comando, Cruzadores...) como a API manda */
  narrativa: string;
  trabalhando: number;
  noAr: number;
  foraDoAr: number;
  comErro: number;
  total: number;
  /** quem está trabalhando ou no ar, os que trabalham primeiro */
  ativos: AgenteDaFrota[];
}

const ordemDoStatus: Record<AgenteDaFrota['status'], number> = { busy: 0, online: 1, idle: 2, error: 3, offline: 4 };

export function resumirFrota(frota: Frota, manual: ManualDeBordo | null): CamadaDaGaveta[] {
  return CAMADAS.map((camada) => {
    const doGrupo = frota.agentes.filter((a) => a.camada === camada);
    const conta = (...s: AgenteDaFrota['status'][]) => doGrupo.filter((a) => s.includes(a.status)).length;
    const ativos = doGrupo
      .filter((a) => a.status === 'busy' || a.status === 'online' || a.status === 'idle')
      .sort((a, b) => ordemDoStatus[a.status] - ordemDoStatus[b.status] || a.nome.localeCompare(b.nome, 'pt-BR'));
    return {
      camada,
      nome: NOME_DA_CAMADA_NA_GAVETA[camada],
      narrativa: legendaDaCamada(camada, manual),
      trabalhando: conta('busy'),
      noAr: conta('online', 'idle'),
      foraDoAr: conta('offline'),
      comErro: conta('error'),
      total: doGrupo.length,
      ativos,
    };
  });
}

/** O que o agente faz agora, em uma linha, só com o que a API trouxe (execução aberta, seção ou projeto). */
export function oQueFazAgora(a: AgenteDaFrota): string | null {
  return a.execucao?.resumo ?? a.secaoDoProjeto?.nome ?? a.projeto?.nome ?? null;
}

/** O nome da camada na narrativa da galáxia (Estações de comando, Cruzadores...): a frase do Manual antes dos dois-pontos. O Vega não repete o nome. */
export function legendaDaCamada(camada: Camada, manual: ManualDeBordo | null): string {
  if (camada === 'sol') return '';
  const frase = manual?.camadas.find((x) => x.camada === camada)?.narrativa ?? CAMADA_PADRAO[camada].narrativa;
  return frase.split(':')[0]!.trim();
}

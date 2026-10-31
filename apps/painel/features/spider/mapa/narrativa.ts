// A narrativa do mapa casada com a da galáxia: cada corpo é desenhado com a MESMA peça que a galáxia usa para ele, então quem
// vê os dois ambientes reconhece o mesmo corpo. No mapa a peça vai no núcleo do painel circular do agente:
//   Sol (Vega) → o Sol · bot de tarefa (Diretor) → a estação · Gerente → o cruzador · Worker → o drone ·
//   Indústria → o estaleiro (Cursor Cloud, VM) ou a fundição · Especialista → o satélite
// e cada projeto mostra o PLANETA que tem na galáxia (a peça própria da empresa, ou uma das variações), que se dissolve
// nas tarefas dele quando o zoom se aproxima: a superfície do planeta é o trabalho.
import type { Camada } from '../../../lib/camadas';
import { peca, type IdDaPeca } from '../../../components/pecas/catalogo';
import type { Frota } from '../../agentes/frota/frota-api';
import { VARIACOES_DE_PLANETA, hash, industriaDo, pecaDoPlaneta } from '../../agentes/frota/galaxia';
import type { Cluster, Mundo } from './mundo';

export type PecaDoNo = 'sol' | 'estacao' | 'cruzador' | 'worker' | 'estaleiro' | 'fundicao' | 'satelite';

export const PECAS_DOS_NOS: PecaDoNo[] = ['sol', 'estacao', 'cruzador', 'worker', 'estaleiro', 'fundicao', 'satelite'];

export function pecaDaCamada(camada: Camada, industria: 'estaleiro' | 'fundicao' | null = null): PecaDoNo {
  switch (camada) {
    case 'sol':
      return 'sol';
    case 'diretor':
      return 'estacao';
    case 'gerente':
      return 'cruzador';
    case 'worker':
      return 'worker';
    case 'fabrica':
      return industria ?? 'estaleiro';
    default:
      return 'satelite';
  }
}

/** A peça de cada nó do mapa (por id do nó), pela camada do banco e, nas fábricas, pelo tipo da máquina. */
export function pecasDosNos(m: Mundo, frota: Frota | null): Map<string, PecaDoNo> {
  const porSlug = new Map((frota?.agentes ?? []).map((a) => [a.slug, a]));
  const saida = new Map<string, PecaDoNo>();
  for (const n of m.nos.values()) {
    const a = porSlug.get(n.slug);
    saida.set(n.id, pecaDaCamada(n.camada, n.camada === 'fabrica' && a ? industriaDo(a) : null));
  }
  return saida;
}

/** O endereço da imagem de uma peça do catálogo da galáxia. */
export const imagemDaPeca = (id: IdDaPeca): string => peca(id).imagem;

/**
 * O planeta (ou a estação) de um cluster: o do projeto na galáxia; a empresa com mais de um projeto usa o do maior; o
 * grupo interno da Sintetica usa a sede e o de produtos, a estação-vitrine do site.
 */
export function planetaDoCluster(c: Cluster, m: Mundo): IdDaPeca | null {
  if (c.tipo === 'projeto' && c.slug) return pecaDoPlaneta(c.slug, (hash(c.slug) % VARIACOES_DE_PLANETA) + 1);
  if (c.id === 'grupo:internal') return 'sede-sintetica' as IdDaPeca;
  if (c.id === 'grupo:product') return 'estacao-sintetica-site' as IdDaPeca;
  if (c.tipo === 'empresa' || c.id.startsWith('grupo:')) {
    const maior = c.filhos
      .map((id) => m.clusters.get(id))
      .filter((x): x is Cluster => !!x)
      .sort((a, b) => b.tarefas - a.tarefas)[0];
    return maior ? planetaDoCluster(maior, m) : null;
  }
  return null;
}

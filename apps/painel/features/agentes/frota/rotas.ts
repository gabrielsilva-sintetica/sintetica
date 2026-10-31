// As rotas das naves da galáxia (parte pura, testada): de cada estação do Vega e da sede até cada planeta com tráfego,
// agora de doca a doca. A nave sai pela boca da doca do corpo de origem (uma doca por rota, no bordo, virada para o destino)
// e chega ao porto orbital do planeta (peça `porto-orbital`, na borda de fora das órbitas dos agentes, virado para a origem).
import { alcanceDasOrbitas, type Planeta } from './galaxia';
import { bocaNoMundo, docaNoBordo, idDaDoca, type Ponto } from './docas';

/** Quem emite naves: uma estação do Vega ou a sede. */
export interface Emissor {
  id: string;
  x: number;
  y: number;
  /** raio do corpo (onde fica o bordo da doca) */
  raio: number;
  destinos: string[];
}

export interface PortoDoPlaneta {
  x: number;
  y: number;
  tamanho: number;
  boca: { x: number; y: number; largura: number };
}

export interface RotaDaGalaxia {
  chave: string;
  indice: number;
  emissor: Emissor;
  planeta: Planeta;
  /** a doca do corpo de origem (no bordo, virada para o planeta) */
  doca: { x: number; y: number; ang: number; largura: number };
  porto: PortoDoPlaneta;
  /** extremos do voo: ida = doca → porto; volta = porto → doca */
  de: Ponto;
  meio: Ponto;
  para: Ponto;
  /** id (`data-doca`) da porta da doca do emissor e da do porto do planeta */
  idDocaEmissor: string;
  idDocaPorto: string;
  /** a ordem do voo: de onde sai e onde chega (conforme o sentido dos dados) */
  idDocaDe: string;
  idDocaPara: string;
}

/** Tamanho do porto orbital de um planeta (cresce de leve com o planeta). */
export const tamanhoDoPorto = (p: Planeta) => Math.round(30 + Math.min(10, p.tamanho / 12));
export const LARGURA_DA_DOCA_DO_BORDO = 12;

export function montarRotas(emissores: Emissor[], planetaPorChave: Map<string, Planeta>): RotaDaGalaxia[] {
  const rotas: RotaDaGalaxia[] = [];
  for (const e of emissores) {
    e.destinos.forEach((d, i) => {
      const p = planetaPorChave.get(d);
      if (!p) return;
      const doca = { ...docaNoBordo(e, e.raio, p), largura: LARGURA_DA_DOCA_DO_BORDO };
      // o porto do planeta fica depois das órbitas dos agentes, do lado da origem
      const alcance = Math.max(p.tamanho / 2, alcanceDasOrbitas(p.luas)) + 18;
      const tamanho = tamanhoDoPorto(p);
      const centro = docaNoBordo(p, alcance, e);
      const boca = bocaNoMundo('porto-orbital', centro, tamanho) ?? { x: centro.x, y: centro.y, largura: tamanho * 0.3 };
      const porto: PortoDoPlaneta = { x: centro.x, y: centro.y, tamanho, boca };
      const idDoca = `${e.id}>${d}`;
      const idPorto = `porto:${d}:${e.id}`;
      const ida = p.fluxo !== 'volta';
      const a = ida ? { x: doca.x, y: doca.y } : { x: boca.x, y: boca.y };
      const b = ida ? { x: boca.x, y: boca.y } : { x: doca.x, y: doca.y };
      rotas.push({
        chave: `${e.id}-${d}`,
        indice: i,
        emissor: e,
        planeta: p,
        doca,
        porto,
        de: a,
        meio: { x: (a.x + b.x) / 2 + (b.y - a.y) * 0.18, y: (a.y + b.y) / 2 - (b.x - a.x) * 0.18 },
        para: b,
        idDocaEmissor: idDaDoca(idDoca),
        idDocaPorto: idDaDoca(idPorto),
        idDocaDe: ida ? idDaDoca(idDoca) : idDaDoca(idPorto),
        idDocaPara: ida ? idDaDoca(idPorto) : idDaDoca(idDoca),
      });
    });
  }
  return rotas;
}

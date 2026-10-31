// Docas de naves (Gabriel, 2026-10-31: "as naves que saem precisam sair de um ambiente de um docker de naves mesmo, a
// portinha abrindo"). Parte pura, testada: onde fica a boca da doca de cada corpo e o ciclo de uma nave (porta abre, a
// nave nasce de dentro, porta fecha, voo, porta do destino abre, a nave entra, porta fecha).
import { PECAS, type IdDaPeca } from '../../../components/pecas/catalogo';

export interface Ponto {
  x: number;
  y: number;
}

/** Onde a boca da doca está numa peça com doca desenhada: fração do quadrado da peça e largura (fração do quadrado). */
export interface BocaDaPeca {
  cx: number;
  cy: number;
  largura: number;
}

/** A boca da doca da peça (do catálogo), ou null se a peça não tem doca desenhada. */
export function bocaDaPeca(id: IdDaPeca | string): BocaDaPeca | null {
  const p = (PECAS as Record<string, { doca?: BocaDaPeca }>)[id];
  return p?.doca ?? null;
}

/** O desenho de cada corpo ocupa 84% do quadrado da peça (ver `OCUPA` na galáxia). */
export const OCUPA_DA_PECA = 0.84;

/** Posição da boca da doca no mundo, dado o centro do corpo e o tamanho dele (o que a galáxia chama de `tamanho`). */
export function bocaNoMundo(id: IdDaPeca | string, centro: Ponto, tamanho: number): { x: number; y: number; largura: number } | null {
  const b = bocaDaPeca(id);
  if (!b) return null;
  const lado = tamanho / OCUPA_DA_PECA;
  return { x: centro.x + (b.cx - 0.5) * lado, y: centro.y + (b.cy - 0.5) * lado, largura: b.largura * lado };
}

/** Doca de borda (corpo sem doca desenhada): no bordo do corpo, virada para o alvo da rota. `ang` em graus. */
export function docaNoBordo(corpo: Ponto, raio: number, alvo: Ponto): { x: number; y: number; ang: number } {
  const dx = alvo.x - corpo.x;
  const dy = alvo.y - corpo.y;
  const d = Math.hypot(dx, dy) || 1;
  return { x: corpo.x + (dx / d) * raio, y: corpo.y + (dy / d) * raio, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
}

const suave = (t: number) => t * t * (3 - 2 * t);
const faixa = (u: number, de: number, ate: number) => Math.min(1, Math.max(0, (u - de) / (ate - de)));

/** O que acontece com a nave e com as duas portas num ponto do ciclo (u de 0 a 1). */
export interface FaseDaNave {
  /** quanto do caminho já andou (0 na doca de saída, 1 na de chegada) */
  trajeto: number;
  /** tamanho da nave (0 escondida dentro da doca, 1 em voo) */
  escala: number;
  /** abertura da porta da doca de saída (0 fechada, 1 aberta) */
  saida: number;
  /** abertura da porta da doca de chegada */
  chegada: number;
}

/**
 * O ciclo da nave: 0–8% a porta de saída abre; 8–18% a nave nasce de dentro; 18–26% a porta fecha e a nave ganha
 * distância; 26–82% voo; 82–90% a porta de chegada abre; 90–97% a nave entra; 97–100% a porta fecha.
 */
export function faseDaNave(u: number): FaseDaNave {
  const x = ((u % 1) + 1) % 1;
  let trajeto: number;
  if (x < 0.08) trajeto = 0;
  else if (x < 0.18) trajeto = 0.04 * faixa(x, 0.08, 0.18);
  else if (x < 0.26) trajeto = 0.04 + 0.06 * faixa(x, 0.18, 0.26);
  else if (x < 0.82) trajeto = 0.1 + 0.8 * faixa(x, 0.26, 0.82);
  else if (x < 0.9) trajeto = 0.9 + 0.04 * faixa(x, 0.82, 0.9);
  else if (x < 0.97) trajeto = 0.94 + 0.06 * faixa(x, 0.9, 0.97);
  else trajeto = 1;

  let escala = 1;
  if (x < 0.08) escala = 0;
  else if (x < 0.18) escala = 0.25 + 0.75 * suave(faixa(x, 0.08, 0.18));
  else if (x >= 0.9 && x < 0.97) escala = 1 - 0.8 * suave(faixa(x, 0.9, 0.97));
  else if (x >= 0.97) escala = 0;

  const saida = x < 0.08 ? suave(faixa(x, 0, 0.08)) : x < 0.18 ? 1 : x < 0.26 ? 1 - suave(faixa(x, 0.18, 0.26)) : 0;
  const chegada = x < 0.82 ? 0 : x < 0.9 ? suave(faixa(x, 0.82, 0.9)) : x < 0.97 ? 1 : 1 - suave(faixa(x, 0.97, 1));
  return { trajeto, escala, saida, chegada };
}

/** Ponto de uma curva quadrática de a → m → b em t (0 a 1), e o ângulo da tangente em graus. */
export function pontoDaCurva(a: Ponto, m: Ponto, b: Ponto, t: number): { x: number; y: number; ang: number } {
  const v = 1 - t;
  return {
    x: v * v * a.x + 2 * v * t * m.x + t * t * b.x,
    y: v * v * a.y + 2 * v * t * m.y + t * t * b.y,
    ang: (Math.atan2(2 * v * (m.y - a.y) + 2 * t * (b.y - m.y), 2 * v * (m.x - a.x) + 2 * t * (b.x - m.x)) * 180) / Math.PI,
  };
}

/** Id da doca no DOM (`data-doca`): onde a nave escreve a abertura da porta. */
export const idDaDoca = (corpo: string, lado: 'saida' | 'chegada' | 'unica' = 'unica') => `${corpo}:${lado}`;

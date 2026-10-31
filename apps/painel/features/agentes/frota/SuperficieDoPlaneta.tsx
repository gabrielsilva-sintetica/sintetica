// A superfície do planeta (Gabriel, 31/10: "planetas com partes internas, continentes... vai só aumentando o nível de detalhes"):
// quando o zoom enche a tela com o planeta, a imagem dele se dissolve numa visão orbital de baixa altitude (continentes,
// mares, redes de cidades luminosas), recortada no círculo do planeta, com a luz de uma estrela só (o sol: o lado oposto a ele
// escurece) e o ar fino na borda. A textura só é pedida quando o planeta passa de LIMIAR pixels na tela (2048 px de imagem).
// Imagens do Gemini Pro em 2048 px (prompt PromptLens em assets-src/galaxia/superficies.json), em public/painel/galaxia/.
import React, { useContext, useId } from 'react';
import { hash, type Planeta } from './galaxia';
import { NivelDeDetalheContexto } from '../../../components/pecas/PecaVisual';
import estilos from './galaxia.module.css';

/** Quantas texturas de superfície existem (superficie-1..N.webp). */
export const TEXTURAS_DE_SUPERFICIE = 2;
/** Pixels de tela do diâmetro do planeta em que a superfície começa a aparecer, e em que está inteira. */
export const SUPERFICIE_DE = 380;
export const SUPERFICIE_ATE = 640;

/** Qual textura: estável pelo projeto (nada sorteado). */
export const texturaDoPlaneta = (chave: string) => (hash(`superficie:${chave}`) % TEXTURAS_DE_SUPERFICIE) + 1;

/** Quanto da superfície aparece (0 a 1) para um planeta de `diametro` pixels na tela. */
export const opacidadeDaSuperficie = (diametro: number) => Math.min(1, Math.max(0, (diametro - SUPERFICIE_DE) / (SUPERFICIE_ATE - SUPERFICIE_DE)));

/** Quanto o centro da luz se afasta do centro do planeta, em % do círculo (o gradiente antigo, 36%/34%, ficava a ~21%). */
export const AFASTAMENTO_DA_LUZ = 21;

/** Ângulo (graus, eixo y para baixo como no SVG) da direção do planeta para o sol no mundo. */
export const anguloParaOSol = (p: { x: number; y: number }, sol: { x: number; y: number }) => (Math.atan2(sol.y - p.y, sol.x - p.x) * 180) / Math.PI;

/** Centro do gradiente de luz (em %): do lado do planeta que olha para o sol. Sem sol, o canto antigo (36%, 34%). */
export function centroDaLuz(p: { x: number; y: number }, sol?: { x: number; y: number }): { cx: number; cy: number } {
  if (!sol || (sol.x === p.x && sol.y === p.y)) return { cx: 36, cy: 34 };
  const a = (anguloParaOSol(p, sol) * Math.PI) / 180;
  return { cx: 50 + AFASTAMENTO_DA_LUZ * Math.cos(a), cy: 50 + AFASTAMENTO_DA_LUZ * Math.sin(a) };
}

export function SuperficieDoPlaneta({ p, sol }: { p: Pick<Planeta, 'chave' | 'tamanho' | 'forma' | 'x' | 'y'>; sol?: { x: number; y: number } }) {
  const { pxPorUnidade } = useContext(NivelDeDetalheContexto);
  const id = useId().replace(/:/g, '');
  const raio = (p.tamanho / 2) * 0.97;
  const luz = centroDaLuz(p, sol);
  const aparece = opacidadeDaSuperficie(p.tamanho * pxPorUnidade);
  if (p.forma !== 'planeta' || aparece <= 0) return null;
  return (
    <g className={estilos.superficie} style={{ opacity: aparece }} aria-hidden="true" pointerEvents="none">
      <defs>
        <clipPath id={`sup-${id}`}>
          <circle r={raio} />
        </clipPath>
        <radialGradient id={`luz-${id}`} cx={`${luz.cx.toFixed(1)}%`} cy={`${luz.cy.toFixed(1)}%`} r="90%">
          <stop offset="0%" stopColor="rgba(2,2,8,0)" />
          <stop offset="55%" stopColor="rgba(2,2,8,0.08)" />
          <stop offset="100%" stopColor="rgba(2,2,8,0.58)" />
        </radialGradient>
        <radialGradient id={`ar-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="88%" stopColor="rgba(192,132,252,0)" />
          <stop offset="100%" stopColor="rgba(192,132,252,0.55)" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#sup-${id})`}>
        <image
          href={`/painel/galaxia/superficie-${texturaDoPlaneta(p.chave)}.webp`}
          x={-raio * 1.35}
          y={-raio * 1.35}
          width={raio * 2.7}
          height={raio * 2.7}
          className={estilos.superficieImagem}
          preserveAspectRatio="xMidYMid slice"
        />
        <circle r={raio} fill={`url(#luz-${id})`} />
      </g>
      <circle r={raio} fill={`url(#ar-${id})`} />
    </g>
  );
}

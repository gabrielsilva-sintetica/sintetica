// A superfície do planeta (Gabriel, 31/10: "planetas com partes internas, continentes... vai só aumentando o nível de detalhes"):
// quando o zoom enche a tela com o planeta, a imagem dele se dissolve numa visão orbital de baixa altitude (continentes,
// mares, redes de cidades luminosas), recortada no círculo do planeta, com a luz de uma estrela só (o lado de baixo à direita
// escurece) e o ar fino na borda. A textura só é pedida quando o planeta passa de SUPERFICIE_DE pixels na tela; de perto troca
// para a de 2048 px e, no zoom máximo, ganha uma camada de relevo fino. Cinco projetos têm superfície própria.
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

/** Projetos com superfície própria (superficie-<chave>.webp), desenhada a partir do que o projeto é; o porquê de cada uma
 *  está em assets-src/galaxia/superficies.json → projetos.porque. */
export const SUPERFICIES_DE_PROJETO = ['k2con', 'iocus', 'aurea-custodia', 'fensor', 'via-permuta'] as const;

/** Qual textura: a do projeto, se houver; senão uma das genéricas, estável pelo projeto (nada sorteado). */
export const texturaDoPlaneta = (chave: string): string =>
  (SUPERFICIES_DE_PROJETO as readonly string[]).includes(chave)
    ? chave
    : String((hash(`superficie:${chave}`) % TEXTURAS_DE_SUPERFICIE) + 1);

/** Quanto da superfície aparece (0 a 1) para um planeta de `diametro` pixels na tela. */
export const opacidadeDaSuperficie = (diametro: number) => Math.min(1, Math.max(0, (diametro - SUPERFICIE_DE) / (SUPERFICIE_ATE - SUPERFICIE_DE)));

/** A textura cobre o círculo com folga para girar (√2 ≈ 1,42); mais folga só desperdiça pixels. */
export const FOLGA_DA_TEXTURA = 1.45;
/** Diâmetro na tela a partir do qual a textura troca para a versão de 2048 px (a de 1536 já esticaria). */
export const SUPERFICIE_HD = 1000;
/** Zoom máximo (Gabriel, 31/10: "nível máximo de zooms"): com o planeta maior que a tela, uma segunda cópia da textura,
 *  4 vezes maior e em modo overlay, entra como relevo fino (a mesma ideia do detail map dos jogos): de DETALHE_DE a DETALHE_ATE. */
export const DETALHE_DE = 1300;
export const DETALHE_ATE = 2600;
export const opacidadeDoDetalhe = (diametro: number) => 0.4 * Math.min(1, Math.max(0, (diametro - DETALHE_DE) / (DETALHE_ATE - DETALHE_DE)));

/** Arquivo da textura para um diâmetro de tela: a de 1536 px ou, de perto, a de 2048 px. */
export const arquivoDaSuperficie = (chave: string, diametro: number) =>
  `/painel/galaxia/${diametro >= SUPERFICIE_HD ? 'hd/' : ''}superficie-${texturaDoPlaneta(chave)}.webp`;

export function SuperficieDoPlaneta({ p }: { p: Pick<Planeta, 'chave' | 'tamanho' | 'forma'> }) {
  const { pxPorUnidade } = useContext(NivelDeDetalheContexto);
  const id = useId().replace(/:/g, '');
  const raio = (p.tamanho / 2) * 0.97;
  const diametro = p.tamanho * pxPorUnidade;
  const aparece = opacidadeDaSuperficie(diametro);
  const detalhe = opacidadeDoDetalhe(diametro);
  const lado = raio * 2 * FOLGA_DA_TEXTURA;
  if (p.forma !== 'planeta' || aparece <= 0) return null;
  return (
    <g className={estilos.superficie} style={{ opacity: aparece }} aria-hidden="true" pointerEvents="none">
      <defs>
        <clipPath id={`sup-${id}`}>
          <circle r={raio} />
        </clipPath>
        <radialGradient id={`luz-${id}`} cx="36%" cy="34%" r="90%">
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
          href={arquivoDaSuperficie(p.chave, diametro)}
          x={-lado / 2}
          y={-lado / 2}
          width={lado}
          height={lado}
          className={estilos.superficieImagem}
          preserveAspectRatio="xMidYMid slice"
        />
        {detalhe > 0 && (
          <image
            href={arquivoDaSuperficie(p.chave, SUPERFICIE_HD)}
            x={-lado * 2}
            y={-lado * 2}
            width={lado * 4}
            height={lado * 4}
            className={`${estilos.superficieImagem} ${estilos.superficieDetalhe}`}
            style={{ opacity: detalhe }}
            preserveAspectRatio="xMidYMid slice"
          />
        )}
        <circle r={raio} fill={`url(#luz-${id})`} />
      </g>
      <circle r={raio} fill={`url(#ar-${id})`} />
    </g>
  );
}

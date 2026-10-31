// A superfície do planeta (Gabriel, 31/10: "planetas com partes internas, continentes... vai só aumentando o nível de detalhes"):
// quando o zoom enche a tela com o planeta, a imagem dele se dissolve numa visão orbital de baixa altitude (continentes,
// mares, redes de cidades luminosas), recortada no círculo do planeta, com a luz de uma estrela só (o sol: o lado oposto a ele
// escurece) e o ar fino na borda. A textura só é pedida quando o planeta passa de SUPERFICIE_DE pixels na tela; de perto troca
// para a de 2048 px e, no zoom máximo, ganha uma camada de relevo fino. Cinco projetos têm superfície própria.
// Imagens do Gemini Pro em 2048 px (prompt PromptLens em assets-src/galaxia/superficies.json), em public/painel/galaxia/.
import React, { useContext, useEffect, useId, useState } from 'react';
import { hash, type Planeta } from './galaxia';
import { NivelDeDetalheContexto, PecaNoSvg, useMovimentoReduzidoDoNavegador } from '../../../components/pecas/PecaVisual';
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
/** Zoom máximo (Gabriel, 31/10: "nível máximo de zooms"): a textura de 2048 px esticada borra, então por cima dela entram
 *  camadas em ladrilho (o detail map dos jogos), cada uma quando a anterior começa a borrar. `ladrilhos` = quantos ladrilhos
 *  cabem no lado da textura; `de`/`ate` = diâmetro do planeta na tela; `perto` = a camada usa o close-up do projeto
 *  (perto/superficie-<chave>.webp: a mesma paisagem vista a baixa altitude, ladrilho sem emenda) em vez da própria textura. */
export const CAMADAS_DE_DETALHE = [
  { ladrilhos: 5, de: 1300, ate: 2600, forca: 0.38, perto: false },
  { ladrilhos: 16, de: 3800, ate: 8000, forca: 0.85, perto: true },
] as const;
export type CamadaDeDetalhe = (typeof CAMADAS_DE_DETALHE)[number];
export const opacidadeDoDetalhe = (diametro: number, c: CamadaDeDetalhe = CAMADAS_DE_DETALHE[0]) =>
  c.forca * Math.min(1, Math.max(0, (diametro - c.de) / (c.ate - c.de)));

/** Os ladrilhos de uma camada que tocam o círculo (x, y do canto). São <image> soltos, não <pattern>: com o zoom de 400x o
 *  Chrome rasteriza o ladrilho do pattern no tamanho em unidades do SVG (uma fração de unidade) e tudo borra. */
export function ladrilhosNoCirculo(lado: number, n: number, raio: number): Array<[number, number]> {
  const t = lado / n;
  const fora = raio + t * Math.SQRT1_2;
  const lista: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = -lado / 2 + i * t;
      const y = -lado / 2 + j * t;
      if (Math.hypot(x + t / 2, y + t / 2) <= fora) lista.push([x, y]);
    }
  }
  return lista;
}

/** O ladrilho de uma camada: o close-up do projeto, se houver; senão a própria textura em 2048 px. */
export const ladrilhoDaCamada = (chave: string, c: CamadaDeDetalhe) =>
  c.perto && (SUPERFICIES_DE_PROJETO as readonly string[]).includes(chave)
    ? `/painel/galaxia/perto/superficie-${chave}.webp`
    : `/painel/galaxia/hd/superficie-${texturaDoPlaneta(chave)}.webp`;

/** Os agentes do projeto pousados na superfície (Gabriel: "workers no continente trabalhando, gerentes, naves de cada um"):
 *  aparecem com a superfície inteira. Lugar com porquê, nada de hash (frota/POSICOES.md): a mesma ordem das órbitas
 *  (gerentes, agentes, workers, indústrias, estações; dentro da camada por nome) numa espiral do ângulo áureo que começa no
 *  alto e perto do centro: quem comanda fica no meio, quem executa vai para a borda. Tamanho pela camada. */
export const POUSO_DE = SUPERFICIE_ATE;
const ORDEM_DO_POUSO: Record<string, number> = { cruzador: 0, lua: 1, worker: 2, fabrica: 3, estacao: 4 };
const ANGULO_AUREO = Math.PI * (3 - Math.sqrt(5));
export function pousosNaSuperficie(
  agentes: Array<{ slug: string; nome: string; tipo: string }>,
  raio: number,
): Map<string, { x: number; y: number; tamanho: number }> {
  const ordem = [...agentes].sort(
    (a, b) => (ORDEM_DO_POUSO[a.tipo] ?? 9) - (ORDEM_DO_POUSO[b.tipo] ?? 9) || a.nome.localeCompare(b.nome, 'pt-BR') || a.slug.localeCompare(b.slug),
  );
  const n = Math.max(ordem.length, 1);
  return new Map(
    ordem.map((ag, i) => {
      const ang = -Math.PI / 2 + i * ANGULO_AUREO;
      const dist = raio * (0.12 + 0.66 * Math.sqrt((i + 0.5) / n));
      const fracao = ag.tipo === 'cruzador' || ag.tipo === 'fabrica' ? 0.13 : ag.tipo === 'estacao' ? 0.11 : ag.tipo === 'worker' ? 0.07 : 0.09;
      return [ag.slug, { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, tamanho: raio * fracao }];
    }),
  );
}

/** Nuvens finas sobre a superfície (loop do Wan 2.2, ida e volta, alfa por brilho: perto/nuvens.webm): entram com a
 *  superfície inteira e somem quando o close-up começa, como se a câmera descesse através delas. Só no planeta sob o centro. */
export const NUVENS_VIDEO = { entra: [SUPERFICIE_ATE, 900], sai: [1800, 2600], forca: 0.5 } as const;
export const opacidadeDasNuvensVideo = (diametro: number) => {
  const entra = (diametro - NUVENS_VIDEO.entra[0]) / (NUVENS_VIDEO.entra[1] - NUVENS_VIDEO.entra[0]);
  const sai = 1 - (diametro - NUVENS_VIDEO.sai[0]) / (NUVENS_VIDEO.sai[1] - NUVENS_VIDEO.sai[0]);
  return NUVENS_VIDEO.forca * Math.max(0, Math.min(1, entra, sai));
};

/** Tela de toque: no Android o vídeo em foreignObject não acompanha o transform da câmera (o mesmo bug do sol, visto pelo
 *  chat Galáxia no celular em 31/10), então as nuvens não entram lá. */
function useToque(): boolean {
  const [toque, setToque] = useState(false);
  useEffect(() => {
    const m = window.matchMedia?.('(pointer: coarse)');
    if (!m) return;
    setToque(m.matches);
    const mudou = () => setToque(m.matches);
    m.addEventListener?.('change', mudou);
    return () => m.removeEventListener?.('change', mudou);
  }, []);
  return toque;
}

/** Arquivo da textura para um diâmetro de tela: a de 1536 px ou, de perto, a de 2048 px. */
export const arquivoDaSuperficie = (chave: string, diametro: number) =>
  `/painel/galaxia/${diametro >= SUPERFICIE_HD ? 'hd/' : ''}superficie-${texturaDoPlaneta(chave)}.webp`;

/** Camada de nuvens finas vista de cima (paleta lavanda #c084fc a 20% de opacidade sobre a superfície), com deriva lenta em
 *  paralaxe 0,6 da rotação de 900 s da textura (período de 1500 s). Ao descer para o close-up de baixa altitude (`perto`),
 *  o véu se adelgaça para nunca cobrir nem borrar as cidades. */
export const PARALAXE_DAS_NUVENS = 0.6;
export const OPACIDADE_DAS_NUVENS = 0.2;
export const PERIODO_DA_SUPERFICIE_S = 900;
export const PERIODO_DAS_NUVENS_S = PERIODO_DA_SUPERFICIE_S / PARALAXE_DAS_NUVENS;
export const anguloDasNuvens = (chave: string): number => hash(`nuvens:${chave}`) % 360;
export function opacidadeDasNuvens(diametro: number): number {
  const base = opacidadeDaSuperficie(diametro) * OPACIDADE_DAS_NUVENS;
  if (base <= 0) return 0;
  const [relevo, perto] = CAMADAS_DE_DETALHE;
  const descida = Math.min(1, Math.max(0, (diametro - relevo.ate) / (perto.de - relevo.ate)));
  return base * (1 - 0.7 * descida);
}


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

/** `detalhe`: só o planeta sob o centro da tela (ou focado) ganha as camadas em ladrilho (centenas de imagens cada).
 *  `sol`: onde o sol está no mundo; a luz da superfície vem do lado dele. */
export function SuperficieDoPlaneta({
  p,
  detalhe = true,
  sol,
}: {
  p: Pick<Planeta, 'chave' | 'tamanho' | 'forma' | 'x' | 'y'>;
  detalhe?: boolean;
  sol?: { x: number; y: number };
}) {
  const { pxPorUnidade } = useContext(NivelDeDetalheContexto);
  const id = useId().replace(/:/g, '');
  const raio = (p.tamanho / 2) * 0.97;
  const luz = centroDaLuz(p, sol);
  const reduzido = useMovimentoReduzidoDoNavegador();
  const toque = useToque();
  const diametro = p.tamanho * pxPorUnidade;
  const aparece = opacidadeDaSuperficie(diametro);
  const nuvens = opacidadeDasNuvens(diametro);
  // sem close-up próprio, a camada de perto repete a textura em overlay, mais fraca (relevo, não paisagem nova)
  const temPerto = (SUPERFICIES_DE_PROJETO as readonly string[]).includes(p.chave);
  // com close-up próprio, o relevo repetido (que tem emendas) sai enquanto o close-up entra
  const entradaDoPerto = temPerto ? opacidadeDoDetalhe(diametro, CAMADAS_DE_DETALHE[1]) / CAMADAS_DE_DETALHE[1].forca : 0;
  const camadas = CAMADAS_DE_DETALHE.map((c, i) => {
    const propria = c.perto && temPerto;
    const fator = c.perto ? (propria ? 1 : 0.35) : 1 - entradaDoPerto;
    return { ...c, i, propria, opacidade: opacidadeDoDetalhe(diametro, c) * fator };
  }).filter((c) => detalhe && c.opacidade > 0);
  const lado = raio * 2 * FOLGA_DA_TEXTURA;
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
        {/* base e camadas giram juntas; de perto a rotação pausa (o chão escorregaria e a camada viraria bitmap esticado) */}
        <g className={estilos.superficieImagem} style={diametro >= SUPERFICIE_HD ? { animationPlayState: 'paused' } : undefined}>
          <image href={arquivoDaSuperficie(p.chave, diametro)} x={-lado / 2} y={-lado / 2} width={lado} height={lado} preserveAspectRatio="xMidYMid slice" />
          {camadas.map((c) => {
            const t = lado / c.ladrilhos;
            const href = ladrilhoDaCamada(p.chave, c);
            return (
              <g key={c.i} className={c.propria ? undefined : estilos.superficieDetalhe} style={{ opacity: c.opacidade }}>
                {/* 1% de sobra em cada ladrilho: lado a lado, o anti-aliasing das bordas deixava uma fresta escura */}
                {ladrilhosNoCirculo(lado, c.ladrilhos, raio).map(([x, y]) => (
                  <image key={`${x},${y}`} href={href} x={x - t * 0.005} y={y - t * 0.005} width={t * 1.01} height={t * 1.01} preserveAspectRatio="none" />
                ))}
              </g>
            );
          })}
        </g>
        {nuvens > 0 ? (
          <g
            className={estilos.superficieNuvens}
            style={{
              opacity: nuvens,
              animationDuration: `${PERIODO_DAS_NUVENS_S}s`,
              ...(diametro >= CAMADAS_DE_DETALHE[1].de ? { animationPlayState: 'paused' } : undefined),
            }}
            data-nuvens={p.chave}
            data-paralaxe={PARALAXE_DAS_NUVENS}
          >
            <g transform={`rotate(${anguloDasNuvens(p.chave)})`}>
              <PecaNoSvg
                id="nuvens-superficie"
                x={-lado / 2}
                y={-lado / 2}
                largura={lado}
                className={estilos.nuvensLoop}
                parada={!detalhe || diametro >= CAMADAS_DE_DETALHE[0].ate}
              />
            </g>
          </g>
        ) : null}
        {detalhe && !reduzido && !toque && opacidadeDasNuvensVideo(diametro) > 0 ? (
          <foreignObject x={-raio} y={-raio} width={raio * 2} height={raio * 2} style={{ opacity: opacidadeDasNuvensVideo(diametro) }}>
            <video className={estilos.nuvens} src="/painel/galaxia/perto/nuvens.webm" autoPlay muted loop playsInline aria-hidden="true" />
          </foreignObject>
        ) : null}
        <circle r={raio} fill={`url(#luz-${id})`} />
      </g>
      <circle r={raio} fill={`url(#ar-${id})`} />
    </g>
  );
}

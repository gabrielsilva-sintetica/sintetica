// A viagem entre ambientes: quando um portal "encheu a tela" (zoom para dentro) ou quando o corpo de origem ficou pequeno
// (zoom para fora), e a coreografia da passagem (escala e opacidade de cada ambiente). Conta pura, sem DOM.
// Os números abaixo medem o corpo em fração do menor lado do palco: são o jeito de a viagem nascer do zoom, não regras de uso.
import { portaisDoAmbiente } from './portais';
import type { AmbienteHandle, CorpoNaTela, DirecaoDaViagem, IdDoAmbiente, Portal } from './tipos';

/** o corpo do portal passa disto (raio ÷ menor lado) e a câmera atravessa */
export const RAIO_DE_ENTRADA = 0.36;
/** a aproximação começa a ser sentida (brilho, som, texto de foco) a partir daqui */
export const RAIO_DE_APROXIMACAO = 0.12;
/** o portal tem de estar a menos disto (distância do centro ÷ menor lado) para a câmera atravessar */
export const FOLGA_DO_CENTRO = 0.3;
/** no ambiente de destino, o corpo de origem encolhendo abaixo disto devolve a câmera ao ambiente de onde se veio */
export const RAIO_DE_SAIDA = 0.14;
/** quanto do menor lado o corpo ocupa (diâmetro) ao chegar no destino: raio 0,4, bem acima da saída */
export const OCUPACAO_NA_CHEGADA = 0.8;
/** ao voltar, o corpo reaparece com este diâmetro (raio 0,25, abaixo da entrada, para não atravessar de novo na hora) */
export const OCUPACAO_NA_VOLTA = 0.5;
/** depois de uma viagem, o tempo em que outra não começa sozinha (ms) */
export const PAUSA_APOS_VIAGEM = 900;
export const DURACAO_DA_VIAGEM = 1100;

export interface Medida {
  /** raio do corpo ÷ menor lado do palco */
  raio: number;
  /** distância do corpo ao centro do palco ÷ menor lado */
  centro: number;
}

export function medir(c: CorpoNaTela, w: number, h: number): Medida {
  const lado = Math.max(1, Math.min(w, h));
  return { raio: c.raio / lado, centro: Math.hypot(c.x - w / 2, c.y - h / 2) / lado };
}

/** 0 quando o portal ainda está longe, 1 quando atravessa: serve para o brilho e para o texto de foco. */
export function progressoDaEntrada(m: Medida): number {
  const t = (m.raio - RAIO_DE_APROXIMACAO) / (RAIO_DE_ENTRADA - RAIO_DE_APROXIMACAO);
  const noCentro = 1 - Math.min(1, Math.max(0, (m.centro - FOLGA_DO_CENTRO * 0.5) / (FOLGA_DO_CENTRO * 1.5)));
  return Math.min(1, Math.max(0, t)) * noCentro;
}

export const devePassar = (m: Medida) => m.raio >= RAIO_DE_ENTRADA && m.centro <= FOLGA_DO_CENTRO;
export const deveVoltar = (m: Medida) => m.raio <= RAIO_DE_SAIDA && m.centro <= FOLGA_DO_CENTRO * 1.4;

// ---------------------------------------------------------------- a coreografia

const limitar = (x: number) => Math.min(1, Math.max(0, x));
const suave = (t: number) => t * t * (3 - 2 * t);
/** rampa suave entre `de` e `ate` */
const entre = (t: number, de: number, ate: number) => suave(limitar((t - de) / (ate - de)));

export interface CenaDoAmbiente {
  escala: number;
  opacidade: number;
}

/**
 * Como cada ambiente aparece no instante `t` (0 a 1) da viagem.
 *  - entrar: quem sai cresce em cima do portal e some; o destino nasce pequeno do centro e cresce até o tamanho normal;
 *  - sair: quem sai encolhe para dentro do portal; o ambiente de origem vem grande e assenta;
 *  - saltar (menu, ?foco=): fusão suave com um pequeno avanço.
 */
export function cenaDaViagem(t: number, direcao: DirecaoDaViagem): { saindo: CenaDoAmbiente; chegando: CenaDoAmbiente } {
  const e = suave(limitar(t));
  if (direcao === 'entrar') {
    return {
      saindo: { escala: 1 + 2.4 * e * e, opacidade: 1 - entre(t, 0.3, 0.8) },
      chegando: { escala: 0.34 + 0.66 * e, opacidade: entre(t, 0.2, 0.7) },
    };
  }
  if (direcao === 'sair') {
    return {
      saindo: { escala: 1 - 0.68 * e, opacidade: 1 - entre(t, 0.3, 0.8) },
      chegando: { escala: 2.6 - 1.6 * e, opacidade: entre(t, 0.2, 0.7) },
    };
  }
  return {
    saindo: { escala: 1 + 0.08 * e, opacidade: 1 - entre(t, 0.25, 0.85) },
    chegando: { escala: 0.94 + 0.06 * e, opacidade: entre(t, 0.15, 0.75) },
  };
}

// ---------------------------------------------------------------- o que o zoom está pedindo agora

export interface Aproximacao {
  portal: Portal;
  /** 0 a 1: o quanto o portal já encheu a tela */
  progresso: number;
  /** o corpo já ocupa o suficiente e está no centro: a câmera atravessa */
  passa: boolean;
  /** onde o corpo está agora, em px de tela (o anel do portal desenha em volta dele) */
  corpo: CorpoNaTela;
}

/**
 * Dos portais que SAEM do ambiente (o ambiente é o lado de fora, `a`), qual está mais perto de ser atravessado.
 * Lê só `corpo()` do ambiente, a cada quadro. Devolve null quando nenhum portal está perto.
 */
export function aproximacaoDoAmbiente(portais: Portal[], ambiente: IdDoAmbiente, h: AmbienteHandle): Aproximacao | null {
  const { w, h: alto } = h.tamanho();
  if (w < 50 || alto < 50) return null;
  let melhor: Aproximacao | null = null;
  for (const e of portaisDoAmbiente(portais, ambiente)) {
    if (e.portal.a.ambiente !== ambiente) continue;
    const c = h.corpo(e.de.chave);
    if (!c) continue;
    const m = medir(c, w, alto);
    const progresso = progressoDaEntrada(m);
    if (progresso <= 0 && !devePassar(m)) continue;
    const passa = devePassar(m);
    if (!melhor || (passa && !melhor.passa) || (passa === melhor.passa && progresso > melhor.progresso)) melhor = { portal: e.portal, progresso: passa ? 1 : progresso, passa, corpo: c };
  }
  return melhor;
}

/** Num ambiente de dentro, afastar além do quadro que mostra tudo devolve a câmera a quem se veio. */
export function deveSair(h: AmbienteHandle): boolean {
  const tudo = h.cameraDeTudo();
  if (!tudo) return false;
  const { min } = h.limites();
  return h.camera().zoom <= Math.max(tudo.zoom * 0.8, min * 1.15);
}

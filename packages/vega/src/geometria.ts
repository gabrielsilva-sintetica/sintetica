// Geometria e cores do Vega num lugar só (contrato 10, seção 4). Unidades do viewBox 120 × 120.

export const CAIXA = 120;
export const CENTRO = CAIXA / 2;
export const COMPRIMENTO = 84;
export const AFASTAMENTO_EMPILHADO = 24; // as três barras da marca, uma sobre a outra
export const ANGULOS_DA_ESTRELA = [0, 60, 120] as const;
export const INCLINACAO_DA_GARRA = -62;
export const AFASTAMENTO_DA_GARRA = 23; // pouco mais de um quarto do comprimento
export const RAIO_DA_ORBITA = 54;

// Espessura óptica: quanto menor o símbolo, mais grossa a barra (no 16 px ele ainda lê como estrela).
export function espessuraPara(tamanhoPx: number): number {
  if (tamanhoPx <= 16) return 16;
  if (tamanhoPx <= 24) return 13;
  if (tamanhoPx <= 32) return 11;
  if (tamanhoPx <= 48) return 9;
  if (tamanhoPx <= 96) return 7;
  return 6;
}

export const CORES = {
  vega: '#B1AAE4', // lilás SINTETICA: a máquina
  humano: '#F4F3F0', // branco: a pessoa
  decisao: '#c9a38a', // bronze (--warm): precisa de decisão humana
  erro: '#f87171', // --danger
} as const;

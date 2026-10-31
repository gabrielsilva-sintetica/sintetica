// Geometria oficial do Monograma Sintetica (A+T+i) e poses do Vega.
// Fonte oficial: packages/ui/src/components/canvas/Emblem.tsx e Contrato 10.
// Caixa base: 1254 × 1254.

export { CORES } from './geometria';

export interface Pose {
  readonly cx: number;
  readonly cy: number;
  readonly angle: number;
  readonly len: number;
}

export type SegmentId = 'top' | 'mid-left' | 'mid-right' | 'low-left' | 'low-right';
export type CamadaPapel = 'manager' | 'worker' | 'scout';

export interface Segment {
  readonly id: SegmentId;
  readonly papel: CamadaPapel;
  readonly k0: Pose;
  readonly k1: Pose;
  readonly k2: Pose;
  readonly window: readonly [number, number];
}

// Geometria EXATA do Emblem oficial (1254 × 1254)
export const SEGMENTS: readonly Segment[] = [
  {
    id: 'top',
    papel: 'manager',
    k0: { cx: 630, cy: 493, angle: 0, len: 500 },
    k1: { cx: 630, cy: 493, angle: 0, len: 500 },
    k2: { cx: 626.5, cy: 394, angle: 0, len: 447 },
    window: [0.3, 0.92],
  },
  {
    id: 'mid-left',
    papel: 'worker',
    k0: { cx: 505, cy: 626, angle: 180, len: 250 },
    k1: { cx: 499.5, cy: 626, angle: 180, len: 239 },
    k2: { cx: 474, cy: 653.5, angle: 117.96, len: 423 },
    window: [0.16, 0.82],
  },
  {
    id: 'mid-right',
    papel: 'worker',
    k0: { cx: 755, cy: 626, angle: 0, len: 250 },
    k1: { cx: 760.5, cy: 626, angle: 0, len: 239 },
    k2: { cx: 780, cy: 653.5, angle: 61.8, len: 423 },
    window: [0.16, 0.82],
  },
  {
    id: 'low-left',
    papel: 'scout',
    k0: { cx: 505, cy: 759, angle: 180, len: 250 },
    k1: { cx: 499.5, cy: 759, angle: 180, len: 239 },
    k2: { cx: 627, cy: 707, angle: 90, len: 278 },
    window: [0.26, 1],
  },
  {
    id: 'low-right',
    papel: 'scout',
    k0: { cx: 755, cy: 759, angle: 0, len: 250 },
    k1: { cx: 760.5, cy: 759, angle: 0, len: 239 },
    k2: { cx: 627, cy: 707, angle: 90, len: 278 },
    window: [0.26, 1],
  },
];

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Calcula a pose de um segmento durante o nascimento (0: 3 barras -> 0.2: partidas -> 1.0: monograma)
 */
export function poseNascimento(seg: Segment, p: number): Pose {
  const clampP = Math.max(0, Math.min(1, p));
  if (clampP < 0.2) {
    const t = clampP / 0.2;
    return {
      cx: lerp(seg.k0.cx, seg.k1.cx, t),
      cy: lerp(seg.k0.cy, seg.k1.cy, t),
      angle: lerp(seg.k0.angle, seg.k1.angle, t),
      len: lerp(seg.k0.len, seg.k1.len, t),
    };
  }
  const t = (clampP - 0.2) / 0.8;
  return {
    cx: lerp(seg.k1.cx, seg.k2.cx, t),
    cy: lerp(seg.k1.cy, seg.k2.cy, t),
    angle: lerp(seg.k1.angle, seg.k2.angle, t),
    len: lerp(seg.k1.len, seg.k2.len, t),
  };
}

/**
 * Pose da Garra derivada do monograma:
 * A barra de cima recolhe (len = 0),
 * e as duas pernas do Λ e a haste giram até ficarem paralelas a -62°,
 * formando três lâminas estilizadas.
 */
export const POSES_GARRA: Record<SegmentId, Pose> = {
  top: { cx: 626.5, cy: 394, angle: 0, len: 0 },
  'mid-left': { cx: 480, cy: 627, angle: 118, len: 440 }, // lâmina esquerda (-62° ou 118°)
  'mid-right': { cx: 774, cy: 627, angle: 118, len: 440 }, // lâmina direita
  'low-left': { cx: 627, cy: 627, angle: 118, len: 440 }, // lâmina central (haste)
  'low-right': { cx: 627, cy: 627, angle: 118, len: 440 },
};

export interface Extremidades {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

/**
 * Calcula extremidades de um segmento no plano cartesiano.
 */
export function extremidadesPose(pose: Pose): Extremidades {
  const rad = (pose.angle * Math.PI) / 180;
  const half = pose.len / 2;
  return {
    x1: pose.cx - Math.cos(rad) * half,
    y1: pose.cy - Math.sin(rad) * half,
    x2: pose.cx + Math.cos(rad) * half,
    y2: pose.cy + Math.sin(rad) * half,
  };
}

/**
 * Portas de saída do monograma para o Mapa A2A (coordenadas 1254 × 1254):
 * - Top Left: Infraestrutura (API do painel, Supabase)
 * - Top Right: Gabriel & Bruno
 * - Leg Left (pé da perna esquerda do Λ): Claude Code, Antigravity
 * - Leg Right (pé da perna direita do Λ): Cursor Cloud, Colab
 * - Stem (pé da haste central): Grok Bot (o computador compartilhado / chão)
 */
export const PORTAS_MONOGRAMA = {
  infra: { id: 'infra', x: 403, y: 394, label: 'Infraestrutura' },
  humano: { id: 'humano', x: 850, y: 394, label: 'Gabriel / Direção' },
  executorA: { id: 'executor_a', x: 374.8, y: 840.3, label: 'Claude Code / Antigravity' },
  executorB: { id: 'executor_b', x: 880, y: 840, label: 'Cursor / Colab' },
  grok: { id: 'grok', x: 627, y: 846, label: 'Grok Bot' },
} as const;

/**
 * Espessura de traço por tamanho óptico.
 * Na base 1254, a espessura oficial é 42px.
 * Em tamanhos pequenos de tela (16, 24, 32px), compensa para manter legibilidade estrita.
 */
export function espessuraOptica(tamanhoPx: number): number {
  if (tamanhoPx <= 16) return 96; // mais encorpado para 16px
  if (tamanhoPx <= 24) return 72;
  if (tamanhoPx <= 32) return 56;
  if (tamanhoPx <= 48) return 46;
  if (tamanhoPx <= 96) return 42;
  return 42;
}

/**
 * O rosto do Vega (máscara: contorno, fendas dos olhos e o corte lilás) no mesmo quadro do monograma, para a marca se
 * transformar de Sintetica em Vega sem trocar de desenho: a máscara de 120 × 120 (docs/marca/vega-mascara.svg) entra
 * em escala 7,5 a partir de (177, 170). A barra de cima vira o olho esquerdo, a perna esquerda o direito, a perna
 * direita o corte (já quase no ângulo dele) e a haste desce ao queixo e some enquanto o contorno se desenha.
 */
export const POSES_ROSTO: Record<SegmentId, Pose> = {
  top: { cx: 529.5, cy: 563.75, angle: 5.71, len: 75.4 },
  'mid-left': { cx: 724.5, cy: 563.75, angle: 174.29, len: 75.4 },
  'mid-right': { cx: 702, cy: 560, angle: 63.43, len: 268.3 },
  'low-left': { cx: 627, cy: 935, angle: 90, len: 0 },
  'low-right': { cx: 627, cy: 935, angle: 90, len: 0 },
};

/** O rosto no erro: os olhos caem e o corte escorrega. */
export const POSES_ROSTO_ERRO: Record<SegmentId, Pose> = {
  ...POSES_ROSTO,
  top: { cx: 529.5, cy: 575, angle: 22, len: 75.4 },
  'mid-left': { cx: 724.5, cy: 575, angle: 158, len: 75.4 },
  'mid-right': { cx: 690, cy: 610, angle: 78, len: 250 },
};

/** O contorno da máscara no quadro do monograma (começa no alto, para se desenhar de cima). */
export const CONTORNO_DO_ROSTO = 'M 627 305 C 807 305 867 485 867 620 C 867 785 747 905 627 935 C 507 905 387 785 387 620 C 387 485 447 305 627 305 Z';

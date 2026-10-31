// A pirâmide de ladrilhos de um corpo da galáxia (contrato: docs/integracoes/niveis-de-detalhe.md). Só funções puras: qual
// nível a tela pede, quais ladrilhos cruzam a vista, qual ancestral cobre o que falta e até onde o corpo aguenta o zoom.

export const LADRILHO = 512;
/** Abaixo disso (px do aparelho) a mini de 256 px do catálogo basta. */
export const MINI_ATE = 218;
/** O nível de cima é usado enquanto estica até 15%; passou, desce um nível (log2(1,15) ≈ 0,2). */
export const FOLGA_DO_NIVEL = 0.2;
/** Quanto um corpo pode esticar o nível mais fundo antes de a câmera parar nele. */
export const TOLERANCIA_DO_FIM = 1.5;

export const BASE_DO_LOD = (
  process.env.NEXT_PUBLIC_GALAXIA_LOD_URL ?? 'https://kjybgnhplzzqtutsbcdw.supabase.co/storage/v1/object/public/galaxia-lod'
).replace(/\/$/, '');

export interface Manifesto {
  corpo: string;
  versao: string;
  ladrilho: number;
  zMax: number;
  /** por nível: "inteiro" ou a lista "x-y" dos ladrilhos que existem */
  niveis: Record<string, 'inteiro' | string[]>;
  alfa: boolean;
  conteudo?: [number, number, number, number];
  porque?: string;
}

export interface Indice {
  contrato: number;
  corpos: Record<string, string>;
}

export interface Ladrilho {
  z: number;
  x: number;
  y: number;
}

/**
 * Roda `f` uma vez no próximo quadro; se o quadro não vier (aba ou painel escondido, onde o navegador para o
 * requestAnimationFrame), roda pelo relógio em até 100 ms. Devolve quem cancela. Sem isso, um aviso agendado num quadro
 * que nunca chega fica preso e o corpo não redesenha mais (visto em 31/10: ladrilhos no disco e nenhum na tela).
 */
export function noProximoQuadro(f: () => void): () => void {
  let feito = false;
  const rodar = () => {
    if (feito) return;
    feito = true;
    if (typeof cancelAnimationFrame === 'function' && q) cancelAnimationFrame(q);
    clearTimeout(t);
    f();
  };
  const q = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(rodar) : 0;
  const t = setTimeout(rodar, 100);
  return () => {
    feito = true;
    if (typeof cancelAnimationFrame === 'function' && q) cancelAnimationFrame(q);
    clearTimeout(t);
  };
}

export const chaveDoLadrilho = (l: Ladrilho) => `${l.z}/${l.x}-${l.y}`;
export const urlDoLadrilho = (m: Pick<Manifesto, 'corpo' | 'versao'>, l: Ladrilho, base = BASE_DO_LOD) =>
  `${base}/${m.corpo}/${m.versao}/${l.z}/${l.x}-${l.y}.webp`;
export const urlDoManifesto = (corpo: string, base = BASE_DO_LOD) => `${base}/${corpo}/manifesto.json`;

/** O nível que um lado de `ladoPx` (px do aparelho) pede, entre 0 e zMax. */
export function nivelParaTela(ladoPx: number, zMax: number): number {
  if (!(ladoPx > LADRILHO)) return 0;
  return Math.max(0, Math.min(zMax, Math.ceil(Math.log2(ladoPx / LADRILHO) - FOLGA_DO_NIVEL)));
}

/** Os ladrilhos por nível já prontos para consulta (Set por nível; null = inteiro). */
export type MapaDeNiveis = Map<number, Set<string> | null>;
export function mapaDeNiveis(m: Manifesto): MapaDeNiveis {
  const mapa: MapaDeNiveis = new Map();
  for (const [z, v] of Object.entries(m.niveis)) mapa.set(Number(z), v === 'inteiro' ? null : new Set(v));
  return mapa;
}

export function existe(mapa: MapaDeNiveis, l: Ladrilho): boolean {
  const n = 2 ** l.z;
  if (l.x < 0 || l.y < 0 || l.x >= n || l.y >= n || !mapa.has(l.z)) return false;
  const v = mapa.get(l.z);
  return v === null || (v as Set<string>).has(`${l.x}-${l.y}`);
}

export const pai = (l: Ladrilho): Ladrilho | null => (l.z === 0 ? null : { z: l.z - 1, x: l.x >> 1, y: l.y >> 1 });

/** O primeiro ancestral (ou o próprio) que passa no teste: é ele que a tela estica no lugar do ladrilho que falta. */
export function ancestral(l: Ladrilho, ok: (a: Ladrilho) => boolean): Ladrilho | null {
  for (let a: Ladrilho | null = l; a; a = pai(a)) if (ok(a)) return a;
  return null;
}

/** Caixa em unidades locais do corpo (o corpo ocupa 0..largura × 0..altura). */
export interface CaixaLocal {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Os ladrilhos do nível `z` que cruzam a caixa visível (o corpo vai de 0 a `lado` nos dois eixos). */
export function ladrilhosNaCaixa(caixa: CaixaLocal, lado: number, z: number): Ladrilho[] {
  const n = 2 ** z;
  const t = lado / n;
  const i0 = Math.max(0, Math.floor(caixa.x0 / t));
  const i1 = Math.min(n - 1, Math.floor(caixa.x1 / t));
  const j0 = Math.max(0, Math.floor(caixa.y0 / t));
  const j1 = Math.min(n - 1, Math.floor(caixa.y1 / t));
  const lista: Ladrilho[] = [];
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) lista.push({ z, x: i, y: j });
  return lista;
}

/** Ordem de pedido: o centro da vista primeiro, o raso antes do fundo no empate. */
export function porPrioridade(lista: Ladrilho[], lado: number, centro: { x: number; y: number }): Ladrilho[] {
  const d = (l: Ladrilho) => {
    const t = lado / 2 ** l.z;
    return Math.hypot((l.x + 0.5) * t - centro.x, (l.y + 0.5) * t - centro.y);
  };
  return [...lista].sort((a, b) => d(a) - d(b) || a.z - b.z);
}

/** O maior lado (px do aparelho) que o corpo aguenta sem borrar. */
export const ladoMaximo = (zMax: number) => LADRILHO * 2 ** zMax * TOLERANCIA_DO_FIM;

/**
 * O que desenhar: para cada ladrilho visível do nível pedido, ele mesmo se está pronto; senão o ancestral pronto mais
 * próximo. Volta a lista sem repetição, do raso ao fundo (o fundo por cima).
 */
export function oQueDesenhar(visiveis: Ladrilho[], pronto: (l: Ladrilho) => boolean): Ladrilho[] {
  const vistos = new Map<string, Ladrilho>();
  for (const l of visiveis) {
    const a = ancestral(l, pronto);
    if (a) vistos.set(chaveDoLadrilho(a), a);
  }
  return [...vistos.values()].sort((a, b) => a.z - b.z || a.x - b.x || a.y - b.y);
}

// Geometria da teia ao vivo (pura, testada): onde cada agente fica, como cada fio se curva e por onde a aranha anda.
import { COR_DA_CAMADA, type Camada } from '../../lib/camadas';
import type { FioDaTeia, NoDaTeia } from '../../components/spider/spider-api';

export interface Ponto {
  x: number;
  y: number;
}

export interface NoPosicionado extends NoDaTeia, Ponto {
  /** raio da joia em px (a 1000 px de largura; a tela escala) */
  r: number;
  cor: string;
  /** profundidade 0 (longe) a 1 (perto): brilho e tamanho */
  prof: number;
  grau: number;
  semente: number;
}

/** Fração do raio da elipse em que cada camada orbita (o Sol no centro). */
export const ANEL: Record<Camada, number> = { sol: 0, diretor: 0.22, gerente: 0.4, fabrica: 0.55, worker: 0.71, agente: 0.86 };
export const RAIO_DO_NO: Record<Camada, number> = { sol: 30, diretor: 15, gerente: 12, fabrica: 12, worker: 8.5, agente: 12 };

export function hashNum(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Posiciona os nós em anéis elípticos, com ângulos estáveis (mesma frota, mesmo desenho) e um leve desvio para não parecer régua. */
export function posicionar(nos: NoDaTeia[], sol: string | null, w: number, h: number): Map<string, NoPosicionado> {
  const cx = w / 2;
  const cy = h / 2;
  const rx = w * 0.46;
  const ry = h * 0.43;
  const escala = Math.max(0.55, Math.min(1.25, w / 1000));
  const porCamada = new Map<Camada, NoDaTeia[]>();
  for (const n of nos) {
    const camada: Camada = n.id === sol ? 'sol' : n.camada;
    porCamada.set(camada, [...(porCamada.get(camada) ?? []), { ...n, camada }]);
  }
  const mapa = new Map<string, NoPosicionado>();
  porCamada.forEach((lista, camada) => {
    const ordenada = [...lista].sort((a, b) => hashNum(a.slug) - hashNum(b.slug));
    const base = (hashNum(camada) % 628) / 100;
    ordenada.forEach((n, i) => {
      const semente = hashNum(n.id || n.slug);
      const k = ANEL[camada];
      const desvio = ((semente % 100) / 100 - 0.5) * 0.28;
      const a = base + (i / ordenada.length) * Math.PI * 2 + desvio;
      const fator = camada === 'sol' ? 0 : k + (((semente >> 7) % 100) / 100 - 0.5) * 0.05;
      mapa.set(n.id, {
        ...n,
        camada,
        x: cx + rx * fator * Math.cos(a),
        y: cy + ry * fator * Math.sin(a),
        r: RAIO_DO_NO[camada] * escala,
        cor: COR_DA_CAMADA[camada] ?? '#ffffff',
        prof: 1 - k * 0.55,
        grau: 0,
        semente,
      });
    });
  });
  return mapa;
}

/** Quantos fios tocam cada nó. */
export function graus(fios: FioDaTeia[]): Map<string, number> {
  const g = new Map<string, number>();
  for (const f of fios) {
    g.set(f.de, (g.get(f.de) ?? 0) + 1);
    g.set(f.para, (g.get(f.para) ?? 0) + 1);
  }
  return g;
}

/** Vizinhos de cada nó pelos fios (a aranha anda por eles). */
export function vizinhos(fios: FioDaTeia[]): Map<string, string[]> {
  const v = new Map<string, string[]>();
  const liga = (a: string, b: string) => v.set(a, [...new Set([...(v.get(a) ?? []), b])]);
  for (const f of fios) {
    liga(f.de, f.para);
    liga(f.para, f.de);
  }
  return v;
}

export interface Curva {
  a: Ponto;
  c: Ponto;
  b: Ponto;
}

/** O fio sai curvado como seda puxada, não como régua: o controle vai para o lado, um pouco, sempre do mesmo lado para o mesmo par. */
export function curvaDoFio(a: Ponto, b: Ponto, chave: string): Curva {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lado = hashNum(chave) % 2 ? 1 : -1;
  const folga = 0.09 * lado;
  return { a, b, c: { x: (a.x + b.x) / 2 - dy * folga, y: (a.y + b.y) / 2 + dx * folga } };
}

/** Ponto da curva quadrática em t (0 a 1). */
export function pontoNaCurva(k: Curva, t: number): Ponto {
  const u = 1 - t;
  return { x: u * u * k.a.x + 2 * u * t * k.c.x + t * t * k.b.x, y: u * u * k.a.y + 2 * u * t * k.c.y + t * t * k.b.y };
}

/** Espessura do fio pela contagem (1 a 3,6 px). */
export function larguraDoFio(n: number): number {
  return 0.9 + Math.min(2.7, Math.log2(1 + Math.max(1, n)) * 0.55);
}

/** O nó sob o ponteiro (o mais próximo dentro do raio de toque), ou null. */
export function noSobOPonteiro(nos: Iterable<NoPosicionado>, p: Ponto, toque = 8): NoPosicionado | null {
  let melhor: NoPosicionado | null = null;
  let dist = Infinity;
  for (const n of nos) {
    const d = Math.hypot(n.x - p.x, n.y - p.y);
    if (d <= n.r * 1.7 + toque && d < dist) {
      melhor = n;
      dist = d;
    }
  }
  return melhor;
}

/** Os vértices da seda decorativa: `lados` pontos numa elipse de fração `k`. */
export function aneisDaSeda(w: number, h: number, ks: number[], lados = 14): Ponto[][] {
  const cx = w / 2;
  const cy = h / 2;
  return ks.map((k) =>
    Array.from({ length: lados }, (_, i) => {
      const a = (i / lados) * Math.PI * 2 + 0.2;
      return { x: cx + w * 0.5 * k * Math.cos(a), y: cy + h * 0.47 * k * Math.sin(a) };
    }),
  );
}

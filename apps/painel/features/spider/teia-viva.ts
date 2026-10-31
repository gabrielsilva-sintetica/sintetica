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

/** Ordem das camadas de dentro para fora (o Sol fica no centro). */
const ORDEM: Camada[] = ['diretor', 'gerente', 'fabrica', 'agente', 'worker'];

/**
 * Posiciona os nós em anéis elípticos, de dentro para fora por camada. Cada camada ocupa quantos anéis forem precisos para
 * as joias respirarem (a capacidade de um anel vem do seu comprimento), os ângulos são estáveis (mesma frota, mesmo
 * desenho) com um leve desvio para não parecer régua, e, se tudo passar da borda, os anéis encolhem juntos.
 */
export function posicionar(nos: NoDaTeia[], sol: string | null, w: number, h: number): Map<string, NoPosicionado> {
  const total = nos.length;
  let escala = Math.max(0.5, Math.min(1.25, w / 1000)) * (total > 60 ? 0.85 : 1);
  let resultado = montar(nos, sol, w, h, escala);
  // passou da borda: as joias encolhem (e os anéis se refazem com o espaço certo) até caber
  for (let i = 0; i < 6 && resultado.fim > 0.95; i++) {
    escala *= (0.95 / resultado.fim) * 0.96;
    resultado = montar(nos, sol, w, h, escala);
  }
  return resultado.mapa;
}

function montar(nos: NoDaTeia[], sol: string | null, w: number, h: number, escala: number): { mapa: Map<string, NoPosicionado>; fim: number } {
  const cx = w / 2;
  const cy = h / 2;
  const rx = w * 0.46;
  const ry = h * 0.44;
  const rRadial = Math.min(rx, ry);
  const porCamada = new Map<Camada, NoDaTeia[]>();
  for (const n of nos) {
    const camada: Camada = n.id === sol ? 'sol' : n.camada;
    porCamada.set(camada, [...(porCamada.get(camada) ?? []), { ...n, camada }]);
  }

  const colocar: { n: NoDaTeia; camada: Camada; t: number; ang: number }[] = [];
  const raioDoSol = RAIO_DO_NO.sol * escala;
  let cursor = (raioDoSol * 2.6) / rRadial;
  for (const camada of ORDEM) {
    const lista = [...(porCamada.get(camada) ?? [])].sort((a, b) => hashNum(a.slug) - hashNum(b.slug));
    if (!lista.length) continue;
    const r = RAIO_DO_NO[camada] * escala;
    const passo = (r * 3.5) / rRadial; // distância radial entre um anel e o seguinte
    let restantes = lista.length;
    let indice = 0;
    let volta = 0;
    cursor += passo * 0.55;
    while (restantes > 0) {
      const t = cursor + passo * 0.5;
      const capacidade = Math.max(3, Math.floor((2 * Math.PI * rRadial * t) / (r * 3.6)));
      const neste = Math.min(restantes, capacidade);
      const giro = (hashNum(camada) % 628) / 100 + volta * 0.55;
      for (let i = 0; i < neste; i++) {
        const n = lista[indice + i]!;
        const desvio = ((hashNum(n.id || n.slug) % 100) / 100 - 0.5) * 0.1;
        colocar.push({ n, camada, t, ang: giro + (i / neste) * Math.PI * 2 + desvio });
      }
      indice += neste;
      restantes -= neste;
      volta += 1;
      cursor = t + passo * 0.5;
    }
  }
  const fim = colocar.reduce((m, c) => Math.max(m, c.t), 0.1);

  const mapa = new Map<string, NoPosicionado>();
  for (const n of porCamada.get('sol') ?? []) {
    mapa.set(n.id, { ...n, camada: 'sol', x: cx, y: cy, r: raioDoSol, cor: COR_DA_CAMADA.sol, prof: 1, grau: 0, semente: hashNum(n.id || n.slug) });
  }
  for (const { n, camada, t, ang } of colocar) {
    mapa.set(n.id, {
      ...n,
      camada,
      x: cx + (rx / rRadial) * rRadial * t * Math.cos(ang),
      y: cy + (ry / rRadial) * rRadial * t * Math.sin(ang),
      r: RAIO_DO_NO[camada] * escala,
      cor: COR_DA_CAMADA[camada] ?? '#ffffff',
      prof: 1 - t * 0.5,
      grau: 0,
      semente: hashNum(n.id || n.slug),
    });
  }
  return { mapa, fim };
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

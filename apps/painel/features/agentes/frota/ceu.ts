// O céu da galáxia em vetor (Gabriel, 2026-10-30: "plano de fundo com upscaling e, se possível, em vetor para não embaçar"):
// estrelas, nebulosas e filamentos são números, não imagem; o canvas desenha tudo nítido em qualquer zoom e a mesma lista
// vira um SVG (`ceuEmSvg`, o botão "Céu em SVG" da galáxia). Determinístico (mesma semente, mesmo céu) e sem Math.random.
// Quatro camadas de profundidade, cada uma num mosaico que se repete: quanto mais longe, menos acompanha a câmera.

export type Rgb = readonly [number, number, number];

export interface Estrela {
  x: number;
  y: number;
  /** raio em pixels da tela (nunca cresce com o zoom: ponto de luz nítido) */
  r: number;
  cor: Rgb;
  brilho: number;
  /** estrela grande, com os raios de luz em cruz */
  raios: boolean;
}
export interface Nebulosa {
  x: number;
  y: number;
  raio: number;
  cor: Rgb;
  alfa: number;
}
export interface Filamento {
  /** curva de Bézier cúbica: p0, c1, c2, p1 */
  pts: readonly [number, number][];
  cor: Rgb;
  alfa: number;
  largura: number;
}
export interface CamadaDoCeu {
  nome: 'fundo' | 'nebulosa' | 'meio' | 'perto';
  /** quanto da câmera esta camada acompanha (0 = parada no fundo, 1 = junto dos corpos) */
  fator: number;
  /** o quanto ela cresce com o zoom (0 = nada, 1 = igual aos corpos) */
  crescimento: number;
  /** lado do mosaico, em pixels (a camada se repete a cada `lado`) */
  lado: number;
  estrelas: Estrela[];
  nebulosas: Nebulosa[];
  filamentos: Filamento[];
}

/** Gerador de números repetível (mulberry32): a mesma semente dá sempre o mesmo céu. */
export function gerador(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BRANCA: Rgb = [235, 240, 255];
const LAVANDA: Rgb = [216, 180, 254];
const VIOLETA: Rgb = [139, 92, 246];
const AZUL: Rgb = [96, 165, 250];
const TURQUESA: Rgb = [94, 234, 212];
const AMBAR: Rgb = [253, 224, 160];
const ROSA: Rgb = [244, 170, 220];

const escolher = <T,>(r: () => number, lista: readonly T[]): T => lista[Math.floor(r() * lista.length)]!;

function estrelas(r: () => number, n: number, lado: number, raioMin: number, raioMax: number, cores: readonly Rgb[], raios = 0): Estrela[] {
  return Array.from({ length: n }, (_, i) => ({
    x: r() * lado,
    y: r() * lado,
    r: raioMin + r() * r() * (raioMax - raioMin),
    cor: escolher(r, cores),
    brilho: 0.35 + r() * 0.65,
    raios: i < raios,
  }));
}

function nebulosas(r: () => number, n: number, lado: number, raioMin: number, raioMax: number, cores: readonly Rgb[], alfaMax: number): Nebulosa[] {
  return Array.from({ length: n }, () => ({ x: r() * lado, y: r() * lado, raio: raioMin + r() * (raioMax - raioMin), cor: escolher(r, cores), alfa: alfaMax * (0.45 + r() * 0.55) }));
}

/** Filamentos: fios de gás que ligam duas regiões do mosaico, curvos e finos (a "constelação" do céu). */
function filamentos(r: () => number, n: number, lado: number, cores: readonly Rgb[], alfaMax: number, largura: number): Filamento[] {
  return Array.from({ length: n }, () => {
    const x0 = r() * lado;
    const y0 = r() * lado;
    const ang = r() * Math.PI * 2;
    const comp = lado * (0.18 + r() * 0.28);
    const x1 = x0 + Math.cos(ang) * comp;
    const y1 = y0 + Math.sin(ang) * comp;
    const dobra = (r() - 0.5) * comp * 0.9;
    const nx = -Math.sin(ang) * dobra;
    const ny = Math.cos(ang) * dobra;
    return {
      pts: [
        [x0, y0],
        [x0 + (x1 - x0) * 0.33 + nx, y0 + (y1 - y0) * 0.33 + ny],
        [x0 + (x1 - x0) * 0.66 - nx * 0.7, y0 + (y1 - y0) * 0.66 - ny * 0.7],
        [x1, y1],
      ],
      cor: escolher(r, cores),
      alfa: alfaMax * (0.5 + r() * 0.5),
      largura,
    };
  });
}

/** O céu inteiro: quatro camadas, da mais longe (poeira de estrelas) à mais perto (estrelas grandes com raios de luz). */
export function gerarCeu(semente = 3010): CamadaDoCeu[] {
  const r = gerador(semente);
  return [
    {
      nome: 'fundo',
      fator: 0.08,
      crescimento: 0.04,
      lado: 1500,
      estrelas: estrelas(r, 420, 1500, 0.45, 1.05, [BRANCA, LAVANDA, AZUL, BRANCA]),
      nebulosas: nebulosas(r, 3, 1500, 420, 760, [VIOLETA, AZUL], 0.1),
      filamentos: [],
    },
    {
      nome: 'nebulosa',
      fator: 0.2,
      crescimento: 0.1,
      lado: 2000,
      estrelas: [],
      nebulosas: nebulosas(r, 7, 2000, 340, 720, [VIOLETA, LAVANDA, TURQUESA, ROSA, AZUL], 0.17),
      filamentos: filamentos(r, 8, 2000, [LAVANDA, TURQUESA, AZUL, ROSA], 0.2, 1.1),
    },
    {
      nome: 'meio',
      fator: 0.4,
      crescimento: 0.2,
      lado: 1400,
      estrelas: estrelas(r, 150, 1400, 0.8, 1.9, [BRANCA, LAVANDA, AMBAR, TURQUESA, AZUL], 0),
      nebulosas: [],
      filamentos: filamentos(r, 5, 1400, [LAVANDA, BRANCA], 0.22, 0.8),
    },
    {
      nome: 'perto',
      fator: 0.68,
      crescimento: 0.42,
      lado: 1700,
      estrelas: estrelas(r, 46, 1700, 1.5, 3.2, [BRANCA, LAVANDA, AMBAR, ROSA, TURQUESA], 18),
      nebulosas: [],
      filamentos: [],
    },
  ];
}

const rgba = (c: Rgb, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
export { rgba as corComAlfa };

/** O céu como SVG (uma tela de `largura` × `altura`, com cada camada espalhada no mosaico): o mesmo desenho do canvas, em vetor. */
export function ceuEmSvg(camadas: CamadaDoCeu[], largura = 1920, altura = 1080): string {
  const defs: string[] = [];
  const corpo: string[] = [];
  let n = 0;
  for (const c of camadas) {
    const cols = Math.ceil(largura / c.lado) + 1;
    const lins = Math.ceil(altura / c.lado) + 1;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < lins; j++) {
        const ox = i * c.lado;
        const oy = j * c.lado;
        for (const b of c.nebulosas) {
          const id = `n${n++}`;
          defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${rgba(b.cor, b.alfa)}"/><stop offset="1" stop-color="${rgba(b.cor, 0)}"/></radialGradient>`);
          corpo.push(`<circle cx="${(b.x + ox).toFixed(1)}" cy="${(b.y + oy).toFixed(1)}" r="${b.raio.toFixed(0)}" fill="url(#${id})"/>`);
        }
        for (const f of c.filamentos) {
          const [p0, c1, c2, p1] = f.pts.map(([x, y]) => `${(x + ox).toFixed(1)} ${(y + oy).toFixed(1)}`) as [string, string, string, string];
          corpo.push(`<path d="M${p0} C${c1} ${c2} ${p1}" fill="none" stroke="${rgba(f.cor, f.alfa)}" stroke-width="${f.largura}" stroke-linecap="round"/>`);
        }
        for (const e of c.estrelas) {
          const x = (e.x + ox).toFixed(1);
          const y = (e.y + oy).toFixed(1);
          corpo.push(`<circle cx="${x}" cy="${y}" r="${e.r.toFixed(2)}" fill="${rgba(e.cor, e.brilho)}"/>`);
          if (e.raios) {
            const l = (e.r * 5).toFixed(1);
            corpo.push(`<path d="M${x} ${(+y - +l).toFixed(1)}V${(+y + +l).toFixed(1)}M${(+x - +l).toFixed(1)} ${y}H${(+x + +l).toFixed(1)}" stroke="${rgba(e.cor, e.brilho * 0.5)}" stroke-width="0.7"/>`);
          }
        }
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}" width="${largura}" height="${altura}"><defs>${defs.join('')}</defs><rect width="100%" height="100%" fill="#020203"/>${corpo.join('')}</svg>`;
}

// O jeito de cada aranha do Spider e o gesto dela no corpo (conta pura; o desenho fica em AranhasDaGalaxia.tsx).
// Gabriel (31/10): "essas aranhas têm que ter designs diferentes e mais legais, com animações lógicas em cada caso. Se elas
// estão interagindo com algo, temos que ver de fato interação!"
//  - DESENHO: cada programa do Spider tem a sua aranha (proporção, cor de destaque e o equipamento no dorso que diz o que
//    ela faz); a mesma tabela vale para o mapa da /spider;
//  - GESTO: onde a aranha está no corpo a cada instante e o que ela está fazendo com ele, pela ação do caso:
//      inspecionar: anda pela borda de um lado para o outro, a lente varrendo a superfície;
//      soldar: parada na borda, o maçarico corre pela costura que abre e esfria;
//      tecer: dá a volta no corpo deixando fio (as voltas prontas ficam);
//      capturar: o erro (bicho vermelho) corre na superfície; ela persegue, enrola no casulo e o leva pendurado.
// O relógio só anima; quem está lá, fazendo o quê, é o caso real.
import type { AcaoDaAranha, ModuloDoSpider } from '../../spider/aranhas/casos';

export type Equipamento = 'olho' | 'antena' | 'lupa' | 'presas' | 'carga' | 'macarico' | 'anel';

export interface DesenhoDaAranha {
  /** comprimento das pernas (1 = padrão) */
  perna: number;
  /** espessura das pernas (unidades do corpo) */
  grossura: number;
  /** tamanho do tronco (1 = padrão) */
  corpo: number;
  /** cor de destaque (núcleo, pés, equipamento) */
  destaque: string;
  equipamento: Equipamento;
}

export const DESENHO_DO_MODULO: Record<ModuloDoSpider, DesenhoDaAranha> = {
  // batedora: pernas longas e finas, um olho grande que varre
  ronda: { perna: 1.28, grossura: 0.028, corpo: 0.82, destaque: '#a5d6ff', equipamento: 'olho' },
  // sentinela das sondas: pequena, antena parabólica no dorso
  sondas: { perna: 0.92, grossura: 0.032, corpo: 0.8, destaque: '#5eead4', equipamento: 'antena' },
  // auditora: lupa na cabeça
  auditor: { perna: 1.02, grossura: 0.034, corpo: 1, destaque: '#c4b5fd', equipamento: 'lupa' },
  // caçadora: presas grandes e listras vermelhas
  caca: { perna: 1.08, grossura: 0.04, corpo: 0.95, destaque: '#f87171', equipamento: 'presas' },
  // carregadora: módulos de carga no dorso (o que ela delega)
  capacidade: { perna: 0.96, grossura: 0.038, corpo: 1.1, destaque: '#86efac', equipamento: 'carga' },
  // soldadora do conserto: braço-maçarico na frente
  conserto: { perna: 0.9, grossura: 0.046, corpo: 1.1, destaque: '#ffcf70', equipamento: 'macarico' },
  // blindada do ciclo da painel-api: anel que gira no dorso (a varredura de 15 min)
  ciclo: { perna: 0.86, grossura: 0.05, corpo: 1.2, destaque: '#eaf3ff', equipamento: 'anel' },
};

/** Quanto dura cada volta de gesto (s). Medidas de desenho. */
export const CICLO_DA_SOLDA = 7;
export const CICLO_DA_CAPTURA = 9;
export const VOLTA_DA_TECEDURA = 20;

export interface GestoNoCorpo {
  /** onde a aranha está (mundo) e para onde olha (rad; 0 = direita) */
  x: number;
  y: number;
  ang: number;
  /** a pose das pernas */
  pose: AcaoDaAranha | 'andando';
  /** inspecionar: o leque da lente (ângulos no corpo) e o raio da linha de varredura (0 a 1 do raio) */
  lente?: { de: number; ate: number; varredura: number };
  /** soldar: a costura (ângulos no corpo), quanto já esfriou (0 quente, 1 fria) e o ponto do maçarico */
  costura?: { de: number; ate: number; frio: number; ponta: { x: number; y: number } };
  /** tecer: quantas voltas inteiras já deixou (0 a 3) e o ângulo do fio que está sendo puxado */
  tecido?: { voltas: number; de: number; ate: number };
  /** capturar: o erro, o casulo (0 a 1) e se ela já o leva */
  captura?: { erro: { x: number; y: number }; casulo: number; levando: boolean };
}

const noCorpo = (d: { x: number; y: number }, ang: number, raio: number) => ({ x: d.x + Math.cos(ang) * raio, y: d.y + Math.sin(ang) * raio });
const suave = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

/**
 * O gesto no instante `t` (s desde que ela chegou), no corpo `d` (centro e raio), a partir do ângulo `base` (onde o fio a
 * pousou). `semente` desencontra aranhas no mesmo corpo. Puro.
 */
export function gestoNoCorpo(acao: AcaoDaAranha, d: { x: number; y: number; r: number }, base: number, t: number, semente = 0): GestoNoCorpo {
  const r = d.r;
  if (acao === 'inspecionar') {
    const th = base + Math.sin(t * 0.45 + semente) * 0.8;
    const p = noCorpo(d, th, r * 1.0);
    return { ...p, ang: th + Math.PI, pose: Math.abs(Math.cos(t * 0.45 + semente)) > 0.25 ? 'andando' : 'inspecionar', lente: { de: th - 0.38, ate: th + 0.38, varredura: 0.25 + 0.65 * ((t * 0.5) % 1) } };
  }
  if (acao === 'soldar') {
    const k = (t % CICLO_DA_SOLDA) / CICLO_DA_SOLDA;
    const corre = Math.min(1, k / 0.7);
    const meia = 0.45;
    const de = base - meia;
    const ponta = de + meia * 2 * corre;
    const p = noCorpo(d, base + Math.sin(t * 1.3 + semente) * 0.05, r * 1.04);
    return { ...p, ang: Math.atan2(d.y - p.y, d.x - p.x) + (ponta - base) * 0.6, pose: 'soldar', costura: { de, ate: ponta, frio: k < 0.7 ? 0 : (k - 0.7) / 0.3, ponta: noCorpo(d, ponta, r * 0.97) } };
  }
  if (acao === 'tecer') {
    const giro = ((t + semente * 3) / VOLTA_DA_TECEDURA) % 3;
    const voltas = Math.floor(giro);
    const th = base + (giro % 1) * Math.PI * 2;
    const p = noCorpo(d, th, r * (1.06 + voltas * 0.05));
    return { ...p, ang: th + Math.PI / 2, pose: 'andando', tecido: { voltas, de: base, ate: th } };
  }
  // capturar
  const k = (t % CICLO_DA_CAPTURA) / CICLO_DA_CAPTURA;
  const tc = Math.floor(t / CICLO_DA_CAPTURA) * CICLO_DA_CAPTURA;
  // o erro corre na superfície até ser pego (aos 50% do ciclo), depois fica onde foi pego
  const te = k < 0.5 ? t : tc + CICLO_DA_CAPTURA * 0.5;
  const thE = base + 0.55 * Math.sin(te * 1.7 + semente) + 0.25 * Math.sin(te * 3.1);
  const erro = noCorpo(d, thE, r * 0.62);
  if (k < 0.5) {
    const c = suave(k / 0.5);
    const th = base - 0.9 + (thE - base + 0.9) * c;
    const p = noCorpo(d, th, r * (1.02 - 0.3 * c));
    return { ...p, ang: Math.atan2(erro.y - p.y, erro.x - p.x), pose: 'andando', captura: { erro, casulo: 0, levando: false } };
  }
  if (k < 0.72) {
    // enrolando: gira em volta do erro
    const w = (k - 0.5) / 0.22;
    const g = w * Math.PI * 4;
    const p = { x: erro.x + Math.cos(g) * r * 0.16, y: erro.y + Math.sin(g) * r * 0.16 };
    return { ...p, ang: g + Math.PI, pose: 'capturar', captura: { erro, casulo: w, levando: false } };
  }
  // levando o casulo para a borda (pendurado no fio dela)
  const v = suave((k - 0.72) / 0.28);
  const p = { x: erro.x + (noCorpo(d, base, r * 1.05).x - erro.x) * v, y: erro.y + (noCorpo(d, base, r * 1.05).y - erro.y) * v };
  return { ...p, ang: Math.atan2(p.y - erro.y, p.x - erro.x), pose: 'andando', captura: { erro: { x: p.x, y: p.y + r * 0.18 }, casulo: 1, levando: true } };
}

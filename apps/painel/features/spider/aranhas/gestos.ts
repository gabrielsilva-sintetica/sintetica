// O gesto de cada aranha do Spider no corpo que ela audita (conta pura). Fonte única: a galáxia (AranhasDaGalaxia.tsx) e o
// mapa da /spider (aranhas.ts) põem a aranha onde este gesto manda.
// Gabriel (31/10): "essas aranhas têm que ter designs diferentes e mais legais, com animações lógicas em cada caso. Se elas
// estão interagindo com algo, temos que ver de fato interação!"
//  - DESENHO: cada programa do Spider tem a sua aranha (features/spider/aranhas/desenho.ts, a mesma do mapa da /spider);
//  - GESTO: onde a aranha está no corpo a cada instante e o que ela está fazendo com ele, pela ação do caso:
//      inspecionar: anda pela borda de um lado para o outro, a lente varrendo a superfície;
//      soldar: parada na borda, o maçarico corre pela costura que abre e esfria;
//      tecer: dá a volta no corpo deixando fio (as voltas prontas ficam);
//      capturar: o erro (bicho vermelho) corre na superfície; ela persegue, enrola no casulo e o leva pendurado.
// O relógio só anima; quem está lá, fazendo o quê, é o caso real.
import type { AcaoDaAranha } from './casos';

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

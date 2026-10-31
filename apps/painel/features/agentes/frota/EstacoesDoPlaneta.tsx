// As seções reais de cada planeta como estruturas vivas no chão (galáxia viva, frente 2, 31/10). Gabriel: "quero tudo
// dentro do planeta, dentro da estrutura viva da narrativa, até as cidades ou prédios ou continentes... ALTO NÍVEL SEMPRE".
// O Admin, o App e WebApp e o Site do IOCUS; o Sistema de Parcerias da K2CON: cada um é uma região, uma cidade, um
// complexo de prédios ou uma obra, pelo tamanho real (secoesNoPlaneta em galaxia.ts; critério em POSICOES.md). Moram no
// chão da superfície (SuperficieDoPlaneta), giram com ele e recebem a mesma luz; só aparecem quando a superfície aparece.
// Sem texto fixo: nome, números e porquê no cartão (mouse, toque, foco: CartaoDoCorpo); o clique abre o painel da seção
// (PainelLateralDoProjeto) sem mexer na câmera. Pedido do Gabriel, 31/10: "Ao clicar numa seção dentro do planeta tem
// que mostrar aquele projeto! E não tirar o zoom, uai".
// A arte de cada seção é um corpo da pirâmide (`secoes/<projeto>--<seção>`, docs/integracoes/niveis-de-detalhe.md), gerada
// pela fábrica a partir do próprio terreno do planeta; enquanto o manifesto não existe, vale o desenho abaixo: luzes de
// cidade vistas da órbita, na paleta das superfícies (basalto, teal #5eead4, lavanda #c084fc, multidões em luz quente).
import React, { createContext, useContext, useId } from 'react';
import { NOME_DA_ESCALA, NOME_DO_TIPO_DA_SECAO } from './CartaoDoCorpo';
import { hash, type SecaoNoPlaneta } from './galaxia';
import { CorpoEmNiveis } from './lod/CorpoEmNiveis';
import estilos from './secoes.module.css';

/** O que a galáxia faz com a seção: o clique abre o painel dela (sem mexer na câmera) e o mouse ou o foco mostra o cartão
 *  (CartaoDoCorpo). Vem de GalaxiaDaFrota; sem provedor, a seção só se desenha. */
export interface AcoesDasSecoes {
  aberta: string | null;
  aoAbrir: (b: SecaoNoPlaneta, chave: string) => void;
  aoSobrevoar: (b: SecaoNoPlaneta, chave: string, e: { clientX: number; clientY: number }) => void;
  aoSair: () => void;
  /** abre a seção pelo projeto e pelo slug (o rastro do Git e a nave agindo moram em cima da seção) */
  aoAbrirPorSlug: (projeto: string, secao: string) => void;
}
export const SecoesContexto = createContext<AcoesDasSecoes | null>(null);

/** O clique num corpo que mora em cima de uma seção (rastro, nave agindo) abre a seção, não o planeta. */
export function useCliqueQueAbreASecao(projeto: string, secao: string | null) {
  const acoes = useContext(SecoesContexto);
  if (!acoes || !secao) return undefined;
  return (e: React.MouseEvent) => {
    e.stopPropagation();
    acoes.aoAbrirPorSlug(projeto, secao);
  };
}

const rotuloDaSecao = (b: SecaoNoPlaneta) =>
  `${b.s.nome}, ${NOME_DO_TIPO_DA_SECAO[b.s.tipo]} (${NOME_DA_ESCALA[b.escala]})${b.ativo ? ', agente trabalhando' : ''}. Abrir a seção no painel`;

/** Número de 0 a 1 estável por seção e índice: só escolhe o desenho das luzes (nunca posição de corpo; POSICOES.md). */
const sorteioDoDesenho = (chave: string, i: number) => (hash(`${chave}:${i}`) % 10007) / 10007;

// ── Desenho provisório, em SVG puro: tudo vira poucos <path> grandes (≈30 elementos por seção, bem abaixo de 350).
// Luz do alto à esquerda: sombras caem para baixo e para a direita; a quina de cima e da esquerda do telhado acende.
const f = (n: number) => (Math.round(n * 100) / 100).toString();
const poli = (pts: Array<[number, number]>) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
const ret = (x: number, y: number, w: number, h: number) => poli([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const lin = (x1: number, y1: number, x2: number, y2: number) => `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
const circ = (cx: number, cy: number, rr: number) => `M${f(cx - rr)} ${f(cy)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0`;
const arco = (rr: number, a0: number, a1: number) =>
  `M${f(Math.cos(a0) * rr)} ${f(Math.sin(a0) * rr)}A${f(rr)} ${f(rr)} 0 0 1 ${f(Math.cos(a1) * rr)} ${f(Math.sin(a1) * rr)}`;
const ponto = (x: number, y: number) => `M${f(x)} ${f(y)}h0.01`;
/** Casco da sombra de um retângulo deslocado (dx, dy > 0): a sombra longa cai para baixo e para a direita. */
const sombraLonga = (x: number, y: number, w: number, h: number, dx: number, dy: number) =>
  poli([[x, y], [x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + dx, y + h + dy], [x, y + h]]);
/** Quina acesa do telhado (cima e esquerda). */
const quina = (x: number, y: number, w: number, h: number) => `M${f(x)} ${f(y + h)}L${f(x)} ${f(y)}L${f(x + w)} ${f(y)}`;

type Camadas = { sombra: string; massa: string; traco: string; fino: string; pontos: string; quentes: string };
const vazio = (): Camadas => ({ sombra: '', massa: '', traco: '', fino: '', pontos: '', quentes: '' });

/** O motivo do tipo da seção (centrado em 0,0, raio m): muda a forma, nunca a cor. */
function motivoDoTipo(tipo: string, m: number, k: string): Camadas {
  const c = vazio();
  const sx = m * 0.12;
  const sy = m * 0.15;
  switch (tipo) {
    case 'admin': {
      // anel de operação e praça de caixa no meio
      const q = m * 0.3;
      c.traco += circ(0, 0, m) + circ(0, 0, m * 0.64) + lin(-m, 0, -m * 0.64, 0) + lin(m * 0.64, 0, m, 0) + lin(0, -m, 0, -m * 0.64) + lin(0, m * 0.64, 0, m);
      c.sombra += sombraLonga(-q, -q, q * 2, q * 2, sx, sy);
      c.massa += ret(-q, -q, q * 2, q * 2);
      c.fino += quina(-q, -q, q * 2, q * 2) + lin(-q, 0, q, 0) + lin(0, -q, 0, q);
      c.quentes += ponto(0, 0);
      break;
    }
    case 'app': {
      // torres finas que irradiam do miolo
      const n = 7;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + sorteioDoDesenho(k, 7100) * 0.8;
        const u = 0.6 + 0.4 * sorteioDoDesenho(k, 7110 + i);
        const x1 = Math.cos(a) * m * 0.3;
        const y1 = Math.sin(a) * m * 0.3;
        const x2 = Math.cos(a) * m * u * 1.1;
        const y2 = Math.sin(a) * m * u * 1.1;
        c.sombra += lin(x1 + sx * 0.5, y1 + sy * 0.5, x2 + sx * u, y2 + sy * u);
        c.traco += lin(x1, y1, x2, y2);
        c.quentes += ponto(x2, y2);
      }
      c.massa += circ(0, 0, m * 0.26);
      c.fino += circ(0, 0, m * 0.26);
      break;
    }
    case 'site': {
      // pavilhão de vidro e praça à frente
      const w = m * 1.5;
      const h = m * 0.7;
      const y0 = -m * 0.7;
      c.sombra += sombraLonga(-w / 2, y0, w, h, sx, sy);
      c.massa += ret(-w / 2, y0, w, h);
      c.fino += quina(-w / 2, y0, w, h);
      for (let i = 1; i < 6; i++) c.fino += lin(-w / 2 + (w * i) / 6, y0, -w / 2 + (w * (i - 1)) / 6 + w * 0.04, y0 + h);
      c.traco += circ(0, m * 0.55, m * 0.36) + circ(0, m * 0.55, m * 0.18);
      c.quentes += ponto(0, m * 0.55);
      break;
    }
    case 'api':
    case 'infra': {
      // distrito de usinas ligadas por dutos
      const us = [[-m * 0.6, -m * 0.35], [m * 0.45, -m * 0.5], [-m * 0.1, m * 0.5]] as const;
      us.forEach(([x, y], i) => {
        const w = m * (0.48 + 0.14 * sorteioDoDesenho(k, 7200 + i));
        const h = m * 0.4;
        c.sombra += sombraLonga(x - w / 2, y - h / 2, w, h, sx, sy);
        c.massa += ret(x - w / 2, y - h / 2, w, h);
        c.fino += quina(x - w / 2, y - h / 2, w, h);
        c.sombra += lin(x + w * 0.25, y - h * 0.2, x + w * 0.25 + sx * 2.2, y - h * 0.2 + sy * 2.2);
        c.traco += circ(x + w * 0.25, y - h * 0.2, m * 0.06);
        c.quentes += ponto(x - w * 0.2, y + h * 0.1);
      });
      c.traco += `M${f(us[0][0])} ${f(us[0][1])}L${f(us[1][0])} ${f(us[0][1])}L${f(us[1][0])} ${f(us[1][1])}M${f(us[0][0])} ${f(us[0][1])}L${f(us[0][0])} ${f(us[2][1])}L${f(us[2][0])} ${f(us[2][1])}M${f(us[1][0])} ${f(us[1][1])}L${f(us[1][0])} ${f(us[2][1])}L${f(us[2][0])} ${f(us[2][1])}`;
      break;
    }
    case 'portal': {
      // portão de dois pilares, arco e pontes
      const px = m * 0.55;
      const pw = m * 0.2;
      for (const x of [-px, px]) {
        c.sombra += sombraLonga(x - pw / 2, -pw / 2, pw, pw, sx, sy);
        c.massa += ret(x - pw / 2, -pw / 2, pw, pw);
        c.fino += quina(x - pw / 2, -pw / 2, pw, pw);
      }
      c.traco += `M${f(-px)} 0Q0 ${f(-m * 0.7)} ${f(px)} 0` + lin(-m * 1.2, m * 0.18, -px, m * 0.18) + lin(px, m * 0.18, m * 1.2, m * 0.18) + lin(-m * 1.2, -m * 0.18, -px, -m * 0.18) + lin(px, -m * 0.18, m * 1.2, -m * 0.18);
      c.quentes += ponto(0, -m * 0.35);
      break;
    }
    case 'agent': {
      // antena com ondas e posto de leitura
      c.sombra += lin(0, 0, sx * 3.2, sy * 3.2);
      c.massa += circ(0, 0, m * 0.14);
      c.traco += lin(0, 0, 0, -m * 0.2);
      for (const rr of [0.4, 0.68, 0.96]) c.traco += arco(m * rr, -Math.PI * 0.9, -Math.PI * 0.1);
      const px = m * 0.55;
      const py = m * 0.5;
      c.sombra += sombraLonga(px, py, m * 0.5, m * 0.3, sx, sy);
      c.massa += ret(px, py, m * 0.5, m * 0.3);
      c.fino += quina(px, py, m * 0.5, m * 0.3);
      c.quentes += ponto(0, -m * 0.2) + ponto(px + m * 0.25, py + m * 0.15);
      break;
    }
    default: {
      // módulo e pacote: quatro células ligadas
      const q = m * 0.34;
      for (const [x, y] of [[-m * 0.45, -m * 0.45], [m * 0.1, -m * 0.45], [-m * 0.45, m * 0.1], [m * 0.1, m * 0.1]] as const) {
        c.sombra += sombraLonga(x, y, q * 1.5, q * 1.5, sx, sy);
        c.massa += ret(x, y, q * 1.5, q * 1.5);
        c.fino += quina(x, y, q * 1.5, q * 1.5);
      }
      c.traco += lin(-m * 0.45 + q * 1.5, -m * 0.45 + q * 0.75, m * 0.1, -m * 0.45 + q * 0.75) + lin(-m * 0.45 + q * 0.75, -m * 0.45 + q * 1.5, -m * 0.45 + q * 0.75, m * 0.1);
      c.quentes += ponto(0, 0);
    }
  }
  return c;
}

/** O contorno irregular do território (região e obra), em volta de um raio r. */
function contorno(chave: string, r: number, pontas = 14): string {
  const pts = Array.from({ length: pontas }, (_, i) => {
    const a = (i / pontas) * Math.PI * 2;
    const k = 0.78 + 0.22 * sorteioDoDesenho(`${chave}:borda`, i);
    return `${(Math.cos(a) * r * k).toFixed(3)},${(Math.sin(a) * r * k).toFixed(3)}`;
  });
  return `M${pts.join('L')}Z`;
}

const polar = (rad: number, ang: number): [number, number] => [Math.cos(ang) * rad, Math.sin(ang) * rad];

/** Região: malha de quarteirões em anéis, avenidas radiais, praça central. */
function desenhoRegiao(k: string, r: number): Camadas {
  const c = vazio();
  const avs = 8;
  const a0 = sorteioDoDesenho(k, 900) * Math.PI;
  const aneis = [0.16, 0.3, 0.44, 0.58, 0.7];
  const setores = [6, 10, 15, 20, 26];
  const sx = r * 0.018;
  const sy = r * 0.022;
  for (let i = 0; i < avs; i++) c.traco += lin(0, 0, ...polar(r * 0.76, a0 + (i / avs) * Math.PI * 2));
  for (const q of aneis) c.fino += circ(0, 0, r * q);
  let n = 0;
  aneis.forEach((q, ia) => {
    const rad = r * q;
    const dr = r * 0.085;
    for (let j = 0; j < setores[ia]!; j++) {
      const ang = ((j + 0.5) / setores[ia]!) * Math.PI * 2;
      const dang = ((Math.PI * 2) / setores[ia]!) * 0.6;
      const perto = Math.min(...Array.from({ length: avs }, (_, v) => Math.abs((((ang - a0 - (v / avs) * Math.PI * 2 + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI)));
      if (perto * rad < r * 0.035 || sorteioDoDesenho(k, 3000 + n) < 0.12) { n++; continue; }
      const quad: Array<[number, number]> = [polar(rad - dr / 2, ang - dang / 2), polar(rad + dr / 2, ang - dang / 2), polar(rad + dr / 2, ang + dang / 2), polar(rad - dr / 2, ang + dang / 2)];
      c.sombra += poli(quad.map(([x, y]) => [x + sx, y + sy] as [number, number]));
      c.massa += poli(quad);
      const [cx, cy] = polar(rad, ang);
      if (sorteioDoDesenho(k, 3500 + n) < 0.6) (n % 6 === 0 ? (c.quentes += ponto(cx, cy)) : (c.pontos += ponto(cx, cy)));
      n++;
    }
  });
  c.traco += circ(0, 0, r * 0.07);
  c.quentes += ponto(0, 0);
  return c;
}

/** Cidade: grelha densa de quarteirões com um eixo principal. */
function desenhoCidade(k: string, r: number): Camadas {
  const c = vazio();
  const th = sorteioDoDesenho(k, 7000) * Math.PI;
  const cs = Math.cos(th);
  const sn = Math.sin(th);
  const rot = (x: number, y: number): [number, number] => [x * cs - y * sn, x * sn + y * cs];
  const cel = r * 0.13;
  const R = r * 0.8;
  const sx = r * 0.02;
  const sy = r * 0.025;
  for (let j = -7; j <= 6; j++) {
    const o = (j + 0.5) * cel;
    if (Math.abs(o) >= R) continue;
    const h = Math.sqrt(R * R - o * o);
    c.fino += lin(...rot(-h, o), ...rot(h, o)) + lin(...rot(o, -h), ...rot(o, h));
  }
  c.traco += lin(...rot(-R * 1.04, 0), ...rot(R * 1.04, 0)) + circ(0, 0, r * 0.1);
  let n = 0;
  for (let gy = -7; gy <= 7; gy++) {
    for (let gx = -7; gx <= 7; gx++) {
      const px = gx * cel;
      const py = gy * cel;
      if (gy === 0 || Math.hypot(px, py) > R * 0.96 || (Math.abs(gx) < 1 && Math.abs(gy) < 1) || sorteioDoDesenho(k, 3000 + n++) < 0.12) continue;
      const w = cel * (0.48 + 0.3 * sorteioDoDesenho(k, 3600 + n));
      const quad: Array<[number, number]> = [rot(px - w / 2, py - w / 2), rot(px + w / 2, py - w / 2), rot(px + w / 2, py + w / 2), rot(px - w / 2, py + w / 2)];
      c.sombra += poli(quad.map(([x, y]) => [x + sx, y + sy] as [number, number]));
      c.massa += poli(quad);
      const [cx, cy] = rot(px, py);
      if (sorteioDoDesenho(k, 4000 + n) < 0.5) (n % 6 === 0 ? (c.quentes += ponto(cx, cy)) : (c.pontos += ponto(cx, cy)));
    }
  }
  return c;
}

/** Complexo: três a cinco prédios de telhado, com sombra longa. */
function desenhoComplexo(k: string, r: number): Camadas {
  const c = vazio();
  const n = 3 + Math.floor(sorteioDoDesenho(k, 2000) * 3);
  const a0 = sorteioDoDesenho(k, 2001) * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * Math.PI * 2;
    const [cx, cy] = polar(r * 0.42, a);
    const w = r * (0.24 + 0.14 * sorteioDoDesenho(k, 2100 + i));
    const h = w * (0.6 + 0.3 * sorteioDoDesenho(k, 2200 + i));
    const x = cx - w / 2;
    const y = cy - h / 2;
    c.sombra += sombraLonga(x, y, w, h, r * 0.15, r * 0.19);
    c.massa += ret(x, y, w, h);
    c.fino += quina(x, y, w, h);
    c.traco += ret(x + w * 0.2, y + h * 0.25, w * 0.6, h * 0.5);
    c.quentes += ponto(cx, cy);
    c.pontos += ponto(x + w * 0.15, y + h * 0.15) + ponto(x + w * 0.85, y + h * 0.85);
    c.fino += lin(cx, cy, 0, 0);
  }
  c.traco += circ(0, 0, r * 0.1);
  return c;
}

/** Obra: terreno demarcado, fundações e guindastes apagados (sem código ainda). */
function desenhoObra(k: string, r: number): Camadas {
  const c = vazio();
  const fund: Array<[number, number, number, number]> = [[-0.4, -0.3, 0.34, 0.26], [0.02, -0.34, 0.3, 0.3], [-0.3, 0.1, 0.4, 0.24]];
  fund.forEach(([x, y, w, h], i) => {
    c.traco += ret(r * x, r * y, r * w, r * h);
    c.fino += lin(r * x, r * y, r * (x + w), r * (y + h)) + lin(r * (x + w), r * y, r * x, r * (y + h));
    c.pontos += ponto(r * x, r * y);
    if (i === 0) c.quentes += ponto(r * (x + w), r * (y + h));
  });
  const gs = [[0.45, 0.25], [-0.5, -0.05]] as const;
  gs.forEach(([gx, gy], i) => {
    const a = sorteioDoDesenho(k, 8000 + i) * Math.PI * 2;
    const cx = r * gx;
    const cy = r * gy;
    const [jx, jy] = polar(r * 0.34, a);
    const [bx, by] = polar(r * 0.1, a + Math.PI);
    c.sombra += lin(cx + r * 0.02, cy + r * 0.025, cx + jx + r * 0.05, cy + jy + r * 0.06);
    c.traco += lin(cx + bx, cy + by, cx + jx, cy + jy) + circ(cx, cy, r * 0.035);
    c.massa += ret(cx + bx - r * 0.02, cy + by - r * 0.02, r * 0.04, r * 0.04);
  });
  return c;
}

/** O desenho próprio de uma seção (até a arte da pirâmide chegar), centrado em 0,0, de raio r. */
function DesenhoDaSecao({ b, r }: { b: SecaoNoPlaneta; r: number }) {
  const id = useId().replace(/:/g, '');
  const k = b.corpo;
  const acesa = b.s.estado === 'active' || b.ativo;
  const base = b.escala === 'regiao' ? desenhoRegiao(k, r) : b.escala === 'cidade' ? desenhoCidade(k, r) : b.escala === 'complexo' ? desenhoComplexo(k, r) : desenhoObra(k, r);
  // o motivo do tipo: grande onde cabe (região, cidade) e pequeno no centro do complexo; a obra ainda não tem tipo no chão
  const motivo = b.escala === 'obra' ? vazio() : motivoDoTipo(b.s.tipo, r * (b.escala === 'complexo' ? 0.17 : b.escala === 'cidade' ? 0.3 : 0.28), k);
  const junta = (campo: keyof Camadas) => base[campo] + motivo[campo];
  const pad = b.escala === 'regiao' || b.escala === 'obra' ? contorno(k, r) : circ(0, 0, r * (b.escala === 'cidade' ? 0.88 : 0.9));
  return (
    <g className={`${estilos.desenho} ${acesa ? estilos.acesa : estilos.apagada} ${b.escala === 'obra' ? estilos.obra : ''}`}>
      <defs>
        <radialGradient id={`brilho-${id}`}>
          <stop offset="0%" className={estilos.brilhoCentro} />
          <stop offset="55%" className={estilos.brilhoMeio} />
          <stop offset="100%" className={estilos.brilhoBorda} />
        </radialGradient>
      </defs>
      <circle r={r} fill={`url(#brilho-${id})`} className={estilos.brilho} />
      <path d={pad} className={estilos.territorio} />
      <path d={junta('sombra')} className={estilos.sombra} />
      <path d={junta('massa')} className={estilos.massa} />
      <path d={junta('fino')} className={estilos.malha} />
      <path d={junta('traco')} className={estilos.traco} />
      <g className={estilos.luzes}>
        <path d={junta('pontos')} className={estilos.luz} strokeWidth={r * 0.012} />
        <path d={junta('quentes')} className={estilos.luzQuente} strokeWidth={r * 0.02} />
      </g>
    </g>
  );
}

/** As seções no chão do planeta. Vai dentro do grupo da superfície que gira (SuperficieDoPlaneta). */
export function EstacoesDoPlaneta({ secoes, chave }: { secoes: SecaoNoPlaneta[]; chave: string }) {
  const acoes = useContext(SecoesContexto);
  if (!secoes.length) return null;
  return (
    <g className={estilos.secoes} data-secoes={chave}>
      {secoes.map((b) => {
        const r = b.tamanho / 2;
        const ponto = (e: React.FocusEvent<SVGGElement>) => {
          const q = e.currentTarget.getBoundingClientRect();
          return { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 };
        };
        return (
          <g
            key={b.corpo}
            transform={`translate(${b.x.toFixed(3)} ${b.y.toFixed(3)})`}
            className={`${estilos.secao} ${b.ativo ? estilos.ativa : ''} ${acoes?.aberta === b.corpo ? estilos.aberta : ''}`}
            data-corpo={b.corpo}
            data-secao={b.s.slug}
            data-escala={b.escala}
            pointerEvents="visiblePainted"
            role={acoes ? 'button' : undefined}
            tabIndex={acoes ? 0 : undefined}
            aria-label={rotuloDaSecao(b)}
            aria-pressed={acoes ? acoes.aberta === b.corpo : undefined}
            // a seção mora dentro do botão do planeta: nada sobe até ele (o clique não alterna o foco nem move a câmera)
            onClick={(e) => {
              e.stopPropagation();
              acoes?.aoAbrir(b, chave);
            }}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              e.stopPropagation();
              acoes?.aoAbrir(b, chave);
            }}
            onMouseMove={(e) => {
              e.stopPropagation();
              acoes?.aoSobrevoar(b, chave, e);
            }}
            onMouseLeave={() => acoes?.aoSair()}
            onFocus={(e) => {
              e.stopPropagation();
              acoes?.aoSobrevoar(b, chave, ponto(e));
            }}
            onBlur={(e) => {
              e.stopPropagation();
              acoes?.aoSair();
            }}
          >
            <circle r={r} className={estilos.alvo} />
            {acoes?.aberta === b.corpo ? <circle r={r * 1.04} className={estilos.anelAberta} /> : null}
            <CorpoEmNiveis corpo={b.corpo} x={-r} y={-r} largura={r * 2} desdeZero limita={false}>
              <DesenhoDaSecao b={b} r={r} />
            </CorpoEmNiveis>
          </g>
        );
      })}
    </g>
  );
}

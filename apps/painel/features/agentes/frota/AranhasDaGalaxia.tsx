'use client';

// As aranhas do Spider na galáxia (galáxia viva, frente 6, 31/10). Gabriel: "tem que ter os spiders também na galáxia viva!
// Pensa como fazer isso e conectar eles com a estação de spiders deles."
// Cada caso aberto do Spider (`painel.spider_casos`) tem a sua aranha, a mesma do mapa da /spider (módulo comum
// features/spider/aranhas/): ela sai do braço da estação do Spider do programa que achou o caso, presa por um fio de teia,
// desce pelo fio até o corpo do alvo (a seção onde o agente age, o planeta, a estação, o diretor, o serviço da sede, a
// sede ou o Vega), faz a ação do caso (inspecionar, soldar, tecer, capturar o erro) e fica lá, com o fio ligado, enquanto o
// caso está aberto. Quando o caso fecha, sobe recolhendo o fio e volta à estação.
// A Ronda (o programa que lê os logs a cada 5 min na VPS) dá a volta de varredura pelos corpos no ritmo da última ronda
// real; sem ronda nos últimos 15 min, fica na estação. Programa sem caso fora fica na estação, tecendo.
// Rádio: quando a varredura vê o caso de novo (`ultima_vez` andou), um pulso desce pelo fio da estação até a aranha.
// Fio em vetor (nítido em qualquer zoom); corpo pela peça (PecaNoSvg, que ganha a pirâmide do contrato de níveis).
// Sem texto fixo: o cartão do painel (CartaoDoCorpo, ao passar o mouse ou no foco) diz quem é, o que faz e por quê. Critério e porquê em POSICOES.md ("Aranhas do Spider").
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NivelDeDetalheContexto, PecaNoSvg } from '../../../components/pecas/PecaVisual';
import type { IdDaPeca } from '../../../components/pecas/catalogo';
import { casosRenovados, MODULOS, VERBO_DA_ACAO, type AcaoDaAranha, type AranhaDoCaso, type ModuloDoSpider, type Tripulacao } from '../../spider/aranhas/casos';
import { NOME_DA_FONTE } from '../../spider/aranhas/ligacoes';
import { ordemDaRonda, passoDaRonda, type PontoDaRonda } from '../../spider/aranhas/ronda';
import { gestoNoCorpo, type GestoNoCorpo } from '../../spider/aranhas/gestos';
import { DESENHO_DO_MODULO, type DesenhoDaAranha } from '../../spider/aranhas/desenho';
import { hash } from './galaxia';
import { CartaoDosCorpos, type ConteudoDoCartao } from './CartaoDoCorpo';
import { SpiderIcone } from '../../../components/spider/SpiderIcone';
import { TEXTO_DO_ESTADO, type EstadoDoSpider, type Teia } from '../../../components/spider/spider-api';
import estilos from './aranhas.module.css';

const NOME_DA_GRAVIDADE: Record<string, string> = { alerta: 'alerta', aviso: 'aviso', info: 'informação' };

/** O cartão da aranha de um caso (identidade do painel, no lugar do <title>): programa, ação, corpo, caso e porquê. */
export function cartaoDaAranha(a: AranhaDoCaso, onde: string, fase: 'descendo' | 'agindo' | 'subindo'): ConteudoDoCartao {
  const quem = MODULOS.find((m) => m.id === a.modulo)!;
  const linhas: Array<[string, string]> = [
    ['Onde', onde],
    ['Caso', a.check],
    ['Gravidade', `${NOME_DA_GRAVIDADE[a.gravidade] ?? a.gravidade} · visto ${a.repeticoes}×`],
    ['Programa', quem.faz],
    ['Conexão', `${a.ligacao.conexao.rotulo}${a.ligacao.conexao.estado ? ` (${a.ligacao.conexao.estado})` : ''} · ${a.ligacao.conexao.porque}`],
    ['Próximo passo', a.ligacao.proximo],
  ];
  const log = a.ligacao.logs[0];
  return {
    chave: `aranha:${a.id}`,
    icone: <SpiderIcone tamanho={16} />,
    nome: `Aranha do Spider · ${quem.nome}`,
    subtitulo: `Especialista · ${a.acao === 'soldar' ? 'conserto' : a.acao === 'capturar' ? 'erro preso' : a.acao === 'tecer' ? 'registro' : 'auditoria'}`,
    estado: fase === 'subindo' ? { rotulo: 'caso fechado, voltando', status: 'idle' } : { rotulo: fase === 'descendo' ? 'descendo pelo fio' : VERBO_DA_ACAO[a.acao], status: a.gravidade === 'alerta' ? 'error' : 'busy' },
    agora: fase === 'subindo' ? null : [a.detalhe || `${VERBO_DA_ACAO[a.acao]} ${onde}`],
    ultimo: { texto: `${NOME_DA_FONTE[log.fonte]}: ${log.texto}`, quando: log.em },
    porque: `${a.ligacao.oQueE} ${a.porque}`,
    linhas,
    dica: `Clique: abre a aranha no mapa do Spider (link para ${a.ligacao.conexao.rotulo})`,
  };
}

const STATUS_DO_SPIDER: Record<EstadoDoSpider, ConteudoDoCartao['estado']['status']> = { tecendo: 'online', consertando: 'busy', alerta: 'error', dormindo: 'idle' };

/** O cartão da estação do Spider na galáxia (no lugar do <title> nativo): estado da teia, casos abertos por programa,
 *  a última ronda real da VPS, o último ciclo da painel-api e os nós presos. Tudo dado real (teia + spider/casos). */
export function cartaoDaEstacaoDoSpider(
  nome: string,
  narrativa: string | null,
  estado: EstadoDoSpider,
  teia: Teia | null,
  trip: Tripulacao,
): ConteudoDoCartao {
  const porPrograma = new Map<ModuloDoSpider, number>();
  for (const a of trip.fora) porPrograma.set(a.modulo, (porPrograma.get(a.modulo) ?? 0) + 1);
  const programas = MODULOS.filter((m) => porPrograma.has(m.id)).map((m) => `${m.nome} ${porPrograma.get(m.id)}`);
  const linhas: Array<[string, string]> = [['Casos abertos', trip.abertos ? `${trip.abertos}${trip.abertos > trip.fora.length ? ` (${trip.fora.length} aranhas fora)` : ''}` : 'nenhum']];
  if (programas.length) linhas.push(['Fora agora', programas.join(' · ')]);
  if (trip.ociosos.length) linhas.push(['Em casa', trip.ociosos.map((m) => MODULOS.find((x) => x.id === m)!.nome).join(', ')]);
  if (teia) linhas.push(['Nós presos', String(teia.presos)]);
  if (teia?.ronda) linhas.push(['Última ronda', `${teia.ronda.alerta} alerta · ${teia.ronda.aviso} aviso · ${teia.ronda.info} info`]);
  const agora = trip.fora
    .filter((a) => a.gravidade === 'alerta')
    .slice(0, 3)
    .map((a) => `${MODULOS.find((m) => m.id === a.modulo)!.nome}: ${VERBO_DA_ACAO[a.acao]} (${a.check})`);
  return {
    chave: 'especialista:spider',
    icone: <SpiderIcone tamanho={16} />,
    nome,
    subtitulo: narrativa ?? 'Especialista · a teia que vigia a frota',
    estado: { rotulo: TEXTO_DO_ESTADO[estado], status: STATUS_DO_SPIDER[estado] },
    agora: agora.length ? agora : trip.fora.length ? [`${trip.fora.length} aranhas agindo nos corpos`] : null,
    ultimo: teia?.ronda ? { texto: 'ronda real da VPS', quando: teia.ronda.em } : teia?.cicloEm ? { texto: 'ciclo da painel-api', quando: teia.cicloEm } : null,
    porque: 'Cada caso aberto em painel.spider_casos vira uma aranha que sai do braço do programa que achou o caso e age no corpo do alvo até ele fechar.',
    linhas,
    dica: 'Clique: abre o Spider no mapa',
  };
}

/** Os eventos que mostram e escondem o cartão (como useEventosDoCartao, mas para muitas aranhas num laço). */
function eventosDoCartao(ctx: React.ContextType<typeof CartaoDosCorpos>, conteudo: ConteudoDoCartao) {
  return {
    onMouseMove: (e: React.MouseEvent) => {
      e.stopPropagation();
      ctx.mostrar(conteudo.chave, e, conteudo);
    },
    onMouseLeave: () => ctx.esconder(),
    onFocus: (e: React.FocusEvent<Element>) => {
      e.stopPropagation();
      const q = e.currentTarget.getBoundingClientRect();
      ctx.mostrar(conteudo.chave, { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 }, conteudo);
    },
    onBlur: () => ctx.esconder(),
  };
}

/** Onde a aranha age: o ponto do corpo (mundo), o raio dele e o nome (para o title). */
export interface DestinoDaAranha {
  x: number;
  y: number;
  r: number;
  nome: string;
  /** a aranha numa cidade do planeta é pequena, na proporção dela (~16% do diâmetro da cidade): 1 = o tamanho de sempre */
  escala?: number;
}

/** Medidas de desenho (não vêm de dado): descida e subida pelo fio, pulso de rádio, tamanho no mundo. */
export const DURACAO_DA_DESCIDA = 3600;
export const DURACAO_DA_SUBIDA = 3600;
const DURACAO_DO_RADIO = 2400;
/**
 * Corpo da aranha em unidades do mundo. Gabriel (01/11): "não faria sentido elas serem maiores que as naves". Com as pernas
 * a aranha mede ~1,7× o corpo de lado a lado: 8 de corpo dão ~13 de envergadura, menos que o drone do worker (16), o
 * cruzador do gerente (20 a 26) e a indústria (28).
 */
export const TAMANHO_DA_ARANHA = 8;
const TAMANHO_DA_ARANHA_EM_ALERTA = 9.5;
/** A Ronda só anda se a última ronda real da VPS tem até 15 min (o ciclo é de 5). */
const RONDA_VALE_MS = 15 * 60_000;

type Fase = 'descendo' | 'agindo' | 'subindo';
interface Estado {
  a: AranhaDoCaso;
  d: DestinoDaAranha;
  fase: Fase;
  desde: number;
}

const COR_DA_ACAO: Record<AcaoDaAranha, string> = { inspecionar: '#a5d6ff', soldar: '#ffcf70', tecer: '#eaf3ff', capturar: '#f87171' };

/** O braço da estação de cada programa (as vagas da casa das aranhas), em volta da estação a partir do alto. */
export function bracoDoModulo(estacao: { x: number; y: number; tamanho: number }, modulo: ModuloDoSpider): { x: number; y: number; ang: number } {
  const i = MODULOS.findIndex((m) => m.id === modulo);
  const ang = -Math.PI / 2 + (i / MODULOS.length) * Math.PI * 2;
  const r = estacao.tamanho * 0.42;
  return { x: estacao.x + Math.cos(ang) * r, y: estacao.y + Math.sin(ang) * r, ang };
}

/**
 * O fio nasce no CENTRO da estação, por baixo da arte dela (camada de baixo da galáxia), e a aranha começa a andar nele já na
 * borda da estação, do lado do alvo. Devolve a fração do fio (0 a 1) onde a aranha começa.
 */
export function inicioNoFio(centro: { x: number; y: number }, pouso: { x: number; y: number }, raioDaEstacao: number): number {
  const d = Math.hypot(pouso.x - centro.x, pouso.y - centro.y);
  return d <= 0 ? 0 : Math.min(0.6, raioDaEstacao / d);
}

/** Um ponto da curva quadrática do fio na fração t. */
export function pontoNoFio(a: { x: number; y: number }, c: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
}

/** O ponto onde a aranha se prende no corpo: na borda dele virada para a estação (ela desce do lado de onde vem o fio). */
export function pontoDePouso(de: { x: number; y: number }, d: { x: number; y: number; r: number }, leque = 0): { x: number; y: number } {
  // várias aranhas no mesmo corpo: cada uma num ponto da borda, a `leque` passos de 22° da primeira
  const ang = Math.atan2(de.y - d.y, de.x - d.x) + leque * ((22 * Math.PI) / 180);
  return { x: d.x + Math.cos(ang) * d.r * 0.8, y: d.y + Math.sin(ang) * d.r * 0.8 };
}

/** O passo do leque de cada aranha no corpo dela: 0, +1, -1, +2, -2… na ordem da tripulação. */
export function lequesNoCorpo(itens: readonly { id: string; d: { x: number; y: number } }[]): Map<string, number> {
  const contagem = new Map<string, number>();
  const saida = new Map<string, number>();
  for (const it of itens) {
    const chave = `${Math.round(it.d.x)},${Math.round(it.d.y)}`;
    const n = contagem.get(chave) ?? 0;
    contagem.set(chave, n + 1);
    saida.set(it.id, n === 0 ? 0 : n % 2 ? (n + 1) / 2 : -n / 2);
  }
  return saida;
}

/** O fio: curva com a barriga de quem pende (para baixo, pelo comprimento). Devolve o controle da quadrática. */
export function controleDoFio(a: { x: number; y: number }, b: { x: number; y: number }) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + d * 0.08 };
}

/** O pedaço do fio de `a` até o ponto em t (de Casteljau): onde a aranha está e o caminho desenhado até ela. */
export function fioAte(a: { x: number; y: number }, c: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  const u = 1 - t;
  const p = { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
  const c1 = { x: a.x + (c.x - a.x) * t, y: a.y + (c.y - a.y) * t };
  const tang = { x: 2 * u * (c.x - a.x) + 2 * t * (b.x - c.x), y: 2 * u * (c.y - a.y) + 2 * t * (b.y - c.y) };
  return { p, d: `M${a.x} ${a.y} Q${c1.x} ${c1.y} ${p.x} ${p.y}`, ang: Math.atan2(tang.y, tang.x) };
}

const suave = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

/** O estado das aranhas ao longo do tempo: entra descendo, age, e quem sumiu dos casos abertos sobe e some. Puro. */
export function fasesDasAranhas(fora: readonly { a: AranhaDoCaso; d: DestinoDaAranha }[], antes: ReadonlyMap<string, Estado>, agora: number): Map<string, Estado> {
  const saida = new Map<string, Estado>();
  for (const { a, d } of fora) {
    const velho = antes.get(a.id);
    if (!velho || velho.fase === 'subindo') saida.set(a.id, { a, d, fase: 'descendo', desde: agora });
    else if (velho.fase === 'descendo' && agora - velho.desde >= DURACAO_DA_DESCIDA) saida.set(a.id, { a, d, fase: 'agindo', desde: velho.desde + DURACAO_DA_DESCIDA });
    else saida.set(a.id, { ...velho, a, d });
  }
  for (const [id, e] of antes) {
    if (saida.has(id)) continue;
    if (e.fase !== 'subindo') saida.set(id, { ...e, fase: 'subindo', desde: agora });
    else if (agora - e.desde < DURACAO_DA_SUBIDA) saida.set(id, e);
  }
  return saida;
}

type Pose = AcaoDaAranha | 'andando' | 'tecendo-em-casa';

/** As pernas (8), em vetor, na pose: andando, inspecionando (dianteiras erguidas), soldando (dianteiras no corpo), capturando. */
function Pernas({ pose, d }: { pose: Pose; d: DesenhoDaAranha }) {
  // cada perna: ombro no flanco do tórax, coxa para fora e para cima, canela até o pé (duas juntas, como a do mapa)
  const pares = [
    { y: -0.2, a: -62, k: -28 },
    { y: -0.08, a: -24, k: -4 },
    { y: 0.04, a: 22, k: 46 },
    { y: 0.14, a: 60, k: 96 },
  ];
  const L = d.perna;
  return (
    <g className={estilos.pernas} data-pose={pose}>
      {[-1, 1].map((s) =>
        pares.map((p, i) => {
          const ergue = (pose === 'inspecionar' || pose === 'capturar') && i === 0 ? -30 : pose === 'soldar' && i === 0 ? 20 : 0;
          const a1 = ((90 + p.a + ergue) * Math.PI) / 180;
          const a2 = ((90 + p.k + ergue) * Math.PI) / 180;
          const ombro = { x: 0.12 * d.corpo * s, y: p.y * d.corpo };
          const joelho = { x: ombro.x + Math.sin(a1) * 0.36 * L * s, y: ombro.y - Math.cos(a1) * 0.36 * L - 0.1 * L };
          const pe = { x: joelho.x + Math.sin(a2) * 0.4 * L * s, y: joelho.y - Math.cos(a2) * 0.4 * L };
          return (
            <g
              key={`${s}${i}`}
              className={`${estilos.perna} ${i === 0 ? estilos.dianteira : ''}`}
              // marcha em tripé: as pernas de um grupo avançam enquanto as do outro apoiam (--g = 0 ou 1)
              style={{ '--i': i, '--s': s, '--g': (i + (s === 1 ? 1 : 0)) % 2, transformOrigin: `${ombro.x}px ${ombro.y}px` } as React.CSSProperties}
            >
              {/* coxa mais grossa que a canela, cada uma com o filete de luz por cima; junta escura com aro de aço; garra no pé */}
              <path d={`M${ombro.x} ${ombro.y} L${joelho.x} ${joelho.y}`} className={estilos.osso} style={{ strokeWidth: d.grossura * 1.25 }} />
              <path d={`M${joelho.x} ${joelho.y} L${pe.x} ${pe.y}`} className={estilos.osso} style={{ strokeWidth: d.grossura * 0.8 }} />
              <path d={`M${ombro.x} ${ombro.y} L${joelho.x} ${joelho.y} L${pe.x} ${pe.y}`} className={estilos.filete} style={{ strokeWidth: d.grossura * 0.3 }} />
              <circle cx={joelho.x} cy={joelho.y} r={d.grossura * 0.62} className={estilos.junta} style={{ strokeWidth: d.grossura * 0.25 }} />
              <path d={`M${pe.x} ${pe.y} l${(pe.x - joelho.x) * 0.18} ${(pe.y - joelho.y) * 0.18}`} stroke={d.destaque} strokeWidth={d.grossura * 0.55} strokeLinecap="round" />
            </g>
          );
        }),
      )}
    </g>
  );
}

/** O equipamento no dorso, que diz o que a aranha faz (cabeça para cima: y negativo). */
function Equipamento({ d, pose }: { d: DesenhoDaAranha; pose: Pose }) {
  const c = d.destaque;
  switch (d.equipamento) {
    case 'olho':
      return (
        <g className={estilos.equipamento}>
          <circle cy={-0.36} r={0.09} fill="#0b1220" stroke={c} strokeWidth={0.02} />
          <circle cy={-0.38} r={0.045} fill={c} className={estilos.nucleo} />
        </g>
      );
    case 'antena':
      return (
        <g className={estilos.equipamento}>
          <line y1={0.05} y2={-0.12} stroke="#aeb9ca" strokeWidth={0.02} />
          <path d="M-0.13 -0.12 Q0 -0.3 0.13 -0.12 Z" fill="#1b2433" stroke={c} strokeWidth={0.018} className={estilos.antena} />
          <circle cy={-0.2} r={0.022} fill={c} className={estilos.nucleo} />
        </g>
      );
    case 'lupa':
      return (
        <g className={estilos.equipamento}>
          <line x1={0.05} y1={-0.3} x2={0.13} y2={-0.18} stroke="#aeb9ca" strokeWidth={0.025} />
          <circle cx={0} cy={-0.4} r={0.085} fill="rgba(196,181,253,0.25)" stroke={c} strokeWidth={0.022} />
          <circle cx={-0.025} cy={-0.42} r={0.02} fill="#fff" opacity={0.8} />
        </g>
      );
    case 'presas':
      return (
        <g className={estilos.equipamento} data-pose={pose}>
          <path d="M-0.06 -0.44 Q-0.14 -0.56 -0.05 -0.62" fill="none" stroke={c} strokeWidth={0.035} strokeLinecap="round" className={estilos.presa} />
          <path d="M0.06 -0.44 Q0.14 -0.56 0.05 -0.62" fill="none" stroke={c} strokeWidth={0.035} strokeLinecap="round" className={`${estilos.presa} ${estilos.presaDireita}`} />
          <path d="M-0.12 0.12 H0.12 M-0.13 0.24 H0.13" stroke={c} strokeWidth={0.025} opacity={0.85} />
        </g>
      );
    case 'carga':
      return (
        <g className={estilos.equipamento}>
          {[-0.11, 0, 0.11].map((x, i) => (
            <rect key={i} x={x - 0.045} y={0.1 + (i % 2) * 0.03} width={0.09} height={0.12} rx={0.015} fill="#1b2433" stroke={c} strokeWidth={0.015} />
          ))}
        </g>
      );
    case 'macarico':
      return (
        <g className={estilos.equipamento}>
          <path d="M0.06 -0.34 L0.12 -0.5 L0.1 -0.6" fill="none" stroke="#aeb9ca" strokeWidth={0.04} strokeLinecap="round" />
          <circle cx={0.1} cy={-0.62} r={0.03} fill={pose === 'soldar' ? '#fff7e0' : c} className={pose === 'soldar' ? estilos.chama : undefined} />
          <rect x={-0.09} y={-0.44} width={0.13} height={0.05} rx={0.02} fill="#0b1220" stroke={c} strokeWidth={0.012} />
        </g>
      );
    default:
      return (
        <g className={estilos.equipamento}>
          <circle cy={0.12} r={0.15} fill="none" stroke={c} strokeWidth={0.02} strokeDasharray="0.06 0.04" className={estilos.anelDoCiclo} />
        </g>
      );
  }
}

/** Uma aranha: pernas em vetor + o tronco pela peça (vista de cima) + o equipamento do programa, virada para `ang` (rad). */
function Aranha({ x, y, ang, tamanho, pose, modulo, comPeca, pendurada = false }: { x: number; y: number; ang: number; tamanho: number; pose: Pose; modulo: ModuloDoSpider; comPeca: boolean; pendurada?: boolean }) {
  const d = DESENHO_DO_MODULO[modulo];
  const giro = (ang * 180) / Math.PI + 90;
  const k = d.corpo;
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${tamanho})`} className={estilos.aranha} data-pose={pose} data-modulo={modulo}>
      {/* surge: aparece crescendo ao sair da estação; balanço: quem desce ou sobe pelo fio balança como pêndulo; corpo vivo: o jeito de cada pose */}
      <g className={estilos.surge}>
        <g className={estilos.balanco} data-pendurada={pendurada || undefined}>
          <g className={estilos.corpoVivo} data-pose={pose}>
      <Pernas pose={pose} d={d} />
      {comPeca ? (
        // o tronco do programa pela pirâmide da fábrica (`aranhas/aranha-<programa>`); até ela existir, a aranha-corpo de sempre
        <PecaNoSvg id={'aranha-corpo' as IdDaPeca} corpoProprio={`aranhas/aranha-${modulo}`} x={-0.21 * k} y={-0.5 * k} largura={0.42 * k} altura={k} className={estilos.corpoDaAranha} parada />
      ) : (
        <>
          <ellipse cy={0.2 * k} rx={0.17 * k} ry={0.27 * k} className={estilos.abdomen} />
          <ellipse cy={-0.2 * k} rx={0.14 * k} ry={0.17 * k} className={estilos.torax} />
        </>
      )}
      <circle cy={-0.04 * k} r={0.055} fill={d.destaque} className={estilos.nucleo} />
      <Equipamento d={d} pose={pose} />
          </g>
        </g>
      </g>
    </g>
  );
}

const arco = (c: { x: number; y: number }, r: number, de: number, ate: number) => {
  const a = { x: c.x + Math.cos(de) * r, y: c.y + Math.sin(de) * r };
  const b = { x: c.x + Math.cos(ate) * r, y: c.y + Math.sin(ate) * r };
  const grande = Math.abs(ate - de) > Math.PI ? 1 : 0;
  return `M${a.x} ${a.y} A${r} ${r} 0 ${grande} ${ate > de ? 1 : 0} ${b.x} ${b.y}`;
};

/** A interação no corpo (o que se vê acontecer nele), pelo gesto. De longe só a luz no ponto. */
function InteracaoNoCorpo({ g, d, cor, perto, cabeca }: { g: GestoNoCorpo; d: DestinoDaAranha; cor: string; perto: boolean; cabeca: { x: number; y: number } }) {
  const r = d.r;
  const T = TAMANHO_DA_ARANHA * (d.escala ?? 1);
  return (
    <g className={estilos.acao} style={{ '--cor': cor } as React.CSSProperties}>
      {perto ? null : <circle cx={g.x} cy={g.y} r={T} className={estilos.luz} />}
      {/* contato: a onda que sai de onde a aranha toca o corpo, para a interação se ver no alvo */}
      {perto ? (
        <>
          <circle cx={g.x} cy={g.y} r={T * 0.45} className={estilos.contato} />
          <circle cx={g.x} cy={g.y} r={T * 0.45} className={`${estilos.contato} ${estilos.contatoAtrasado}`} />
        </>
      ) : null}
      {!perto ? null : g.lente ? (
        <>
          {/* a lente: leque de luz da cabeça até a superfície, com a linha de varredura correndo nele */}
          <path
            d={`M${cabeca.x} ${cabeca.y} L${d.x + Math.cos(g.lente.de) * r * 0.35} ${d.y + Math.sin(g.lente.de) * r * 0.35} A${r * 0.35} ${r * 0.35} 0 0 1 ${d.x + Math.cos(g.lente.ate) * r * 0.35} ${d.y + Math.sin(g.lente.ate) * r * 0.35} Z`}
            className={estilos.lente}
          />
          <path d={arco(d, r * (1 - g.lente.varredura * 0.65), g.lente.de, g.lente.ate)} className={estilos.varreduraNaLente} vectorEffect="non-scaling-stroke" />
        </>
      ) : g.costura ? (
        <>
          {/* a costura na borda: quente (âmbar) onde o maçarico passou, esfriando para o aço */}
          <path d={arco(d, r * 0.97, g.costura.de, Math.max(g.costura.de + 0.001, g.costura.ate))} className={estilos.costura} style={{ '--frio': g.costura.frio } as React.CSSProperties} vectorEffect="non-scaling-stroke" />
          {g.costura.frio === 0 ? (
            <>
              <line x1={cabeca.x} y1={cabeca.y} x2={g.costura.ponta.x} y2={g.costura.ponta.y} className={estilos.feixeDoMacarico} vectorEffect="non-scaling-stroke" />
              <g transform={`translate(${g.costura.ponta.x} ${g.costura.ponta.y})`} className={estilos.solda}>
                <circle r={T * 0.1} className={estilos.arco} />
                {Array.from({ length: 9 }, (_, i) => (
                  <circle key={i} r={T * 0.028} className={estilos.faisca} style={{ '--a': `${i * 40 - 20}deg`, '--d': `${T * (0.6 + (i % 3) * 0.25)}px`, '--t': `${-i * 0.11}s` } as React.CSSProperties} />
                ))}
              </g>
            </>
          ) : null}
        </>
      ) : g.tecido ? (
        <>
          {/* as voltas de fio já deixadas em volta do corpo e a que está sendo puxada agora */}
          {Array.from({ length: g.tecido.voltas }, (_, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={r * (1.06 + i * 0.05)} className={estilos.fioTecido} vectorEffect="non-scaling-stroke" />
          ))}
          <path d={arco(d, r * (1.06 + g.tecido.voltas * 0.05), g.tecido.de, Math.max(g.tecido.de + 0.001, g.tecido.ate))} className={estilos.fioTecido} vectorEffect="non-scaling-stroke" />
        </>
      ) : g.captura ? (
        <g transform={`translate(${g.captura.erro.x} ${g.captura.erro.y})`}>
          {/* o erro: bicho vermelho que pisca; o casulo de fio cresce em volta dele e ela o leva pendurado */}
          {g.captura.levando ? <line x1={0} y1={0} x2={g.x - g.captura.erro.x} y2={g.y - g.captura.erro.y} className={estilos.fioTecido} vectorEffect="non-scaling-stroke" /> : null}
          <g className={g.captura.casulo < 1 ? estilos.bicho : undefined}>
            <circle r={T * 0.22} className={estilos.erro} />
            {g.captura.casulo < 1
              ? Array.from({ length: 6 }, (_, i) => {
                  const a = (i / 6) * Math.PI * 2 + 0.3;
                  return <line key={i} x2={Math.cos(a) * T * 0.42} y2={Math.sin(a) * T * 0.42} className={estilos.perninha} vectorEffect="non-scaling-stroke" />;
                })
              : null}
          </g>
          {g.captura.casulo > 0
            ? Array.from({ length: Math.ceil(g.captura.casulo * 6) }, (_, i) => (
                <ellipse key={i} rx={T * 0.34} ry={T * 0.2} transform={`rotate(${i * 30})`} className={estilos.casuloFio} vectorEffect="non-scaling-stroke" />
              ))
            : null}
        </g>
      ) : null}
    </g>
  );
}

/**
 * O fio de seda da aranha, do centro da estação até ela: duas fibras que se cruzam, um brilho que corre e gotas de orvalho,
 * tudo em vetor (largura fixa na tela, nítido em qualquer zoom). Vive na camada de baixo da galáxia, sob todos os corpos.
 */
function FioDeSeda({
  centro,
  controle,
  fim,
  ate,
  preso,
  px,
  fechando,
  atraso,
}: {
  centro: { x: number; y: number };
  controle: { x: number; y: number };
  fim: { x: number; y: number };
  /** até que fração do fio está esticado (a aranha vai na ponta) */
  ate: number;
  preso: boolean;
  px: number;
  fechando: boolean;
  atraso: number;
}) {
  const f = fioAte(centro, controle, fim, Math.max(0.001, ate));
  const dx = fim.x - centro.x;
  const dy = fim.y - centro.y;
  const comp = Math.hypot(dx, dy) || 1;
  // a segunda fibra: mesma curva com a barriga um pouco para o lado (cruza a primeira no meio por causa da inversão)
  const c2 = { x: controle.x - (dy / comp) * comp * 0.025, y: controle.y + (dx / comp) * comp * 0.025 };
  const f2 = fioAte(centro, c2, fim, Math.max(0.001, ate));
  const n = Math.max(2, Math.min(9, Math.round((comp * ate) / (TAMANHO_DA_ARANHA * 3.2))));
  const raio = Math.min(TAMANHO_DA_ARANHA * 0.1, Math.max(0.35, 1.3 / px));
  return (
    <g className={estilos.fioDeSeda} data-preso={preso || undefined} data-fechando={fechando || undefined} aria-hidden="true">
      <path d={f.d} className={estilos.fioBrilho} vectorEffect="non-scaling-stroke" />
      <path d={f2.d} className={estilos.fioGemeo} vectorEffect="non-scaling-stroke" />
      <path d={f.d} className={estilos.fio} vectorEffect="non-scaling-stroke" />
      <path d={f.d} className={estilos.fioLuz} style={{ animationDelay: `${atraso}s` }} vectorEffect="non-scaling-stroke" />
      {Array.from({ length: n }, (_, i) => {
        const p = pontoNoFio(centro, controle, fim, ((i + 1) / (n + 1)) * ate);
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <circle r={raio * 1.9} className={estilos.orvalhoHalo} />
            <circle r={raio} className={estilos.orvalho} />
            <circle cx={-raio * 0.3} cy={-raio * 0.3} r={raio * 0.35} className={estilos.orvalhoBrilho} />
          </g>
        );
      })}
    </g>
  );
}

const RAIOS_DA_TEIA = 16;

/** A teia da estação de perto (raios e anéis em vetor) com as vagas dos programas e um ponto por caso aberto. */
function TeiaDaEstacao({ estacao, trip }: { estacao: { x: number; y: number; tamanho: number }; trip: Tripulacao }) {
  const R = estacao.tamanho * 0.62;
  const aneis = [0.4, 0.58, 0.76, 0.92];
  const casos = trip.fora.map((a) => a.gravidade);
  const extra = Math.max(0, trip.abertos - trip.fora.length);
  return (
    <g transform={`translate(${estacao.x} ${estacao.y})`} className={estilos.teiaDaEstacao} aria-hidden="true">
      {/* a estação de perto (fábrica: berços das sete aranhas e a teia entre os braços) pela pirâmide; sem ela, a peça de sempre */}
      <PecaNoSvg id={'estacao-spider' as IdDaPeca} corpoProprio="pecas/estacao-spider-perto" x={-estacao.tamanho / 2} y={-estacao.tamanho / 2} largura={estacao.tamanho} parada />
      {/* a teia orbital: raios e, entre cada par, fios que ficam com a barriga para dentro, como seda de verdade */}
      {Array.from({ length: RAIOS_DA_TEIA }, (_, i) => {
        const a = (i / RAIOS_DA_TEIA) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * R * 0.28} y1={Math.sin(a) * R * 0.28} x2={Math.cos(a) * R} y2={Math.sin(a) * R} vectorEffect="non-scaling-stroke" />;
      })}
      {aneis.map((k, ki) => (
        <g key={k}>
          {Array.from({ length: RAIOS_DA_TEIA }, (_, i) => {
            const a0 = (i / RAIOS_DA_TEIA) * Math.PI * 2;
            const a1 = ((i + 1) / RAIOS_DA_TEIA) * Math.PI * 2;
            const meio = (a0 + a1) / 2;
            const r = R * k;
            const caida = r * Math.cos(Math.PI / RAIOS_DA_TEIA) * (0.9 - ki * 0.012);
            return (
              <path
                key={i}
                d={`M${Math.cos(a0) * r} ${Math.sin(a0) * r} Q${Math.cos(meio) * caida} ${Math.sin(meio) * caida} ${Math.cos(a1) * r} ${Math.sin(a1) * r}`}
                className={ki === aneis.length - 1 ? estilos.fioDaTeiaBrilha : undefined}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
          {ki >= aneis.length - 2
            ? Array.from({ length: RAIOS_DA_TEIA }, (_, i) => {
                const a = (i / RAIOS_DA_TEIA) * Math.PI * 2;
                return <circle key={i} cx={Math.cos(a) * R * k} cy={Math.sin(a) * R * k} r={estacao.tamanho * 0.006} className={estilos.orvalhoDaTeia} />;
              })
            : null}
        </g>
      ))}
      {[...casos, ...Array.from({ length: extra }, () => 'aviso' as const)].map((g, i, todos) => {
        const a = -Math.PI / 2 + (i / Math.max(1, todos.length)) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * R * 1.02} cy={Math.sin(a) * R * 1.02} r={estacao.tamanho * 0.016} className={estilos.casoNaTeia} data-gravidade={g} />;
      })}
    </g>
  );
}

export function AranhasDaGalaxia({
  estacao,
  trip,
  destino,
  corposDaRonda,
  rondaEm,
  apagado,
  aoAbrir,
  camadaDeBaixo = null,
}: {
  /** a camada de baixo da galáxia (sob estações, planetas e naves), onde os fios de seda são desenhados por portal */
  camadaDeBaixo?: SVGGElement | null;
  estacao: { x: number; y: number; tamanho: number };
  trip: Tripulacao;
  /** o corpo do alvo do caso na galáxia (null = o alvo não está na tela: a aranha fica na estação) */
  destino: (a: AranhaDoCaso) => DestinoDaAranha | null;
  /** os corpos que a ronda varre (planetas, estações, diretores, sede, especialistas) */
  corposDaRonda: readonly (PontoDaRonda & { r: number })[];
  /** a hora da última ronda real da VPS (`teia.ronda.em`), em ms; null = sem ronda */
  rondaEm: number | null;
  apagado: boolean;
  /** clique numa aranha: o portal para ela no mapa da /spider */
  aoAbrir: (a: AranhaDoCaso | null) => void;
}) {
  const nivel = useContext(NivelDeDetalheContexto);
  const cartaoCtx = useContext(CartaoDosCorpos);
  const px = nivel.pxPorUnidade;
  const [agora, setAgora] = useState(() => Date.now());
  const estados = useRef<Map<string, Estado>>(new Map());
  const radios = useRef<Map<string, number>>(new Map());
  const anteriores = useRef<AranhaDoCaso[]>([]);
  const camadaRef = useRef<SVGGElement>(null);
  // quais aranhas estão na tela (medido a cada 500 ms): só elas ganham o desenho inteiro e a interação animada de perto
  const naTela = useRef<Set<string>>(new Set());
  useEffect(() => {
    const medir = () => {
      const g = camadaRef.current;
      if (!g) return;
      const vistas = new Set<string>();
      const w = window.innerWidth;
      const h = window.innerHeight;
      g.querySelectorAll<SVGGElement>('[data-aranha]').forEach((el) => {
        const b = el.lastElementChild?.getBoundingClientRect();
        if (b && b.right > -80 && b.left < w + 80 && b.bottom > -80 && b.top < h + 80) vistas.add(el.dataset.aranha!);
      });
      naTela.current = vistas;
    };
    medir();
    const t = window.setInterval(medir, 500);
    return () => window.clearInterval(t);
  }, []);

  const fora = useMemo(() => trip.fora.flatMap((a) => {
    const d = destino(a);
    return d ? [{ a, d }] : [];
  }), [trip, destino]);

  // rádio: caso visto de novo pela varredura
  useEffect(() => {
    const t = Date.now();
    for (const id of casosRenovados(anteriores.current, trip.fora)) radios.current.set(id, t);
    anteriores.current = trip.fora;
  }, [trip]);

  const lista = useMemo(() => {
    const novo = fasesDasAranhas(fora, estados.current, agora);
    estados.current = novo;
    return [...novo.values()];
  }, [fora, agora]);
  const leques = useMemo(() => lequesNoCorpo(lista.map((e) => ({ id: e.a.id, d: e.d }))), [lista]);

  // a Ronda só é desenhada com a ligação real dela (a última ronda da VPS e o agente spider-vps)
  const ligacaoDaRonda = trip.programas.ronda;
  const rondaViva = !!ligacaoDaRonda && rondaEm !== null && agora - rondaEm < RONDA_VALE_MS && !trip.fora.some((a) => a.modulo === 'ronda');
  const ordem = useMemo(() => ordemDaRonda(corposDaRonda, estacao), [corposDaRonda, estacao]);

  const tamanhoNaTela = TAMANHO_DA_ARANHA * px;
  const perto = tamanhoNaTela >= 14;
  const comPeca = tamanhoNaTela >= 22;
  const estacaoDePerto = estacao.tamanho * px >= 220;

  // relógio: liso (rAF, ~15 qps) enquanto alguém desce, sobe, recebe rádio ou, de perto, age no corpo; senão 4 qps
  const movendo = lista.some((e) => e.fase !== 'agindo') || (perto && lista.some((e) => naTela.current.has(e.a.id))) || [...radios.current.values()].some((t) => agora - t < DURACAO_DO_RADIO);
  useEffect(() => {
    let id = 0;
    let ultimo = 0;
    if (movendo) {
      const passo = (t: number) => {
        if (t - ultimo > 66) {
          ultimo = t;
          setAgora(Date.now());
        }
        id = requestAnimationFrame(passo);
      };
      id = requestAnimationFrame(passo);
      // reserva: sem quadros (aba ou painel escondido), a fase anda do mesmo jeito
      const reserva = window.setInterval(() => setAgora(Date.now()), 400);
      return () => {
        cancelAnimationFrame(id);
        window.clearInterval(reserva);
      };
    }
    const iv = window.setInterval(() => setAgora(Date.now()), 250);
    return () => window.clearInterval(iv);
  }, [movendo]);

  // os fios de seda (vão para a camada de baixo) montados junto com as aranhas
  const fios: React.ReactNode[] = [];
  const centro = { x: estacao.x, y: estacao.y };
  const raioDaCasa = estacao.tamanho * 0.3;

  const desenhaAranha = (e: Estado) => {
    // o fio nasce no centro da estação; a aranha anda nele a partir da borda, do lado do alvo
    const b = centro;
    const pouso = pontoDePouso(b, e.d, leques.get(e.a.id) ?? 0);
    const c = controleDoFio(b, pouso);
    const t0 = inicioNoFio(b, pouso, raioDaCasa);
    const k = e.fase === 'agindo' ? 1 : Math.min(1, (agora - e.desde) / (e.fase === 'descendo' ? DURACAO_DA_DESCIDA : DURACAO_DA_SUBIDA));
    const t = e.fase === 'descendo' ? t0 + (1 - t0) * suave(k) : e.fase === 'subindo' ? t0 + (1 - t0) * (1 - suave(k)) : 1;
    // agindo: o gesto no corpo (ela anda, solda, tece ou caça nele) e o fio segue preso nela
    const base = Math.atan2(pouso.y - e.d.y, pouso.x - e.d.x);
    const detalhe = perto && naTela.current.has(e.a.id);
    const g = e.fase === 'agindo' && detalhe ? gestoNoCorpo(e.a.acao, e.d, base, (agora - e.desde) / 1000, (hash(e.a.id) % 100) / 16) : null;
    const f = g ? fioAte(b, controleDoFio(b, g), g, 1) : fioAte(b, c, pouso, Math.max(0.001, t));
    const longe = e.fase === 'agindo' && !g;
    const tamanho = (e.a.gravidade === 'alerta' ? TAMANHO_DA_ARANHA_EM_ALERTA : TAMANHO_DA_ARANHA) * (e.d.escala ?? 1);
    const cor = COR_DA_ACAO[e.a.acao];
    const ang = g ? g.ang : e.fase === 'subindo' ? f.ang + Math.PI : f.ang;
    const cabeca = { x: f.p.x + Math.cos(ang) * tamanho * 0.5, y: f.p.y + Math.sin(ang) * tamanho * 0.5 };
    const radio = radios.current.get(e.a.id);
    const kr = radio !== undefined ? (agora - radio) / DURACAO_DO_RADIO : 2;
    const pulso = kr >= 0 && kr < 1 ? pontoNoFio(b, c, pouso, t0 + kr * (t - t0)) : null;
    const quem = MODULOS.find((m) => m.id === e.a.modulo)!;
    const onde = e.d.nome;
    // o fio inteiro vai por baixo dos corpos; só um rabo curto fica por cima, preso na aranha
    const fim = g ?? pouso;
    const ctrl = g ? controleDoFio(b, g) : c;
    fios.push(
      <g key={`fio-${e.a.id}`}>
        <FioDeSeda centro={b} controle={ctrl} fim={fim} ate={g ? 1 : Math.max(0.001, t)} preso={e.a.gravidade === 'alerta'} px={px} fechando={e.fase === 'subindo'} atraso={-(hash(e.a.id) % 40) / 10} />
        {pulso ? (
          <g transform={`translate(${pulso.x} ${pulso.y})`}>
            <circle r={Math.max(2, 4 / px)} className={estilos.radioHalo} />
            <circle r={Math.max(1, 1.6 / px)} className={estilos.radio} />
          </g>
        ) : null}
      </g>,
    );
    const compFio = Math.hypot(fim.x - b.x, fim.y - b.y) || 1;
    const tAtual = g ? 1 : Math.max(0.001, t);
    const rabo = pontoNoFio(b, ctrl, fim, Math.max(0, tAtual - (tamanho * 2.4) / compFio));
    return (
      <g
        key={e.a.id}
        data-aranha={e.a.id}
        aria-label={`Aranha do Spider (${quem.nome}) ${e.fase === 'subindo' ? 'voltando: o caso fechou' : `${VERBO_DA_ACAO[e.a.acao]} em ${onde}`}. ${e.a.detalhe || e.a.check}. ${e.a.porque}`}
        {...eventosDoCartao(cartaoCtx, cartaoDaAranha(e.a, onde, e.fase))}
        className={estilos.daCaso}
        data-fase={e.fase}
        data-gravidade={e.a.gravidade}
        role="button"
        tabIndex={0}
        onClick={(ev) => {
          ev.stopPropagation();
          aoAbrir(e.a);
        }}
        onKeyDown={(ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            aoAbrir(e.a);
          }
        }}
      >
        <line x1={rabo.x} y1={rabo.y} x2={f.p.x} y2={f.p.y} className={estilos.fio} vectorEffect="non-scaling-stroke" />
        {g ? <InteracaoNoCorpo g={g} d={e.d} cor={cor} perto={perto} cabeca={cabeca} /> : longe ? <circle cx={f.p.x} cy={f.p.y} r={tamanho} className={estilos.luz} style={{ '--cor': cor } as React.CSSProperties} /> : null}
        {detalhe ? (
          <Aranha x={f.p.x} y={f.p.y} ang={ang} tamanho={tamanho} pose={g ? g.pose : 'andando'} modulo={e.a.modulo} comPeca={comPeca} pendurada={e.fase !== 'agindo'} />
        ) : (
          <circle cx={f.p.x} cy={f.p.y} r={Math.max(tamanho * 0.4, 2.6 / px)} className={estilos.pontoDeLonge} style={{ '--cor': cor } as React.CSSProperties} />
        )}
        <circle cx={f.p.x} cy={f.p.y} r={Math.max(tamanho, nivel.raioDeToque)} fill="transparent" />
      </g>
    );
  };

  // a Ronda: volta de varredura pelos corpos, no ritmo da última ronda real
  let ronda: React.ReactNode = null;
  const passo = rondaViva ? passoDaRonda(ordem, rondaEm, agora) : null;
  if (passo && ligacaoDaRonda) {
    const b = centro;
    // anda nos primeiros 35% do trecho e inspeciona o corpo no resto
    const k = suave(Math.min(1, passo.k / 0.35));
    const de = pontoDePouso(b, passo.de);
    const para = pontoDePouso(b, passo.para);
    const p = { x: de.x + (para.x - de.x) * k, y: de.y + (para.y - de.y) * k };
    const inspecionando = passo.k >= 0.35;
    const corpo = { x: passo.para.x, y: passo.para.y, r: passo.para.r, nome: passo.para.id };
    const gr = inspecionando ? gestoNoCorpo('inspecionar', corpo, Math.atan2(para.y - corpo.y, para.x - corpo.x), (passo.k - 0.35) * 10) : null;
    const pr = gr ?? p;
    fios.push(
      <g key="fio-ronda" className={estilos.fioDaRondaSeda}>
        <FioDeSeda centro={b} controle={controleDoFio(b, pr)} fim={pr} ate={1} preso={false} px={px} fechando={false} atraso={-1.3} />
      </g>,
    );
    const angR = gr ? gr.ang : Math.atan2(para.y - de.y, para.x - de.x);
    ronda = (
      <g
        className={estilos.ronda}
        onClick={() => aoAbrir(null)}
        tabIndex={0}
        aria-label={`Aranha do Spider (Ronda): volta de varredura pelos corpos, no ritmo da última ronda real da VPS. Agora em ${passo.para.id}.`}
        {...eventosDoCartao(cartaoCtx, {
          chave: 'aranha:ronda',
          icone: <SpiderIcone tamanho={16} />,
          nome: 'Aranha do Spider · Ronda',
          subtitulo: 'Especialista · volta de varredura',
          estado: { rotulo: inspecionando ? 'inspecionando' : 'andando para o próximo corpo', status: 'busy' },
          agora: [`Varrendo ${passo.para.id}`],
          ultimo: { texto: ligacaoDaRonda.logs[0].texto, quando: ligacaoDaRonda.logs[0].em },
          porque: 'A ronda da VPS roda a cada 5 min; a volta passa por todos os corpos em ordem horária em volta da estação, no ritmo da última ronda real.',
          linhas: [
            ['Volta', `${passo.volta + 1}ª desde a última ronda`],
            ['Conexão', `${ligacaoDaRonda.conexao.rotulo}${ligacaoDaRonda.conexao.estado ? ` (${ligacaoDaRonda.conexao.estado})` : ''} · ${ligacaoDaRonda.conexao.porque}`],
            ['Próximo passo', ligacaoDaRonda.proximo],
          ],
          dica: 'Clique: abre o Spider no mapa',
        })}
      >
        {gr ? <InteracaoNoCorpo g={gr} d={corpo} cor="#a5d6ff" perto={perto} cabeca={{ x: pr.x + Math.cos(angR) * TAMANHO_DA_ARANHA * 0.5, y: pr.y + Math.sin(angR) * TAMANHO_DA_ARANHA * 0.5 }} /> : null}
        {perto ? (
          <Aranha x={pr.x} y={pr.y} ang={angR} tamanho={TAMANHO_DA_ARANHA} pose={gr ? gr.pose : 'andando'} modulo="ronda" comPeca={comPeca} pendurada={!gr} />
        ) : (
          <circle cx={pr.x} cy={pr.y} r={Math.max(TAMANHO_DA_ARANHA * 0.4, 2.6 / px)} className={estilos.pontoDeLonge} style={{ '--cor': '#a5d6ff' } as React.CSSProperties} />
        )}
      </g>
    );
  }

  // em casa: os programas sem caso fora, tecendo no braço deles (só de perto da estação)
  const emCasa = estacaoDePerto
    ? trip.ociosos
        .filter((m) => !(m === 'ronda' && passo))
        .map((m) => {
          const b = bracoDoModulo(estacao, m);
          return (
            <g
              key={`casa-${m}`}
              className={estilos.emCasa}
              tabIndex={0}
              aria-label={`Aranha do Spider (${MODULOS.find((x) => x.id === m)!.nome}) na estação, tecendo: ${MODULOS.find((x) => x.id === m)!.faz}`}
              {...eventosDoCartao(cartaoCtx, {
                chave: `aranha:casa:${m}`,
                icone: <SpiderIcone tamanho={16} />,
                nome: `Aranha do Spider · ${MODULOS.find((x) => x.id === m)!.nome}`,
                subtitulo: 'Especialista · em casa',
                estado: { rotulo: 'tecendo na estação', status: 'idle' },
                agora: null,
                ultimo: trip.programas[m] ? { texto: trip.programas[m]!.logs[0].texto, quando: trip.programas[m]!.logs[0].em } : null,
                porque: `Nenhum caso aberto deste programa: fica no braço dele na estação. ${MODULOS.find((x) => x.id === m)!.faz}.`,
                linhas: trip.programas[m]
                  ? [
                      ['Conexão', `${trip.programas[m]!.conexao.rotulo}${trip.programas[m]!.conexao.estado ? ` (${trip.programas[m]!.conexao.estado})` : ''} · ${trip.programas[m]!.conexao.porque}`],
                      ['Próximo passo', trip.programas[m]!.proximo],
                    ]
                  : [],
              })}
            >
              <Aranha x={b.x} y={b.y} ang={b.ang} tamanho={TAMANHO_DA_ARANHA * 0.8} pose="tecendo-em-casa" modulo={m} comPeca={comPeca} />
            </g>
          );
        })
    : null;

  const aranhas = lista.map(desenhaAranha);
  return (
    <>
      {camadaDeBaixo ? createPortal(<g className={`${estilos.camadaDosFios} ${apagado ? estilos.apagada : ''}`}>{fios}</g>, camadaDeBaixo) : null}
      <g ref={camadaRef} className={`${estilos.camada} ${apagado ? estilos.apagada : ''}`} data-aranhas={lista.length}>
        {estacaoDePerto ? <TeiaDaEstacao estacao={estacao} trip={trip} /> : null}
        {ronda}
        {aranhas}
        {emCasa}
      </g>
    </>
  );
}

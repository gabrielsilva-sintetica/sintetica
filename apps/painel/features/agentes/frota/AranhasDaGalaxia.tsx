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
// Sem texto fixo: o <title> diz quem é, o que faz e por quê. Critério e porquê em POSICOES.md ("Aranhas do Spider").
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { NivelDeDetalheContexto, PecaNoSvg } from '../../../components/pecas/PecaVisual';
import type { IdDaPeca } from '../../../components/pecas/catalogo';
import { casosRenovados, MODULOS, VERBO_DA_ACAO, type AcaoDaAranha, type AranhaDoCaso, type ModuloDoSpider, type Tripulacao } from '../../spider/aranhas/casos';
import { ordemDaRonda, passoDaRonda, type PontoDaRonda } from '../../spider/aranhas/ronda';
import estilos from './aranhas.module.css';

/** Onde a aranha age: o ponto do corpo (mundo), o raio dele e o nome (para o title). */
export interface DestinoDaAranha {
  x: number;
  y: number;
  r: number;
  nome: string;
}

/** Medidas de desenho (não vêm de dado): descida e subida pelo fio, pulso de rádio, tamanho no mundo. */
export const DURACAO_DA_DESCIDA = 3600;
export const DURACAO_DA_SUBIDA = 3600;
const DURACAO_DO_RADIO = 2400;
/** Corpo da aranha em unidades do mundo: menor que o drone do worker (16), o cruzador do gerente (20-26) e a indústria (28). */
export const TAMANHO_DA_ARANHA = 13;
const TAMANHO_DA_ARANHA_EM_ALERTA = 16;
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
  const r = estacao.tamanho * 0.46;
  return { x: estacao.x + Math.cos(ang) * r, y: estacao.y + Math.sin(ang) * r, ang };
}

/** O ponto onde a aranha se prende no corpo: na borda dele virada para a estação (ela desce do lado de onde vem o fio). */
export function pontoDePouso(de: { x: number; y: number }, d: { x: number; y: number; r: number }): { x: number; y: number } {
  const dx = de.x - d.x;
  const dy = de.y - d.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: d.x + (dx / len) * d.r * 0.8, y: d.y + (dy / len) * d.r * 0.8 };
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

/** As pernas (8), em vetor, na pose da ação: andando no fio, inspecionando (dianteiras erguidas), soldando, tecendo, capturando. */
function Pernas({ pose, cor }: { pose: AcaoDaAranha | 'andando' | 'tecendo-em-casa'; cor: string }) {
  const lados = [-1, 1];
  const pares = [
    { a: -62, b: -30, l: 0.62 },
    { a: -22, b: 4, l: 0.7 },
    { a: 22, b: 40, l: 0.68 },
    { a: 62, b: 82, l: 0.6 },
  ];
  return (
    <g className={estilos.pernas} data-pose={pose} stroke={cor} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {lados.map((s) =>
        pares.map((p, i) => {
          const ergue = (pose === 'inspecionar' || pose === 'capturar') && i === 0 ? -26 : 0;
          const a1 = ((p.a + ergue) * Math.PI) / 180;
          const a2 = ((p.b + ergue) * Math.PI) / 180;
          const joelho = { x: Math.sin(a1) * 0.36 * s, y: -Math.cos(a1) * 0.36 };
          const pe = { x: joelho.x + Math.sin(a2) * p.l * 0.55 * s, y: joelho.y - Math.cos(a2) * p.l * 0.55 };
          return <path key={`${s}${i}`} d={`M0 0 L${joelho.x} ${joelho.y - 0.12} L${pe.x} ${pe.y}`} className={estilos.perna} style={{ '--i': i, '--s': s } as React.CSSProperties} />;
        }),
      )}
    </g>
  );
}

/** Uma aranha: pernas em vetor + corpo pela peça (vista de cima), virada para `ang` (radianos; 0 = direita). */
function Aranha({ x, y, ang, tamanho, pose, cor, comPeca }: { x: number; y: number; ang: number; tamanho: number; pose: AcaoDaAranha | 'andando' | 'tecendo-em-casa'; cor: string; comPeca: boolean }) {
  const giro = (ang * 180) / Math.PI + 90;
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${tamanho})`} className={estilos.aranha} data-pose={pose}>
      <Pernas pose={pose} cor={cor} />
      {comPeca ? (
        <PecaNoSvg id={'aranha-topo' as IdDaPeca} x={-0.36} y={-0.5} largura={0.72} altura={1} className={estilos.corpoDaAranha} parada />
      ) : (
        <>
          <ellipse cy={0.18} rx={0.24} ry={0.3} className={estilos.abdomen} />
          <ellipse cy={-0.16} rx={0.17} ry={0.17} className={estilos.torax} />
        </>
      )}
      <circle cy={0.2} r={0.07} fill={cor} className={estilos.nucleo} />
    </g>
  );
}

/** A ação no ponto do corpo (de longe só a luz; de perto o gesto inteiro). */
function AcaoNoCorpo({ acao, x, y, r, perto }: { acao: AcaoDaAranha; x: number; y: number; r: number; perto: boolean }) {
  const cor = COR_DA_ACAO[acao];
  return (
    <g transform={`translate(${x} ${y})`} className={estilos.acao} data-acao={acao} style={{ '--cor': cor } as React.CSSProperties}>
      <circle r={r * 1.6} className={estilos.luz} />
      {!perto ? null : acao === 'inspecionar' ? (
        <>
          <circle r={r * 1.1} className={estilos.varredura} pathLength={1} />
          <circle r={r * 1.55} className={`${estilos.varredura} ${estilos.contra}`} pathLength={1} />
        </>
      ) : acao === 'tecer' ? (
        <g className={estilos.teia}>
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return <line key={i} x2={Math.cos(a) * r * 1.5} y2={Math.sin(a) * r * 1.5} vectorEffect="non-scaling-stroke" />;
          })}
          <path d={espiral(r * 1.5, 3.2)} className={estilos.espiral} pathLength={1} vectorEffect="non-scaling-stroke" />
        </g>
      ) : acao === 'capturar' ? (
        <g className={estilos.casulo}>
          <circle r={r * 0.3} className={estilos.erro} />
          {Array.from({ length: 5 }, (_, i) => (
            <ellipse key={i} rx={r * 0.75} ry={r * 0.32} transform={`rotate(${i * 36})`} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      ) : (
        <g className={estilos.solda}>
          <circle r={r * 0.35} className={estilos.arco} />
          {Array.from({ length: 7 }, (_, i) => (
            <circle key={i} r={r * 0.09} className={estilos.faisca} style={{ '--a': `${i * 51}deg`, '--d': `${r * 1.4}px`, '--t': `${-i * 0.13}s` } as React.CSSProperties} />
          ))}
        </g>
      )}
    </g>
  );
}

function espiral(R: number, voltas: number): string {
  const pts: string[] = [];
  for (let i = 0; i <= 90; i++) {
    const k = i / 90;
    const a = k * voltas * Math.PI * 2;
    const r = R * (1 - k * 0.85);
    pts.push(`${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`);
  }
  return pts.join(' ');
}

/** A teia da estação de perto (raios e anéis em vetor) com as vagas dos programas e um ponto por caso aberto. */
function TeiaDaEstacao({ estacao, trip }: { estacao: { x: number; y: number; tamanho: number }; trip: Tripulacao }) {
  const R = estacao.tamanho * 0.62;
  const aneis = [0.45, 0.68, 0.86, 1];
  const casos = trip.fora.map((a) => a.gravidade);
  const extra = Math.max(0, trip.abertos - trip.fora.length);
  return (
    <g transform={`translate(${estacao.x} ${estacao.y})`} className={estilos.teiaDaEstacao} aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * R * 0.3} y1={Math.sin(a) * R * 0.3} x2={Math.cos(a) * R} y2={Math.sin(a) * R} vectorEffect="non-scaling-stroke" />;
      })}
      {aneis.map((k) => (
        <circle key={k} r={R * k} vectorEffect="non-scaling-stroke" />
      ))}
      {[...casos, ...Array.from({ length: extra }, () => 'aviso' as const)].map((g, i, todos) => {
        const a = -Math.PI / 2 + (i / Math.max(1, todos.length)) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * R * 0.86} cy={Math.sin(a) * R * 0.86} r={estacao.tamanho * 0.025} className={estilos.casoNaTeia} data-gravidade={g} />;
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
}: {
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
  const px = nivel.pxPorUnidade;
  const [agora, setAgora] = useState(() => Date.now());
  const estados = useRef<Map<string, Estado>>(new Map());
  const radios = useRef<Map<string, number>>(new Map());
  const anteriores = useRef<AranhaDoCaso[]>([]);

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

  const rondaViva = rondaEm !== null && agora - rondaEm < RONDA_VALE_MS && !trip.fora.some((a) => a.modulo === 'ronda');
  const ordem = useMemo(() => ordemDaRonda(corposDaRonda, estacao), [corposDaRonda, estacao]);

  // relógio: liso (rAF, ~20 qps) enquanto alguém desce, sobe ou recebe rádio; senão 4 qps (a ronda anda com transição CSS)
  const movendo = lista.some((e) => e.fase !== 'agindo') || [...radios.current.values()].some((t) => agora - t < DURACAO_DO_RADIO);
  useEffect(() => {
    let id = 0;
    let ultimo = 0;
    if (movendo) {
      const passo = (t: number) => {
        if (t - ultimo > 50) {
          ultimo = t;
          setAgora(Date.now());
        }
        id = requestAnimationFrame(passo);
      };
      id = requestAnimationFrame(passo);
      return () => cancelAnimationFrame(id);
    }
    const iv = window.setInterval(() => setAgora(Date.now()), 250);
    return () => window.clearInterval(iv);
  }, [movendo]);

  const tamanhoNaTela = TAMANHO_DA_ARANHA * px;
  const perto = tamanhoNaTela >= 18;
  const comPeca = tamanhoNaTela >= 26;
  const estacaoDePerto = estacao.tamanho * px >= 220;

  const desenhaAranha = (e: Estado) => {
    const b = bracoDoModulo(estacao, e.a.modulo);
    const pouso = pontoDePouso(b, e.d);
    const c = controleDoFio(b, pouso);
    const k = e.fase === 'agindo' ? 1 : Math.min(1, (agora - e.desde) / (e.fase === 'descendo' ? DURACAO_DA_DESCIDA : DURACAO_DA_SUBIDA));
    const t = e.fase === 'descendo' ? suave(k) : e.fase === 'subindo' ? 1 - suave(k) : 1;
    const f = fioAte(b, c, pouso, Math.max(0.001, t));
    const tamanho = e.a.gravidade === 'alerta' ? TAMANHO_DA_ARANHA_EM_ALERTA : TAMANHO_DA_ARANHA;
    const cor = COR_DA_ACAO[e.a.acao];
    const radio = radios.current.get(e.a.id);
    const kr = radio !== undefined ? (agora - radio) / DURACAO_DO_RADIO : 2;
    const pulso = kr >= 0 && kr < 1 ? fioAte(b, c, pouso, kr * t).p : null;
    const quem = MODULOS.find((m) => m.id === e.a.modulo)!;
    const onde = e.d.nome;
    return (
      <g
        key={e.a.id}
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
        <title>{`Aranha do Spider (${quem.nome}) ${e.fase === 'subindo' ? 'voltando: o caso fechou' : `${VERBO_DA_ACAO[e.a.acao]} em ${onde}`}\n${e.a.detalhe || e.a.check}\n${e.a.porque}`}</title>
        <path d={f.d} className={estilos.fioBrilho} vectorEffect="non-scaling-stroke" />
        <path d={f.d} className={estilos.fio} vectorEffect="non-scaling-stroke" />
        {pulso ? <circle cx={pulso.x} cy={pulso.y} r={Math.max(2.2, 5 / px)} className={estilos.radio} /> : null}
        {e.fase === 'agindo' ? <AcaoNoCorpo acao={e.a.acao} x={pouso.x} y={pouso.y} r={tamanho * 0.9} perto={perto} /> : null}
        {perto ? (
          <Aranha x={f.p.x} y={f.p.y} ang={e.fase === 'agindo' ? Math.atan2(e.d.y - pouso.y, e.d.x - pouso.x) : e.fase === 'subindo' ? f.ang + Math.PI : f.ang} tamanho={tamanho} pose={e.fase === 'agindo' ? e.a.acao : 'andando'} cor={cor} comPeca={comPeca} />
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
  if (passo) {
    const b = bracoDoModulo(estacao, 'ronda');
    // anda nos primeiros 35% do trecho e inspeciona o corpo no resto
    const k = suave(Math.min(1, passo.k / 0.35));
    const de = pontoDePouso(b, passo.de);
    const para = pontoDePouso(b, passo.para);
    const p = { x: de.x + (para.x - de.x) * k, y: de.y + (para.y - de.y) * k };
    const c = controleDoFio(b, p);
    const f = fioAte(b, c, p, 1);
    const inspecionando = passo.k >= 0.35;
    ronda = (
      <g className={estilos.ronda} onClick={() => aoAbrir(null)}>
        <title>{`Aranha do Spider (Ronda): volta de varredura pelos corpos, no ritmo da última ronda real da VPS. Agora em ${passo.para.id}.`}</title>
        <path d={f.d} className={estilos.fioDaRonda} vectorEffect="non-scaling-stroke" />
        {inspecionando ? <AcaoNoCorpo acao="inspecionar" x={para.x} y={para.y} r={TAMANHO_DA_ARANHA * 0.8} perto={perto} /> : null}
        {perto ? (
          <Aranha x={p.x} y={p.y} ang={inspecionando ? Math.atan2(passo.para.y - para.y, passo.para.x - para.x) : Math.atan2(para.y - de.y, para.x - de.x)} tamanho={TAMANHO_DA_ARANHA} pose={inspecionando ? 'inspecionar' : 'andando'} cor="#a5d6ff" comPeca={comPeca} />
        ) : (
          <circle cx={p.x} cy={p.y} r={Math.max(TAMANHO_DA_ARANHA * 0.4, 2.6 / px)} className={estilos.pontoDeLonge} style={{ '--cor': '#a5d6ff' } as React.CSSProperties} />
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
            <g key={`casa-${m}`} className={estilos.emCasa}>
              <title>{`Aranha do Spider (${MODULOS.find((x) => x.id === m)!.nome}) na estação, tecendo: ${MODULOS.find((x) => x.id === m)!.faz}`}</title>
              <Aranha x={b.x} y={b.y} ang={b.ang} tamanho={TAMANHO_DA_ARANHA * 0.8} pose="tecendo-em-casa" cor="#eaf3ff" comPeca={comPeca} />
            </g>
          );
        })
    : null;

  return (
    <g className={`${estilos.camada} ${apagado ? estilos.apagada : ''}`} data-aranhas={lista.length}>
      {estacaoDePerto ? <TeiaDaEstacao estacao={estacao} trip={trip} /> : null}
      {ronda}
      {lista.map(desenhaAranha)}
      {emCasa}
    </g>
  );
}

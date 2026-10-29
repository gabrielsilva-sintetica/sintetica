'use client';

// Constelação da frota: o Vega no centro; no primeiro anel, os 4 bots centrais da seção "Painel de Controle VEGA" (e o
// Grok antigo); no segundo, os bots de tarefa; em volta de cada bot, os agentes que ele opera. Cada estrela é um botão:
// abre o Vega focado naquele agente. O filtro de projeto deixa só as estrelas daquele projeto (e os centrais).
import React, { useMemo, useState } from 'react';
import { Seletor } from '@painel/ui';
import { VegaMarca } from '@painel/vega';
import { NOME_DO_PAPEL, NOME_DO_STATUS, NOME_DO_TIPO, ehBot, ehCentral, type AgenteDaFrota, type Frota } from './frota-api';
import { LogoDoAgente } from '../../../components/vega/LogoDoAgente';
import { abrirConversaCom } from './FrotaPorProjeto';
import estilos from './frota.module.css';

const L = 900;
const A = 620;
const CX = L / 2;
const CY = A / 2;
const R1 = 150;
const R2 = 262;

interface Estrela {
  a: AgenteDaFrota;
  x: number;
  y: number;
  r: number;
  pai: { x: number; y: number } | null;
  anel: 'central' | 'tarefa' | 'satelite';
}

/** Posições determinísticas (mesma frota, mesmo desenho). Exportada para teste. */
export function posicionar(agentes: AgenteDaFrota[]): Estrela[] {
  const centrais = agentes.filter((a) => ehBot(a) && (ehCentral(a) || a.papel === 'legacy'));
  const tarefas = agentes.filter((a) => ehBot(a) && !ehCentral(a) && a.papel !== 'legacy');
  const saida: Estrela[] = [];
  const lugar = new Map<string, { x: number; y: number; angulo: number }>();
  centrais.forEach((a, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(centrais.length, 1);
    const x = CX + R1 * Math.cos(ang);
    const y = CY + R1 * Math.sin(ang) * 0.82;
    lugar.set(a.slug, { x, y, angulo: ang });
    saida.push({ a, x, y, r: 26, pai: { x: CX, y: CY }, anel: 'central' });
  });
  const giver = centrais.find((a) => a.papel === 'task_giver');
  tarefas.forEach((a, i) => {
    const ang = -Math.PI / 2 + Math.PI / Math.max(tarefas.length, 1) + (i * 2 * Math.PI) / Math.max(tarefas.length, 1);
    const x = CX + R2 * Math.cos(ang);
    const y = CY + R2 * Math.sin(ang) * 0.78;
    lugar.set(a.slug, { x, y, angulo: ang });
    const g = giver ? lugar.get(giver.slug) : undefined;
    saida.push({ a, x, y, r: 20, pai: g ? { x: g.x, y: g.y } : { x: CX, y: CY }, anel: 'tarefa' });
  });
  const porPai = new Map<string, AgenteDaFrota[]>();
  for (const a of agentes) {
    if (ehBot(a) || a.tipo === 'panel_agent' || !a.pai || !lugar.has(a.pai.slug)) continue;
    porPai.set(a.pai.slug, [...(porPai.get(a.pai.slug) ?? []), a]);
  }
  for (const [paiSlug, filhos] of porPai) {
    const p = lugar.get(paiSlug)!;
    // quanto mais satélites, maior o raio e mais aberto o leque (os nomes não se encostam)
    const raio = Math.min(124, 66 + filhos.length * 9);
    const leque = Math.min(Math.PI * 1.5, 0.62 * Math.max(filhos.length - 1, 1));
    filhos.forEach((a, i) => {
      // os satélites abrem para fora do centro, num leque
      const ang = p.angulo - leque / 2 + (filhos.length === 1 ? leque / 2 : (i * leque) / (filhos.length - 1));
      saida.push({ a, x: p.x + raio * Math.cos(ang), y: p.y + raio * Math.sin(ang), r: 14, pai: { x: p.x, y: p.y }, anel: 'satelite' });
    });
  }
  return saida;
}

/** Nome na estrela: o nome real do chat ou da tarefa, cortado para caber (o inteiro fica no título). */
function rotuloCurto(a: AgenteDaFrota, max: number): string {
  return a.nome.length > max ? `${a.nome.slice(0, max - 1).trimEnd()}…` : a.nome;
}

export function ConstelacaoDaFrota({ frota }: { frota: Frota }) {
  const [projeto, setProjeto] = useState('todos');
  const visiveis = useMemo(() => {
    if (projeto === 'todos') return frota.agentes;
    return frota.agentes.filter((a) => (ehBot(a) && (ehCentral(a) || a.papel === 'legacy')) || a.projeto?.slug === projeto);
  }, [frota, projeto]);
  const estrelas = useMemo(() => posicionar(visiveis), [visiveis]);
  const projetosComAgente = frota.projetos.filter((p) => frota.agentes.some((a) => a.projeto?.slug === p.slug));

  return (
    <div className={estilos.constelacao}>
      <div className={estilos.barraDaConstelacao}>
        <span className={estilos.rotulo}>Constelação da frota</span>
        <Seletor
          rotulo="Projeto da constelação"
          variante="filtro"
          valor={projeto}
          aoMudar={setProjeto}
          opcoes={[{ valor: 'todos', rotulo: 'Todos os projetos' }, ...projetosComAgente.map((p) => ({ valor: p.slug, rotulo: p.nome }))]}
        />
      </div>
      <div className={estilos.ceu}>
        <svg viewBox={`0 0 ${L} ${A}`} className={estilos.svg} role="group" aria-label="Constelação dos agentes da frota do Grok">
          <defs>
            <radialGradient id="frota-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(168,85,247,0.35)" />
              <stop offset="100%" stopColor="rgba(168,85,247,0)" />
            </radialGradient>
          </defs>
          <ellipse cx={CX} cy={CY} rx={R1} ry={R1 * 0.82} className={estilos.orbita} />
          <ellipse cx={CX} cy={CY} rx={R2} ry={R2 * 0.78} className={`${estilos.orbita} ${estilos.orbitaFora}`} />
          {estrelas.map((e) =>
            e.pai ? (
              <line
                key={`l-${e.a.slug}`}
                x1={e.pai.x}
                y1={e.pai.y}
                x2={e.x}
                y2={e.y}
                className={estilos.traco}
                data-anel={e.anel}
                data-status={e.a.status}
              />
            ) : null,
          )}
          <circle cx={CX} cy={CY} r={70} fill="url(#frota-halo)" />
          {estrelas.map((e, i) => (
            <g
              key={e.a.slug}
              className={estilos.estrela}
              data-anel={e.anel}
              data-status={e.a.status}
              transform={`translate(${e.x} ${e.y})`}
              style={{ animationDelay: `${120 + i * 45}ms` }}
              role="button"
              tabIndex={0}
              aria-label={`${e.a.nome}, ${NOME_DO_STATUS[e.a.status]}. Abrir conversa do Vega com ele`}
              onClick={() => abrirConversaCom(e.a, frota)}
              onKeyDown={(ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                  ev.preventDefault();
                  abrirConversaCom(e.a, frota);
                }
              }}
            >
              <title>
                {[e.a.nome, e.a.papel && e.a.papel !== 'hosted' ? NOME_DO_PAPEL[e.a.papel] : NOME_DO_TIPO[e.a.tipo], e.a.projeto?.nome, NOME_DO_STATUS[e.a.status]]
                  .filter(Boolean)
                  .join(' · ')}
              </title>
              {e.a.status === 'busy' ? <circle r={e.r + 7} className={estilos.pulso} /> : null}
              <circle r={e.r} className={estilos.corpo} />
              <foreignObject x={-e.r * 0.6} y={-e.r * 0.6} width={e.r * 1.2} height={e.r * 1.2} pointerEvents="none">
                <span className={estilos.iconeNaEstrela}>
                  <LogoDoAgente tipo={e.a.tipo} provedor={e.a.provedor} tamanho={Math.round(e.r * 1.2)} />
                </span>
              </foreignObject>
              <text y={e.r + 15} className={estilos.nomeDaEstrela} data-anel={e.anel}>
                {rotuloCurto(e.a, e.anel === 'satelite' ? 18 : 26)}
              </text>
            </g>
          ))}
        </svg>
        <div className={estilos.nucleo} aria-hidden="true">
          <VegaMarca modo="monograma" tamanho={64} decorativo />
        </div>
      </div>
      <p className={estilos.legenda}>
        Clique em qualquer estrela: o Vega abre uma conversa com aquele agente e leva o que você pedir pelo Grok Bot que o hospeda.
      </p>
    </div>
  );
}

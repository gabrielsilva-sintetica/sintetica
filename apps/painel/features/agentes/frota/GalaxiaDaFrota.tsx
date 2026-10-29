'use client';

// Galáxia da frota (D1c): o sol no centro é o cérebro do painel (clique abre o Vega); os bots centrais são estações de
// batalha com a logo do Grok no prato (o Grok antigo, menor e apagado); as estações de comando do Vega mandam naves
// para os planetas; cada planeta é um projeto, com os bots de tarefa como estações espaciais e os agentes como luas
// que giram em volta, cada uma com a logo da ferramenta. Clique em qualquer estação, lua ou bot abre o Vega focado
// nele. Peças geradas no GPT (public/painel/galaxia, README lá). Movimento reduzido: tudo parado, sem naves.
import React, { useMemo, useState } from 'react';
import { VegaMarca } from '@painel/vega';
import { abrirVega } from '../../../lib/foco-do-vega';
import { tocarSom } from '../../../lib/sons';
import { LogoDoAgente } from '../../../components/vega/LogoDoAgente';
import { NOME_DO_PAPEL, NOME_DO_STATUS, NOME_DO_TIPO, type AgenteDaFrota, type Frota } from './frota-api';
import { abrirConversaCom } from './FrotaPorProjeto';
import { ALTURA, CX, CY, LARGURA, montarGalaxia, type Lua, type Planeta } from './galaxia';
import estilos from './galaxia.module.css';

const PECA = (nome: string) => `/painel/galaxia/${nome}.webp`;

function rotulo(a: AgenteDaFrota): string {
  return [a.nome, a.papel && a.papel !== 'hosted' ? NOME_DO_PAPEL[a.papel] : NOME_DO_TIPO[a.tipo], a.projeto?.nome, NOME_DO_STATUS[a.status]]
    .filter(Boolean)
    .join(' · ');
}

function curto(t: string, max: number): string {
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** Um corpo clicável (estação, lua, bot): abre o Vega focado no agente. */
function Alvo({ a, frota, children, className }: { a: AgenteDaFrota; frota: Frota; children: React.ReactNode; className?: string }) {
  const abrir = () => abrirConversaCom(a, frota);
  return (
    <g
      className={`${estilos.alvo} ${className ?? ''}`}
      data-status={a.status}
      role="button"
      tabIndex={0}
      aria-label={`${rotulo(a)}. Abrir conversa do Vega com ele`}
      onClick={abrir}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          abrir();
        }
      }}
    >
      <title>{rotulo(a)}</title>
      {children}
    </g>
  );
}

/** Luas e estações em órbita de um corpo (o grupo gira; o conteúdo gira ao contrário para a logo ficar em pé). */
function Orbitas({ luas, frota }: { luas: Lua[]; frota: Frota }) {
  const raios = [...new Set(luas.map((l) => l.orbita))];
  return (
    <>
      {raios.map((r) => (
        <circle key={`o-${r}`} r={r} className={estilos.trilhaDaLua} />
      ))}
      {luas.map((l) => (
        <g key={l.a.slug} transform={`rotate(${l.angulo})`}>
          <g className={estilos.gira} style={{ animationDuration: `${l.volta}s` }}>
            <g transform={`translate(${l.orbita} 0) rotate(${-l.angulo})`}>
              <g className={estilos.giraAoContrario} style={{ animationDuration: `${l.volta}s` }}>
                <Alvo a={l.a} frota={frota} className={l.tipo === 'estacao' ? estilos.estacao : estilos.lua}>
                  {l.a.status === 'busy' ? <circle r={l.tamanho / 2 + 5} className={estilos.pulso} /> : null}
                  <image
                    href={PECA(l.tipo === 'estacao' ? 'estacao' : 'lua')}
                    x={-l.tamanho / 2}
                    y={-l.tamanho / 2}
                    width={l.tamanho}
                    height={l.tamanho}
                    className={estilos.sprite}
                  />
                  <foreignObject x={-7} y={-7} width={14} height={14} pointerEvents="none">
                    <span className={estilos.logoNaLua}>
                      <LogoDoAgente tipo={l.a.tipo} provedor={l.a.provedor} tamanho={l.tipo === 'estacao' ? 12 : 11} />
                    </span>
                  </foreignObject>
                  <text y={l.tamanho / 2 + 11} className={l.tipo === 'estacao' ? estilos.nomeDaEstacao : estilos.nomeDaLua}>
                    {curto(l.a.nome, 22)}
                  </text>
                </Alvo>
              </g>
            </g>
          </g>
        </g>
      ))}
    </>
  );
}

function PlanetaDoProjeto({ p, frota, foco, aoFocar }: { p: Planeta; frota: Frota; foco: string | null; aoFocar: (c: string | null) => void }) {
  const apagado = foco !== null && foco !== p.chave;
  return (
    <g transform={`translate(${p.x} ${p.y})`} className={`${estilos.planeta} ${apagado ? estilos.apagado : ''} ${p.vazio ? estilos.vazio : ''}`} data-ativo={p.ativo}>
      <g
        className={estilos.corpoDoPlaneta}
        role="button"
        tabIndex={0}
        aria-label={`Planeta ${p.nome}: ${p.luas.length} agentes. ${foco === p.chave ? 'Mostrar todos' : 'Focar'}`}
        onClick={() => aoFocar(foco === p.chave ? null : p.chave)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            aoFocar(foco === p.chave ? null : p.chave);
          }
        }}
      >
        <title>{p.vazio ? `${p.nome} · ainda sem agente` : `${p.nome} · ${p.luas.length} agentes`}</title>
        {p.ativo ? <circle r={p.tamanho / 2 + 10} className={estilos.halo} /> : null}
        <image href={PECA(`planeta-${p.variacao}`)} x={-p.tamanho / 2} y={-p.tamanho / 2} width={p.tamanho} height={p.tamanho} />
      </g>
      <Orbitas luas={p.luas} frota={frota} />
      <text y={p.tamanho / 2 + (p.luas.length ? 58 : 18)} className={estilos.nomeDoPlaneta}>
        {curto(p.nome, 24)}
      </text>
    </g>
  );
}

export function GalaxiaDaFrota({ frota }: { frota: Frota }) {
  const sistemas = useMemo(() => montarGalaxia(frota), [frota]);
  const [indice, setIndice] = useState(0);
  const [foco, setFoco] = useState<string | null>(null);
  const s = sistemas[Math.min(indice, sistemas.length - 1)]!;
  const planetaPorChave = new Map(s.planetas.map((p) => [p.chave, p]));

  return (
    <div className={estilos.galaxia}>
      <div className={estilos.barra}>
        <span className={estilos.rotulo}>{s.nome}</span>
        {sistemas.length > 1 ? (
          <div className="s-segmento" role="group" aria-label="Sistemas solares">
            {sistemas.map((x, i) => (
              <button key={x.nome} type="button" aria-pressed={i === indice} onClick={() => setIndice(i)}>
                {x.nome}
              </button>
            ))}
          </div>
        ) : null}
        {foco ? (
          <button type="button" className={estilos.limpar} onClick={() => setFoco(null)}>
            Ver todos os planetas
          </button>
        ) : null}
      </div>

      <div className={estilos.ceu}>
        <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} className={estilos.svg} role="group" aria-label="Galáxia dos agentes da Sintetica">
          <defs>
            <radialGradient id="galaxia-coroa" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(216,180,254,0.55)" />
              <stop offset="55%" stopColor="rgba(124,58,237,0.18)" />
              <stop offset="100%" stopColor="rgba(124,58,237,0)" />
            </radialGradient>
          </defs>

          <ellipse cx={CX} cy={CY} rx={172} ry={172 * 0.8} className={estilos.orbita} />
          <ellipse cx={CX} cy={CY} rx={395} ry={285} className={`${estilos.orbita} ${estilos.orbitaDosPlanetas}`} />

          {/* rotas das estações do Vega até os planetas, com as naves */}
          {s.estacoes.flatMap((e) =>
            e.destinos.map((d, i) => {
              const p = planetaPorChave.get(d);
              if (!p) return null;
              const mx = (e.x + p.x) / 2 + (p.y - e.y) * 0.18;
              const my = (e.y + p.y) / 2 - (p.x - e.x) * 0.18;
              const caminho = `M ${e.x} ${e.y} Q ${mx} ${my} ${p.x} ${p.y}`;
              return (
                <g key={`${e.id}-${d}`} className={`${estilos.rota} ${p.ativo ? estilos.rotaAtiva : ''}`}>
                  <path d={caminho} />
                  <image href={PECA('nave')} x={-9} y={-9} width={18} height={18} className={estilos.nave}>
                    <animateMotion dur={`${p.ativo ? 5 : 11}s`} begin={`${i * 1.7}s`} repeatCount="indefinite" path={caminho} rotate="auto" />
                  </image>
                </g>
              );
            }),
          )}

          {/* sol: o cérebro do painel */}
          <circle cx={CX} cy={CY} r={150} fill="url(#galaxia-coroa)" className={estilos.coroa} />
          <g
            className={estilos.sol}
            role="button"
            tabIndex={0}
            aria-label="Vega, o cérebro do painel. Abrir conversa"
            onClick={() => {
              tocarSom('abrir');
              abrirVega();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                abrirVega();
              }
            }}
          >
            <title>Vega · cérebro do painel</title>
            <image href={PECA('sol')} x={CX - 95} y={CY - 95} width={190} height={190} className={estilos.giraDevagar} />
          </g>

          {/* estações de comando do Vega */}
          {s.estacoes.map((e) => (
            <g key={e.id} transform={`translate(${e.x} ${e.y})`} className={estilos.estacaoDoVega}>
              <title>Estação de comando do Vega</title>
              <image href={PECA('estacao-vega')} x={-46} y={-46} width={92} height={92} className={estilos.giraMuitoDevagar} />
              <foreignObject x={-11} y={-11} width={22} height={22} pointerEvents="none">
                <span className={estilos.vegaNaEstacao}>
                  <VegaMarca modo="monograma" tamanho={20} decorativo brilho={false} />
                </span>
              </foreignObject>
            </g>
          ))}

          {/* bots centrais: estações de batalha com a logo do Grok no prato */}
          {s.comandos.map((c) => (
            <g key={c.a.slug} transform={`translate(${c.x} ${c.y})`} className={c.antigo ? estilos.antigo : undefined}>
              <line x1={0} y1={0} x2={CX - c.x} y2={CY - c.y} className={estilos.feixe} data-status={c.a.status} />
              <Orbitas luas={c.luas} frota={frota} />
              <Alvo a={c.a} frota={frota} className={estilos.comando}>
                {c.a.status === 'busy' || c.a.status === 'online' ? <circle r={c.tamanho / 2 + 6} className={estilos.pulso} /> : null}
                <image href={PECA('estacao-de-batalha')} x={-c.tamanho / 2} y={-c.tamanho / 2} width={c.tamanho} height={c.tamanho} className={estilos.sprite} />
                {/* o prato fica no quadrante de cima à esquerda da estação */}
                <foreignObject x={-c.tamanho * 0.25} y={-c.tamanho * 0.33} width={c.tamanho * 0.26} height={c.tamanho * 0.26} pointerEvents="none">
                  <span className={estilos.logoNoPrato}>
                    <LogoDoAgente tipo="grok_bot" tamanho={Math.round(c.tamanho * 0.17)} />
                  </span>
                </foreignObject>
                <text y={c.tamanho / 2 + 16} className={estilos.nomeDoComando}>
                  {c.a.nome}
                </text>
              </Alvo>
            </g>
          ))}

          {s.planetas.map((p) => (
            <PlanetaDoProjeto key={p.chave} p={p} frota={frota} foco={foco} aoFocar={setFoco} />
          ))}
        </svg>
        <div className={estilos.nucleo} aria-hidden="true">
          <VegaMarca modo="monograma" tamanho={44} decorativo />
        </div>
      </div>
      <p className={estilos.legenda}>
        O sol é o Vega. As estações de batalha são os bots centrais do Grok; cada planeta é um projeto, com os bots da tarefa
        (estações) e os agentes (luas). Clique em qualquer um para falar com ele pelo Vega; clique num planeta para focar.
      </p>
    </div>
  );
}

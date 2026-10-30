'use client';

// Galáxia da frota (D1b / D1c): o sol no centro é o cérebro do painel (clique abre o Vega); os bots centrais são estações
// de batalha com a logo do Grok no prato (vídeo em loop nas 4 ativas; a do Grok antigo aposentada, sem loop); as estações
// de comando do Vega mandam naves vivas para os planetas; cada planeta é um projeto, com bots de tarefa como estações espaciais
// e agentes como luas em órbita com a logo da ferramenta.
// Tópicos G1-G8: vídeos Veo/Gemini leves com screen blend, zoom e arraste suaves, painel lateral do planeta focado, cartão flutuante e mapa de sistemas.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Minus, Plus, RotateCcw } from 'lucide-react';
import { VegaMarca } from '@painel/vega';
import { abrirVega } from '../../../lib/foco-do-vega';
import { tocarSom } from '../../../lib/sons';
import { LogoDoAgente } from '../../../components/vega/LogoDoAgente';
import { NOME_DO_PAPEL, NOME_DO_STATUS, NOME_DO_TIPO, type AgenteDaFrota, type Frota } from './frota-api';
import { abrirConversaCom } from './FrotaPorProjeto';
import { ALTURA, CX, CY, LARGURA, montarGalaxia, type Lua, type Planeta } from './galaxia';
import { CartaoFlutuante } from './CartaoFlutuante';
import { PainelLateralDoProjeto } from './PainelLateralDoProjeto';
import { MapaDeSistemas } from './MapaDeSistemas';
import estilos from './galaxia.module.css';

const PECA = (nome: string) => `/painel/galaxia/${nome}.webp`;
const VIDEO_LOOP = (nome: string, ext: 'webm' | 'mp4') => `/painel/galaxia/${nome}-loop.${ext}`;
const POSTER = (nome: string) => `/painel/galaxia/${nome}-poster.webp`;

function rotulo(a: AgenteDaFrota): string {
  return [a.nome, a.papel && a.papel !== 'hosted' ? NOME_DO_PAPEL[a.papel] : NOME_DO_TIPO[a.tipo], a.projeto?.nome, NOME_DO_STATUS[a.status]]
    .filter(Boolean)
    .join(' · ');
}

function curto(t: string, max: number): string {
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** Um corpo clicável (estação, lua, bot): abre o Vega focado no agente. */
function Alvo({
  a,
  frota,
  children,
  className,
  aoSobrevoar,
  aoSair,
}: {
  a: AgenteDaFrota;
  frota: Frota;
  children: React.ReactNode;
  className?: string;
  aoSobrevoar?: (e: React.MouseEvent) => void;
  aoSair?: () => void;
}) {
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
      onMouseEnter={aoSobrevoar}
      onMouseMove={aoSobrevoar}
      onMouseLeave={aoSair}
      onFocus={(e) => {
        const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
        aoSobrevoar?.({ clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 } as unknown as React.MouseEvent);
      }}
      onBlur={aoSair}
    >
      <title>{rotulo(a)}</title>
      {children}
    </g>
  );
}

/** Luas e estações em órbita de um corpo (o grupo gira; o conteúdo gira ao contrário para a logo ficar em pé). */
function Orbitas({
  luas,
  frota,
  aoSobrevoarAgente,
  aoSairAgente,
}: {
  luas: Lua[];
  frota: Frota;
  aoSobrevoarAgente: (a: AgenteDaFrota, e: React.MouseEvent) => void;
  aoSairAgente: () => void;
}) {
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
                <Alvo
                  a={l.a}
                  frota={frota}
                  className={l.tipo === 'estacao' ? estilos.estacao : estilos.lua}
                  aoSobrevoar={(e) => aoSobrevoarAgente(l.a, e)}
                  aoSair={aoSairAgente}
                >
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

function PlanetaDoProjeto({
  p,
  frota,
  foco,
  aoFocar,
  aoSobrevoarAgente,
  aoSairAgente,
}: {
  p: Planeta;
  frota: Frota;
  foco: string | null;
  aoFocar: (c: string | null) => void;
  aoSobrevoarAgente: (a: AgenteDaFrota, e: React.MouseEvent) => void;
  aoSairAgente: () => void;
}) {
  const apagado = foco !== null && foco !== p.chave;
  const focado = foco === p.chave;

  return (
    <g
      transform={`translate(${p.x} ${p.y})`}
      className={`${estilos.planeta} ${apagado ? estilos.apagado : ''} ${focado ? estilos.focado : ''} ${p.vazio ? estilos.vazio : ''}`}
      data-ativo={p.ativo}
    >
      <g
        className={estilos.corpoDoPlaneta}
        role="button"
        tabIndex={0}
        aria-label={`Planeta ${p.nome}: ${p.luas.length} agentes. ${foco === p.chave ? 'Mostrar todos' : 'Focar projeto'}`}
        onClick={() => aoFocar(foco === p.chave ? null : p.chave)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            aoFocar(foco === p.chave ? null : p.chave);
          }
        }}
      >
        <title>{p.vazio ? `${p.nome} · ainda sem agente` : `${p.nome} · ${p.luas.length} agentes`}</title>
        {p.ativo || focado ? <circle r={p.tamanho / 2 + 10} className={estilos.halo} /> : null}
        <image href={PECA(`planeta-${p.variacao}`)} x={-p.tamanho / 2} y={-p.tamanho / 2} width={p.tamanho} height={p.tamanho} />
      </g>
      <Orbitas luas={p.luas} frota={frota} aoSobrevoarAgente={aoSobrevoarAgente} aoSairAgente={aoSairAgente} />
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
  const [modoMapa, setModoMapa] = useState(false);

  // G5: Zoom e arraste
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [animando, setAnimando] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const arrasteInicio = useRef<{ x: number; y: number } | null>(null);
  const toqueDistancia = useRef<number | null>(null);

  // G6: Cartão flutuante
  const [cartaoAtivo, setCartaoAtivo] = useState<{ a: AgenteDaFrota; pos: { x: number; y: number } } | null>(null);

  // G1-G3: Detecção de visibilidade e movimento reduzido para vídeos
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [reduzido, setReduzido] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduzido(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduzido(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (!containerRef.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            videoRefs.current.forEach((v) => {
              if (v && !reduzido) v.play().catch(() => {});
            });
          } else {
            videoRefs.current.forEach((v) => v?.pause());
          }
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [reduzido]);

  const registrarVideo = useCallback((el: HTMLVideoElement | null) => {
    if (el && !videoRefs.current.includes(el)) {
      videoRefs.current.push(el);
    }
  }, []);

  const s = sistemas[Math.min(indice, sistemas.length - 1)]!;
  const planetaPorChave = useMemo(() => new Map(s.planetas.map((p) => [p.chave, p])), [s.planetas]);
  const planetaFocado = foco ? planetaPorChave.get(foco) ?? null : null;

  // Zoom no planeta focado (G5)
  const focarPlaneta = useCallback(
    (chave: string | null) => {
      setFoco(chave);
      setCartaoAtivo(null);
      setAnimando(true);
      if (!chave) {
        setPan({ x: 0, y: 0 });
        setZoom(1);
      } else {
        const p = planetaPorChave.get(chave);
        if (p) {
          // Centraliza a câmera no planeta focado
          const targetScale = 1.6;
          const targetX = (CX - p.x) * targetScale;
          const targetY = (CY - p.y) * targetScale;
          setPan({ x: targetX, y: targetY });
          setZoom(targetScale);
        }
      }
      setTimeout(() => setAnimando(false), 500);
    },
    [planetaPorChave]
  );

  const ajustarZoom = useCallback((fator: number) => {
    setAnimando(true);
    setZoom((z) => Math.min(2.5, Math.max(0.6, z * fator)));
    setTimeout(() => setAnimando(false), 300);
  }, []);

  const resetarVisao = useCallback(() => {
    setAnimando(true);
    setFoco(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setTimeout(() => setAnimando(false), 450);
  }, []);

  // Handlers de arraste (mouse e touch)
  const onMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, [role="button"], a')) return;
    setArrastando(true);
    arrasteInicio.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!arrastando || !arrasteInicio.current) return;
    setPan({
      x: e.clientX - arrasteInicio.current.x,
      y: e.clientY - arrasteInicio.current.y,
    });
  };

  const onMouseUp = () => {
    setArrastando(false);
    arrasteInicio.current = null;
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const fator = e.deltaY < 0 ? 1.08 : 0.92;
    setZoom((z) => Math.min(2.5, Math.max(0.6, z * fator)));
  };

  // Touch pan e pinch-to-zoom (G8)
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const t = e.touches[0]!;
      arrasteInicio.current = { x: t.clientX - pan.x, y: t.clientY - pan.y };
      setArrastando(true);
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0]!;
      const t2 = e.touches[1]!;
      toqueDistancia.current = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && arrastando && arrasteInicio.current) {
      const t = e.touches[0]!;
      setPan({
        x: t.clientX - arrasteInicio.current.x,
        y: t.clientY - arrasteInicio.current.y,
      });
    } else if (e.touches.length === 2 && toqueDistancia.current) {
      const t1 = e.touches[0]!;
      const t2 = e.touches[1]!;
      const novaDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const fator = novaDist / toqueDistancia.current;
      setZoom((z) => Math.min(2.5, Math.max(0.6, z * (fator > 1 ? 1.03 : 0.97))));
      toqueDistancia.current = novaDist;
    }
  };

  const onTouchEnd = () => {
    setArrastando(false);
    arrasteInicio.current = null;
    toqueDistancia.current = null;
  };

  // Hover do cartão flutuante (G6)
  const aoSobrevoarAgente = useCallback((a: AgenteDaFrota, e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setCartaoAtivo({
      a,
      pos: { x: e.clientX - rect.left, y: e.clientY - rect.top },
    });
  }, []);

  const aoSairAgente = useCallback(() => {
    setCartaoAtivo(null);
  }, []);

  // Se o usuário alternou para o Mapa de Sistemas (G7)
  if (modoMapa) {
    return (
      <div className={estilos.galaxia}>
        <MapaDeSistemas
          sistemas={sistemas}
          aoEscolherSistema={(idx) => {
            setIndice(idx);
            setModoMapa(false);
            resetarVisao();
          }}
          aoFechar={() => setModoMapa(false)}
        />
      </div>
    );
  }

  return (
    <div className={estilos.galaxia} ref={containerRef}>
      {/* Barra de controle */}
      <div className={estilos.barra}>
        <div className={estilos.barraEsq}>
          <span className={estilos.rotulo}>{s.nome}</span>
          {sistemas.length > 1 ? (
            <div className="s-segmento" role="group" aria-label="Sistemas solares">
              {sistemas.map((x, i) => (
                <button
                  key={x.nome}
                  type="button"
                  aria-pressed={i === indice}
                  onClick={() => {
                    setIndice(i);
                    resetarVisao();
                  }}
                >
                  {x.nome}
                </button>
              ))}
            </div>
          ) : null}
          {foco ? (
            <button type="button" className={estilos.limpar} onClick={() => focarPlaneta(null)}>
              Ver todos os planetas
            </button>
          ) : null}
        </div>

        <div className={estilos.barraDir}>
          {sistemas.length > 1 ? (
            <button
              type="button"
              className={estilos.botaoMapa}
              onClick={() => setModoMapa(true)}
              aria-label="Abrir mapa de sistemas estelares"
              title="Abrir mapa estelar da galáxia"
            >
              <Compass size={13} /> Mapa Estelar
            </button>
          ) : null}

          {/* Controles de Zoom e Pan */}
          <div className={estilos.controlesNavegacao} role="toolbar" aria-label="Controles de navegação da galáxia">
            <button
              type="button"
              className={estilos.botaoControle}
              onClick={() => ajustarZoom(1.2)}
              aria-label="Aumentar zoom"
              title="Aumentar zoom (+)"
            >
              <Plus size={14} />
            </button>
            <button
              type="button"
              className={estilos.botaoControle}
              onClick={() => ajustarZoom(0.83)}
              aria-label="Diminuir zoom"
              title="Diminuir zoom (−)"
            >
              <Minus size={14} />
            </button>
            <button
              type="button"
              className={estilos.botaoControle}
              onClick={resetarVisao}
              aria-label="Resetar visão da galáxia"
              title="Centralizar e resetar visão"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Viewport do espaço com zoom e arraste */}
      <div
        className={`${estilos.ceu} ${arrastando ? estilos.arrastando : ''}`}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onWheel={onWheel}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <svg
          viewBox={`0 0 ${LARGURA} ${ALTURA}`}
          className={estilos.svg}
          role="group"
          aria-label="Galáxia dos agentes da Sintetica"
        >
          <defs>
            <radialGradient id="galaxia-coroa" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(216,180,254,0.65)" />
              <stop offset="55%" stopColor="rgba(124,58,237,0.22)" />
              <stop offset="100%" stopColor="rgba(124,58,237,0)" />
            </radialGradient>
          </defs>

          {/* Grupo transformado para zoom e pan */}
          <g
            className={estilos.camadaCorpos}
            transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}
            style={{
              transformOrigin: `${CX}px ${CY}px`,
              transition: animando ? 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
            }}
          >
            <ellipse cx={CX} cy={CY} rx={172} ry={172 * 0.8} className={estilos.orbita} />
            <ellipse cx={CX} cy={CY} rx={395} ry={285} className={`${estilos.orbita} ${estilos.orbitaDosPlanetas}`} />

            {/* Rotas das estações do Vega até os planetas, com as naves (G4) */}
            {s.estacoes.flatMap((e) =>
              e.destinos.map((d, i) => {
                const p = planetaPorChave.get(d);
                if (!p) return null;
                const mx = (e.x + p.x) / 2 + (p.y - e.y) * 0.18;
                const my = (e.y + p.y) / 2 - (p.x - e.x) * 0.18;
                const caminho = `M ${e.x} ${e.y} Q ${mx} ${my} ${p.x} ${p.y}`;
                const tamanhosNave = [16, 20, 24];
                const tamNave = tamanhosNave[i % 3]!;

                return (
                  <g key={`${e.id}-${d}`} className={`${estilos.rota} ${p.ativo ? estilos.rotaAtiva : ''}`}>
                    <path d={caminho} />
                    <g className={estilos.naveGrupo}>
                      <animateMotion
                        dur={`${p.ativo ? 5 : 10}s`}
                        begin={`${i * 1.5}s`}
                        repeatCount="indefinite"
                        path={caminho}
                        rotate="auto"
                      />
                      {/* Chama de propulsão ionizada no motor traseiro */}
                      <polygon
                        points={`-${tamNave * 0.55},-2.5 -${tamNave * 1.05},0 -${tamNave * 0.55},2.5`}
                        className={estilos.chamaPropulsao}
                      />
                      <image
                        href={PECA('nave')}
                        x={-tamNave / 2}
                        y={-tamNave / 2}
                        width={tamNave}
                        height={tamNave}
                        className={estilos.naveSprite}
                      />
                    </g>
                  </g>
                );
              })
            )}

            {/* Sol: o cérebro do painel com loop de vídeo Veo (G1) */}
            <circle cx={CX} cy={CY} r={155} fill="url(#galaxia-coroa)" className={estilos.coroa} />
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
              <foreignObject x={CX - 95} y={CY - 95} width={190} height={190} pointerEvents="none">
                <div className={estilos.videoContainer}>
                  {reduzido ? (
                    <img
                      src={POSTER('sol')}
                      alt="Sol Vega"
                      className={`${estilos.videoLoop} ${estilos.giraDevagar}`}
                    />
                  ) : (
                    <video
                      ref={registrarVideo}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      poster={POSTER('sol')}
                      className={estilos.videoLoop}
                    >
                      <source src={VIDEO_LOOP('sol', 'webm')} type="video/webm" />
                      <source src={VIDEO_LOOP('sol', 'mp4')} type="video/mp4" />
                    </video>
                  )}
                </div>
              </foreignObject>
            </g>

            {/* Estações de comando do Vega com loop de vídeo (G3) */}
            {s.estacoes.map((e) => (
              <g key={e.id} transform={`translate(${e.x} ${e.y})`} className={estilos.estacaoDoVega}>
                <title>Estação de comando do Vega</title>
                <foreignObject x={-46} y={-46} width={92} height={92} pointerEvents="none">
                  <div className={estilos.videoContainer}>
                    {reduzido ? (
                      <img
                        src={POSTER('estacao-vega')}
                        alt="Estação Vega"
                        className={estilos.videoLoop}
                      />
                    ) : (
                      <video
                        ref={registrarVideo}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                        poster={POSTER('estacao-vega')}
                        className={estilos.videoLoop}
                      >
                        <source src={VIDEO_LOOP('estacao-vega', 'webm')} type="video/webm" />
                        <source src={VIDEO_LOOP('estacao-vega', 'mp4')} type="video/mp4" />
                      </video>
                    )}
                  </div>
                </foreignObject>
                <foreignObject x={-11} y={-11} width={22} height={22} pointerEvents="none">
                  <span className={estilos.vegaNaEstacao}>
                    <VegaMarca modo="monograma" tamanho={20} decorativo brilho={false} />
                  </span>
                </foreignObject>
              </g>
            ))}

            {/* Bots centrais: estações de batalha com a logo do Grok no prato (G2) */}
            {s.comandos.map((c) => (
              <g key={c.a.slug} transform={`translate(${c.x} ${c.y})`} className={c.antigo ? estilos.antigo : undefined}>
                <line x1={0} y1={0} x2={CX - c.x} y2={CY - c.y} className={estilos.feixe} data-status={c.a.status} />
                <Orbitas
                  luas={c.luas}
                  frota={frota}
                  aoSobrevoarAgente={aoSobrevoarAgente}
                  aoSairAgente={aoSairAgente}
                />
                <Alvo
                  a={c.a}
                  frota={frota}
                  className={estilos.comando}
                  aoSobrevoar={(e) => aoSobrevoarAgente(c.a, e)}
                  aoSair={aoSairAgente}
                >
                  {c.a.status === 'busy' || c.a.status === 'online' ? (
                    <circle r={c.tamanho / 2 + 6} className={estilos.pulso} />
                  ) : null}

                  {c.antigo || reduzido ? (
                    <image
                      href={PECA('estacao-de-batalha')}
                      x={-c.tamanho / 2}
                      y={-c.tamanho / 2}
                      width={c.tamanho}
                      height={c.tamanho}
                      className={estilos.sprite}
                    />
                  ) : (
                    <foreignObject
                      x={-c.tamanho / 2}
                      y={-c.tamanho / 2}
                      width={c.tamanho}
                      height={c.tamanho}
                      pointerEvents="none"
                    >
                      <div className={estilos.videoContainer}>
                        <video
                          ref={registrarVideo}
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload="auto"
                          poster={POSTER('estacao-de-batalha')}
                          className={estilos.videoLoop}
                        >
                          <source src={VIDEO_LOOP('estacao-de-batalha', 'webm')} type="video/webm" />
                          <source src={VIDEO_LOOP('estacao-de-batalha', 'mp4')} type="video/mp4" />
                        </video>
                      </div>
                    </foreignObject>
                  )}

                  {/* O prato fica no quadrante de cima à esquerda da estação */}
                  <foreignObject
                    x={-c.tamanho * 0.25}
                    y={-c.tamanho * 0.33}
                    width={c.tamanho * 0.26}
                    height={c.tamanho * 0.26}
                    pointerEvents="none"
                  >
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

            {/* Planetas dos projetos */}
            {s.planetas.map((p) => (
              <PlanetaDoProjeto
                key={p.chave}
                p={p}
                frota={frota}
                foco={foco}
                aoFocar={focarPlaneta}
                aoSobrevoarAgente={aoSobrevoarAgente}
                aoSairAgente={aoSairAgente}
              />
            ))}
          </g>
        </svg>

        {/* Monograma central flutuante sobre o sol */}
        <div className={estilos.nucleo} aria-hidden="true">
          <VegaMarca modo="monograma" tamanho={44} decorativo />
        </div>

        {/* G5: Painel lateral quando um planeta está focado */}
        {planetaFocado ? (
          <PainelLateralDoProjeto
            planeta={planetaFocado}
            frota={frota}
            aoFechar={() => focarPlaneta(null)}
          />
        ) : null}

        {/* G6: Cartão flutuante ao passar o mouse numa lua ou estação */}
        {cartaoAtivo ? (
          <CartaoFlutuante
            agente={cartaoAtivo.a}
            posicao={cartaoAtivo.pos}
            containerRef={containerRef}
          />
        ) : null}
      </div>

      <p className={estilos.legenda}>
        O sol é o Vega. As estações de batalha são os bots centrais do Grok; cada planeta é um projeto, com os bots da tarefa
        (estações) e os agentes (luas). Use a roda ou pinça para zoom, arraste para explorar o espaço. Clique em qualquer um
        para falar com ele pelo Vega; clique num planeta para focar.
      </p>
    </div>
  );
}

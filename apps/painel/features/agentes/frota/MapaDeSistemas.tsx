'use client';

// G7: Mapa de sistemas estelares (visão galáxia inteira).
// Quando houver 2 ou mais sistemas solares, exibe a constelação completa de sistemas com suas estrelas e planetas,
// permitindo entrar em qualquer sistema com um toque.
import React from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { VegaMarca } from '@painel/vega';
import { ALTURA, CX, CY, LARGURA, type Sistema } from './galaxia';
import estilos from './galaxia.module.css';

export function MapaDeSistemas({
  sistemas,
  aoEscolherSistema,
  aoFechar,
}: {
  sistemas: Sistema[];
  aoEscolherSistema: (indice: number) => void;
  aoFechar: () => void;
}) {
  // Posições harmoniosas para os sistemas no mapa da galáxia (1000x720)
  const posicoes = React.useMemo(() => {
    const total = sistemas.length;
    return sistemas.map((s, i) => {
      if (i === 0) {
        // Sistema principal levemente deslocado à esquerda ou centro
        return { x: CX - 120, y: CY - 30, r: 42 };
      }
      const ang = ((i - 1) * (2 * Math.PI / Math.max(total - 1, 1))) - Math.PI / 4;
      const dist = 260 + (i % 2) * 50;
      return {
        x: CX + dist * Math.cos(ang),
        y: CY + dist * Math.sin(ang) * 0.75,
        r: 34,
      };
    });
  }, [sistemas]);

  return (
    <div className={estilos.mapaSistemas}>
      <div className={estilos.mapaBarra}>
        <div className={estilos.mapaTituloArea}>
          <Compass size={16} className={estilos.mapaIcone} />
          <span className={estilos.mapaTitulo}>Mapa Estelar da Frota</span>
          <span className={estilos.mapaSubtitulo}>
            {sistemas.length} sistemas solares na galáxia
          </span>
        </div>
        <button
          type="button"
          className={estilos.mapaVoltar}
          onClick={aoFechar}
        >
          <ArrowLeft size={14} style={{ marginRight: '6px' }} />
          Voltar ao Sistema
        </button>
      </div>

      <div className={estilos.mapaCeu}>
        <svg
          viewBox={`0 0 ${LARGURA} ${ALTURA}`}
          className={estilos.mapaSvg}
          role="group"
          aria-label="Mapa de sistemas solares"
        >
          <defs>
            <radialGradient id="estrela-coroa-mapa" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(216,180,254,0.7)" />
              <stop offset="45%" stopColor="rgba(168,85,247,0.3)" />
              <stop offset="100%" stopColor="rgba(124,58,237,0)" />
            </radialGradient>
          </defs>

          {/* Linhas de conexão interestelar da constelação */}
          {posicoes.map((p, i) => {
            if (i === 0) return null;
            const p0 = posicoes[0]!;
            return (
              <line
                key={`rota-${i}`}
                x1={p0.x}
                y1={p0.y}
                x2={p.x}
                y2={p.y}
                className={estilos.mapaLinhaConstelacao}
              />
            );
          })}

          {/* Nós dos sistemas estelares */}
          {sistemas.map((sis, i) => {
            const pos = posicoes[i]!;
            const totalAgentes = sis.planetas.reduce((acc, p) => acc + p.luas.length, 0);
            const totalPlanetas = sis.planetas.length;

            return (
              <g
                key={sis.nome}
                transform={`translate(${pos.x} ${pos.y})`}
                className={estilos.mapaEstrelaGrupo}
                role="button"
                tabIndex={0}
                aria-label={`Entrar no ${sis.nome}. ${totalPlanetas} planetas, ${totalAgentes} agentes`}
                onClick={() => aoEscolherSistema(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    aoEscolherSistema(i);
                  }
                }}
              >
                {/* Coroa estelar */}
                <circle r={pos.r * 1.8} fill="url(#estrela-coroa-mapa)" className={estilos.mapaCoroa} />
                <circle r={pos.r} className={estilos.mapaEstrelaNucleo} />

                {/* Miniaturas de planetas orbitando a estrela */}
                {sis.planetas.slice(0, 6).map((_, pi) => {
                  const pAng = (pi * (360 / Math.min(sis.planetas.length, 6))) * (Math.PI / 180);
                  const pDist = pos.r + 14 + (pi % 2) * 6;
                  return (
                    <circle
                      key={`mini-${pi}`}
                      cx={pDist * Math.cos(pAng)}
                      cy={pDist * Math.sin(pAng) * 0.75}
                      r={3}
                      className={estilos.mapaPlanetaMini}
                    />
                  );
                })}

                {/* Monograma Vega no sistema principal */}
                {i === 0 ? (
                  <foreignObject x={-14} y={-14} width={28} height={28} pointerEvents="none">
                    <span className={estilos.mapaVegaLogo}>
                      <VegaMarca modo="monograma" tamanho={24} decorativo brilho={false} />
                    </span>
                  </foreignObject>
                ) : (
                  <circle r={pos.r * 0.4} className={estilos.mapaEstrelaCentro} />
                )}

                {/* Rótulo do sistema */}
                <text y={pos.r + 28} className={estilos.mapaNomeSistema}>
                  {sis.nome}
                </text>
                <text y={pos.r + 44} className={estilos.mapaDadosSistema}>
                  {totalPlanetas} {totalPlanetas === 1 ? 'planeta' : 'planetas'} · {totalAgentes} {totalAgentes === 1 ? 'agente' : 'agentes'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

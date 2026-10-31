'use client';

// VegaMapaA2A: Mapa vivo das conexões reais do A2A (Contrato 10 §4, Plano Mestre §2).
// Vega (Fly, 3 camadas) ↔ API (Rust) ↔ Supabase (Postgres+Vault) ↔ Grok Bot (chão) ↔ Ferramentas (Claude, Antigravity, Cursor, Colab, GPT, Sim, Shell).
// Destinos: GitHub e Drive.
// Hover/foco destaca o trilho; clique abre gaveta; versão celular em lista vertical; tabela acessível completa.

import React, { useCallback, useState } from 'react';
import { CORES } from './geometria';
import { useMovimentoReduzido } from './movimento';
import type { EstadoDeProgresso } from './tipos';
import { DADOS_DEMO_NOS, type NoA2A, type EventoHistorico } from './mapa-dados';

export type { NoA2A, EventoHistorico };
export { DADOS_DEMO_NOS };

export interface VegaMapaA2AProps {
  nos?: readonly NoA2A[];
  className?: string;
  fundoDecorativo?: React.ReactNode;
}

export const VegaMapaA2A: React.FC<VegaMapaA2AProps> = ({ nos = DADOS_DEMO_NOS, className, fundoDecorativo }) => {
  const [noHover, setNoHover] = useState<string | null>(null);
  const [noSelecionado, setNoSelecionado] = useState<NoA2A | null>(null);
  const [modoAcessivel, setModoAcessivel] = useState(false);
  // celular: o diagrama é mais largo que a tela (rola de lado); começa no meio, onde estão o Vega e a infraestrutura
  const centralizar = useCallback((el: HTMLDivElement | null) => {
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  const reduzido = useMovimentoReduzido();

  const corPorEstado = (st: EstadoDeProgresso) => {
    switch (st) {
      case 'working':
        return CORES.vega;
      case 'waiting':
      case 'blocked':
        return CORES.decisao;
      case 'error':
      case 'limit_reached':
        return CORES.erro;
      default:
        return 'var(--text-muted, #9ca3af)';
    }
  };

  const nosMap = new Map(nos.map((n) => [n.id, n]));
  const getNo = (id: string) => nosMap.get(id);

  // Mapeamento de rotas A2A para iluminação de feixe no hover
  const ehDoCaminho = (id: string) => {
    if (!noHover) return true;
    if (noHover === id) return true;
    const rotas: Record<string, string[]> = {
      vega: ['vega', 'painel_api'],
      painel_api: ['vega', 'painel_api', 'supabase', 'grok_bot'],
      supabase: ['painel_api', 'supabase', 'grok_bot'],
      grok_bot: ['supabase', 'grok_bot', 'claude_code', 'antigravity', 'cursor_cloud', 'colab'],
      claude_code: ['vega', 'painel_api', 'supabase', 'grok_bot', 'claude_code', 'github', 'drive'],
      antigravity: ['vega', 'painel_api', 'supabase', 'grok_bot', 'antigravity', 'github', 'drive'],
      cursor_cloud: ['vega', 'painel_api', 'supabase', 'grok_bot', 'cursor_cloud', 'github'],
      colab: ['vega', 'painel_api', 'supabase', 'grok_bot', 'colab'],
      github: ['claude_code', 'antigravity', 'cursor_cloud', 'github'],
      drive: ['claude_code', 'antigravity', 'drive'],
    };
    return (rotas[noHover] ?? []).includes(id);
  };

  return (
    <div
      className={className ? `vega-mapa-a2a ${className}` : 'vega-mapa-a2a'}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '21px',
        width: '100%',
        color: 'var(--text-primary, #fff)',
      }}
    >
      {/* Barra de controle / acessibilidade */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Mapa vivo do A2A</h3>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted, #8e8e93)' }}>
            Caminho real dos dados entre o Vega, infraestrutura e executores.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModoAcessivel((v) => !v)}
          className="vega-botao"
          style={{ fontSize: '12px', minHeight: '36px', padding: '0 12px' }}
        >
          {modoAcessivel ? 'Ver diagrama gráfico' : 'Ver tabela acessível'}
        </button>
      </div>

      {/* Versão Desktop: Diagrama Gráfico em SVG */}
      {!modoAcessivel && (
        <div
          className="vega-mapa__grafico-wrapper"
          ref={centralizar}
          style={{
            position: 'relative',
            width: '100%',
            overflowX: 'auto',
            background: 'var(--bg-surface, #0a0a0c)',
            border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
            borderRadius: 'var(--radius-lg, 18px)',
            padding: '21px',
          }}
        >
          {/* Fundo de malha estelar decorativo sob demanda */}
          {fundoDecorativo && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                overflow: 'hidden',
                pointerEvents: 'none',
                opacity: 0.16,
                zIndex: 0,
              }}
            >
              {fundoDecorativo}
            </div>
          )}

          <svg
            viewBox="0 0 1000 520"
            style={{ width: '100%', minWidth: '760px', height: 'auto', display: 'block', position: 'relative', zIndex: 1 }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pulso-cmd" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={CORES.vega} stopOpacity="0" />
                <stop offset="50%" stopColor={CORES.vega} stopOpacity="1" />
                <stop offset="100%" stopColor={CORES.vega} stopOpacity="0" />
              </linearGradient>
              <filter id="halo-no" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Trilho 1: Vega -> API do Painel */}
            <path
              d="M 500 70 L 500 130"
              stroke={corPorEstado(getNo('painel_api')?.estado ?? 'idle')}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity={ehDoCaminho('painel_api') ? 1 : 0.22}
            />

            {/* Trilho 2: API do Painel -> Supabase */}
            <path
              d="M 500 186 L 500 250"
              stroke={corPorEstado(getNo('supabase')?.estado ?? 'idle')}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity={ehDoCaminho('supabase') ? 1 : 0.22}
            />

            {/* Trilho 3: Supabase -> Grok Bot (polling 5–10 s) */}
            <path
              d="M 500 306 L 500 370"
              stroke={corPorEstado(getNo('grok_bot')?.estado ?? 'idle')}
              strokeWidth="2.5"
              strokeDasharray="6 4"
              strokeLinecap="round"
              opacity={ehDoCaminho('grok_bot') ? 1 : 0.22}
            />

            {/* Trilhos horizontais: Grok Bot -> Executores */}
            <path
              d="M 155 435 L 665 435"
              stroke="var(--border-strong, rgba(255, 255, 255, 0.16))"
              strokeWidth="2"
              strokeLinecap="round"
              opacity={ehDoCaminho('grok_bot') ? 1 : 0.22}
            />
            {/* Ramificações até os executores */}
            {[
              { id: 'claude_code', x: 155 },
              { id: 'antigravity', x: 325 },
              { id: 'cursor_cloud', x: 495 },
              { id: 'colab', x: 665 },
            ].map((tool) => (
              <line
                key={tool.id}
                x1={tool.x}
                y1="435"
                x2={tool.x}
                y2="470"
                stroke={corPorEstado(getNo(tool.id)?.estado ?? 'idle')}
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity={ehDoCaminho(tool.id) ? 1 : 0.22}
              />
            ))}

            {/* Destinos finais: GitHub e Drive à direita */}
            <path
              d="M 665 435 L 880 435 L 880 300"
              stroke="var(--border-strong, rgba(255, 255, 255, 0.16))"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              opacity={ehDoCaminho('github') || ehDoCaminho('drive') ? 1 : 0.22}
            />

            {/* Textos de latência nos trechos */}
            <text x="515" y="105" fill="var(--text-muted, #9ca3af)" fontSize="10" fontFamily="JetBrains Mono">
              SSE ao vivo
            </text>
            <text x="515" y="222" fill="var(--text-muted, #9ca3af)" fontSize="10" fontFamily="JetBrains Mono">
              SQL / Vault
            </text>
            <text x="515" y="342" fill="var(--text-muted, #9ca3af)" fontSize="10" fontFamily="JetBrains Mono">
              polling 5–10 s
            </text>

            {/* Pulsos de dado em trânsito (apenas se movimento não reduzido) */}
            {!reduzido && (
              <>
                <circle r="4" fill={CORES.vega}>
                  <animateMotion path="M 500 70 L 500 130" dur="1.4s" repeatCount="indefinite" />
                </circle>
                <circle r="4" fill={CORES.vega}>
                  <animateMotion path="M 500 186 L 500 250" dur="1.4s" repeatCount="indefinite" />
                </circle>
                <circle r="3.5" fill={CORES.humano}>
                  <animateMotion path="M 500 370 L 500 306" dur="2s" repeatCount="indefinite" />
                </circle>
              </>
            )}

            {/* NÓ: VEGA (Topo) */}
            <g
              transform="translate(410, 15)"
              cursor="pointer"
              opacity={ehDoCaminho('vega') ? 1 : 0.22}
              onMouseEnter={() => setNoHover('vega')}
              onMouseLeave={() => setNoHover(null)}
              onClick={() => setNoSelecionado(getNo('vega') ?? null)}
            >
              <rect
                width="180"
                height="56"
                rx="10"
                fill="var(--bg-raised, #17171c)"
                stroke={noHover === 'vega' ? CORES.vega : 'var(--border-accent, rgba(168,85,247,0.45))'}
                strokeWidth="2"
                filter={noHover === 'vega' ? 'url(#halo-no)' : undefined}
              />
              {/* Monograma Vega em miniatura */}
              <g transform="translate(16, 12) scale(0.35)" fill="none" stroke={CORES.vega} strokeWidth="10" strokeLinecap="round">
                <line x1="10" y1="20" x2="70" y2="20" />
                <line x1="25" y1="50" x2="55" y2="50" />
                <line x1="40" y1="20" x2="40" y2="80" />
              </g>
              <text x="56" y="26" fill="#fff" fontSize="12" fontWeight="600">
                Vega (Core Fly)
              </text>
              <text x="56" y="42" fill={CORES.vega} fontSize="10" fontFamily="JetBrains Mono">
                ● 3 Camadas Ativas
              </text>
            </g>

            {/* NÓ: PAINEL API */}
            <g
              transform="translate(410, 130)"
              cursor="pointer"
              opacity={ehDoCaminho('painel_api') ? 1 : 0.22}
              onMouseEnter={() => setNoHover('painel_api')}
              onMouseLeave={() => setNoHover(null)}
              onClick={() => setNoSelecionado(getNo('painel_api') ?? null)}
            >
              <rect
                width="180"
                height="56"
                rx="8"
                fill="var(--bg-card, #111114)"
                stroke={noHover === 'painel_api' ? CORES.vega : 'rgba(255,255,255,0.12)'}
                strokeWidth="1.5"
              />
              {/* Ícone A6: Painel API */}
              <g transform="translate(16, 18)" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round">
                <path d="M7 3l-3 6h5l-2 7 7-8h-5l3-5z" />
              </g>
              <text x="46" y="26" fill="#fff" fontSize="12" fontWeight="500">
                API do Painel (Rust)
              </text>
              <text x="46" y="42" fill="var(--text-soft, #c9c9d1)" fontSize="10" fontFamily="JetBrains Mono">
                SSE &amp; Auditoria
              </text>
            </g>

            {/* NÓ: SUPABASE */}
            <g
              transform="translate(410, 250)"
              cursor="pointer"
              opacity={ehDoCaminho('supabase') ? 1 : 0.22}
              onMouseEnter={() => setNoHover('supabase')}
              onMouseLeave={() => setNoHover(null)}
              onClick={() => setNoSelecionado(getNo('supabase') ?? null)}
            >
              <rect
                width="180"
                height="56"
                rx="8"
                fill="var(--bg-card, #111114)"
                stroke={noHover === 'supabase' ? CORES.vega : 'rgba(255,255,255,0.12)'}
                strokeWidth="1.5"
              />
              {/* Ícone A6: Supabase / Database */}
              <g transform="translate(16, 18)" stroke="#3ecf8e" strokeWidth="1.5" fill="none" strokeLinecap="round">
                <path d="M5 14l2-8h5l-2 4h3l-5 6z" />
              </g>
              <text x="46" y="26" fill="#fff" fontSize="12" fontWeight="500">
                Supabase
              </text>
              <text x="46" y="42" fill="var(--text-soft, #c9c9d1)" fontSize="10" fontFamily="JetBrains Mono">
                Postgres + Vault
              </text>
            </g>

            {/* NÓ: GROK BOT */}
            <g
              transform="translate(410, 370)"
              cursor="pointer"
              opacity={ehDoCaminho('grok_bot') ? 1 : 0.22}
              onMouseEnter={() => setNoHover('grok_bot')}
              onMouseLeave={() => setNoHover(null)}
              onClick={() => setNoSelecionado(getNo('grok_bot') ?? null)}
            >
              <rect
                width="180"
                height="56"
                rx="8"
                fill="var(--bg-card, #111114)"
                stroke={noHover === 'grok_bot' ? CORES.vega : 'rgba(255,255,255,0.12)'}
                strokeWidth="1.5"
              />
              {/* Ícone A6: Grok Bot */}
              <g transform="translate(16, 18)" stroke={CORES.vega} strokeWidth="1.5" fill="none" strokeLinecap="round">
                <rect x="2" y="3" width="14" height="12" rx="3" />
                <circle cx="6" cy="8" r="1" fill={CORES.vega} />
                <circle cx="12" cy="8" r="1" fill={CORES.vega} />
                <path d="M6 12h6" />
              </g>
              <text x="46" y="26" fill="#fff" fontSize="12" fontWeight="500">
                Grok Bot (Local)
              </text>
              <text x="46" y="42" fill={CORES.vega} fontSize="10" fontFamily="JetBrains Mono">
                Coordena Terminais
              </text>
            </g>

            {/* NÓS EXECUTORES (Base) */}
            {[
              {
                id: 'claude_code',
                nome: 'Claude Code',
                x: 80,
                y: 470,
                icone: (
                  <g stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round">
                    <rect x="2" y="3" width="14" height="12" rx="2" />
                    <path d="M5 8l2 1.5-2 1.5 M9 11h3" />
                  </g>
                ),
              },
              {
                id: 'antigravity',
                nome: 'Antigravity',
                x: 250,
                y: 470,
                icone: (
                  <g stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round">
                    <path d="M9 3l6 11H3L9 3z" />
                    <circle cx="9" cy="9" r="1.5" fill="currentColor" />
                    <path d="M5 16h8" />
                  </g>
                ),
              },
              {
                id: 'cursor_cloud',
                nome: 'Cursor Cloud',
                x: 420,
                y: 470,
                icone: (
                  <g stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round">
                    <path d="M3 3l5 12 2-5 5-2L3 3z" />
                    <path d="M10 10l4 4" />
                  </g>
                ),
              },
              {
                id: 'colab',
                nome: 'Colab (GPU)',
                x: 590,
                y: 470,
                icone: (
                  <g stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round">
                    <path d="M6 11a2.5 2.5 0 1 1 0-5c2 0 3.5 5 5 5a2.5 2.5 0 1 0 0-5c-1.5 0-3 5-5 5z" />
                  </g>
                ),
              },
            ].map((tool) => {
              const no = getNo(tool.id);
              const isHov = noHover === tool.id;
              const ativoNoCaminho = ehDoCaminho(tool.id);
              return (
                <g
                  key={tool.id}
                  data-testid={`mapa-no-${tool.id}`}
                  transform={`translate(${tool.x}, ${tool.y})`}
                  cursor="pointer"
                  opacity={ativoNoCaminho ? 1 : 0.22}
                  onMouseEnter={() => setNoHover(tool.id)}
                  onMouseLeave={() => setNoHover(null)}
                  onClick={() => setNoSelecionado(no ?? null)}
                >
                  <rect
                    width="150"
                    height="46"
                    rx="6"
                    fill="var(--bg-card, #111114)"
                    stroke={isHov ? CORES.vega : corPorEstado(no?.estado ?? 'idle')}
                    strokeWidth="1.5"
                  />
                  <g transform="translate(12, 14)" color={corPorEstado(no?.estado ?? 'idle')}>
                    {tool.icone}
                  </g>
                  <text x="36" y="22" fill="#fff" fontSize="11" fontWeight="500">
                    {tool.nome}
                  </text>
                  <text x="36" y="36" fill="var(--text-muted, #9ca3af)" fontSize="9" fontFamily="JetBrains Mono">
                    {no?.contaAtiva ?? 'ativa'}
                  </text>
                </g>
              );
            })}

            {/* DESTINOS (GitHub e Drive) */}
            <g
              transform="translate(820, 260)"
              cursor="pointer"
              opacity={ehDoCaminho('github') ? 1 : 0.22}
              onClick={() => setNoSelecionado(getNo('github') ?? null)}
            >
              <rect width="130" height="42" rx="6" fill="#111114" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
              <g transform="translate(12, 13)" stroke="#fff" strokeWidth="1.2" fill="none">
                <circle cx="5" cy="5" r="1.5" fill="#fff" />
                <circle cx="12" cy="5" r="1.5" fill="#fff" />
                <circle cx="8" cy="11" r="1.5" fill="#fff" />
                <path d="M5 6v1a2 2 0 0 0 2 2 M12 6v1a2 2 0 0 1-2 2" />
              </g>
              <text x="36" y="25" fill="#fff" fontSize="11">GitHub (MD/PR)</text>
            </g>
            <g
              transform="translate(820, 312)"
              cursor="pointer"
              opacity={ehDoCaminho('drive') ? 1 : 0.22}
              onClick={() => setNoSelecionado(getNo('drive') ?? null)}
            >
              <rect width="130" height="42" rx="6" fill="#111114" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
              <g transform="translate(12, 13)" stroke="#fff" strokeWidth="1.2" fill="none">
                <path d="M8 2l-6 10h12l6-10z" />
              </g>
              <text x="36" y="25" fill="#fff" fontSize="11">Drive (4K)</text>
            </g>
          </svg>

          {/* Legenda visual do mapa */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              marginTop: '16px',
              paddingTop: '14px',
              borderTop: '1px solid rgba(255,255,255,0.06)',
              fontSize: '11px',
              color: 'var(--text-muted, #9ca3af)',
              fontFamily: 'var(--font-mono, monospace)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: CORES.vega }}>●</span> Em execução / Ativo
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: CORES.decisao }}>●</span> Decisão pendente
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: CORES.erro }}>●</span> Erro / Limite
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: '#9ca3af' }}>●</span> Conectado / Idle
            </span>
          </div>
        </div>
      )}

      {/* Versão Tabela / Celular Acessível (Visível em mobile ou quando ativado) */}
      {(modoAcessivel || true) && (
        <div
          className={`vega-mapa__lista-mobile ${modoAcessivel ? '' : 'sm:hidden'}`}
          style={{ display: modoAcessivel ? 'block' : undefined }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              background: 'var(--bg-surface, #0a0a0c)',
              border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
              borderRadius: 'var(--radius-md, 10px)',
              padding: '13px',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))', textAlign: 'left' }}>
                  <th style={{ padding: '8px' }}>Ponta / Nó</th>
                  <th style={{ padding: '8px' }}>Estado</th>
                  <th style={{ padding: '8px' }}>Conta / Papel</th>
                  <th style={{ padding: '8px' }}>Último Batimento</th>
                  <th style={{ padding: '8px' }}>Ação</th>
                </tr>
              </thead>
              <tbody>
                {nos.map((no) => (
                  <tr
                    key={no.id}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                      background: noHover === no.id ? 'var(--accent-a10, rgba(168, 85, 247, 0.1))' : 'transparent',
                    }}
                  >
                    <td style={{ padding: '10px 8px', fontWeight: 600 }}>{no.nome}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: corPorEstado(no.estado),
                          fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
                          fontSize: '12px',
                        }}
                      >
                        ● {no.estado}
                      </span>
                    </td>
                    <td style={{ padding: '10px 8px', color: 'var(--text-soft, #c9c9d1)', fontSize: '12px' }}>
                      {no.contaAtiva ?? '—'}
                    </td>
                    <td style={{ padding: '10px 8px', color: 'var(--text-muted, #8e8e93)', fontSize: '12px' }}>
                      {no.ultimoBatimento}
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <button
                        type="button"
                        onClick={() => setNoSelecionado(no)}
                        style={{
                          background: 'transparent',
                          border: '1px solid var(--border-accent, rgba(168, 85, 247, 0.45))',
                          borderRadius: '4px',
                          color: CORES.vega,
                          padding: '4px 8px',
                          cursor: 'pointer',
                          fontSize: '11px',
                        }}
                      >
                        Detalhes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Gaveta / Modal de Detalhe da Ponta */}
      {noSelecionado && (
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={`Detalhes de ${noSelecionado.nome}`}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          onClick={() => setNoSelecionado(null)}
        >
          <div
            style={{
              width: 'min(90vw, 420px)',
              height: '100%',
              background: 'var(--bg-raised, #17171c)',
              borderLeft: '1px solid var(--border-color, rgba(255, 255, 255, 0.16))',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0, fontSize: '18px' }}>{noSelecionado.nome}</h4>
              <button
                type="button"
                onClick={() => setNoSelecionado(null)}
                style={{
                  background: 'transparent',
                  border: 0,
                  color: '#fff',
                  fontSize: '20px',
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            </div>

            <div>
              <p style={{ margin: '4px 0', fontSize: '13px', color: 'var(--text-muted, #8e8e93)' }}>
                Conta Ativa: <span style={{ color: '#fff' }}>{noSelecionado.contaAtiva ?? 'Nenhuma'}</span>
              </p>
              <p style={{ margin: '4px 0', fontSize: '13px', color: 'var(--text-muted, #8e8e93)' }}>
                Estado: <span style={{ color: corPorEstado(noSelecionado.estado) }}>{noSelecionado.estado}</span>
              </p>
              <p style={{ margin: '4px 0', fontSize: '13px', color: 'var(--text-muted, #8e8e93)' }}>
                Último Batimento: <span style={{ color: '#fff' }}>{noSelecionado.ultimoBatimento}</span>
              </p>
              {noSelecionado.execucaoAtual && (
                <p style={{ margin: '4px 0', fontSize: '13px', color: 'var(--text-muted, #8e8e93)' }}>
                  Execução Atual: <span style={{ color: '#fff' }}>{noSelecionado.execucaoAtual} ({noSelecionado.percentual ?? 0}%)</span>
                </p>
              )}
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--border-color, rgba(255,255,255,0.08))' }} />

            <div>
              <h5 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Últimos Eventos &amp; Reação do Vega</h5>
              {noSelecionado.eventosRecentes && noSelecionado.eventosRecentes.length > 0 ? (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {noSelecionado.eventosRecentes.map((ev, i) => (
                    <li
                      key={i}
                      style={{
                        padding: '10px',
                        borderRadius: '6px',
                        background: 'var(--bg-card, #111114)',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted, #8e8e93)' }}>
                        <span>{ev.tipo}</span>
                        <span>{ev.timestamp}</span>
                      </div>
                      <p style={{ margin: '4px 0', color: '#fff' }}>{ev.sumario}</p>
                      <span style={{ color: CORES.vega, fontSize: '11px', fontFamily: 'JetBrains Mono' }}>
                        Reação do Vega: {ev.reacaoVega}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ fontSize: '13px', color: 'var(--text-muted, #9ca3af)' }}>
                  Nenhum evento registrado nesta sessão.
                </p>
              )}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};

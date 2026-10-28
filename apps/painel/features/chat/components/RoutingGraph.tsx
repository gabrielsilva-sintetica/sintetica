'use client';

import React from 'react';
import { AgentTarget } from '../types';
import { Bot, Terminal, Code2, Palette, Cpu, Sparkles } from 'lucide-react';

interface RoutingGraphProps {
  activeAgent?: AgentTarget | null;
  lastDispatchedAgent?: AgentTarget | null;
  isDispatching?: boolean;
}

interface NodeInfo {
  id: AgentTarget;
  label: string;
  role: string;
  icon: React.ElementType;
  x: number;
  y: number;
}

export const RoutingGraph: React.FC<RoutingGraphProps> = ({
  activeAgent = null,
  lastDispatchedAgent = null,
  isDispatching = false,
}) => {
  // Coordenadas relativas dos nós (sistema de viewBox 340 x 220)
  // Centro: Painel A2A em (170, 110)
  const centerX = 170;
  const centerY = 110;

  const targetNodes: NodeInfo[] = [
    { id: 'grok', label: 'Grok Bot', role: 'Observação & Auditoria', icon: Bot, x: 50, y: 40 },
    { id: 'claude_code', label: 'Claude Code', role: 'Raciocínio Profundo', icon: Terminal, x: 290, y: 40 },
    { id: 'cursor', label: 'Cursor Cloud', role: 'Estrutural & Worktrees', icon: Code2, x: 290, y: 180 },
    { id: 'antigravity', label: 'Antigravity', role: 'UI / Design 4K', icon: Palette, x: 50, y: 180 },
    { id: 'colab', label: 'Colab Runner', role: 'GPU / Cargas Pesadas', icon: Cpu, x: 170, y: 195 },
  ];

  return (
    <div
      data-testid="routing-graph-container"
      role="region"
      aria-label="Grafo de Roteamento de Agentes A2A"
      style={{
        position: 'relative',
        width: '100%',
        borderRadius: 'var(--radius-sm, 10px)',
        backgroundColor: 'var(--bg-main, #000000)',
        border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
        padding: '12px',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
        }}
      >
        <span
          style={{
            fontSize: '11px',
            fontFamily: 'var(--font-mono, monospace)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--text-muted, #8e8e93)',
          }}
        >
          Grafo de Roteamento Multi-Agente
        </span>
        {isDispatching && (
          <span
            style={{
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--ok, #34d399)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Sparkles size={11} />
            Despachando...
          </span>
        )}
      </div>

      <div style={{ position: 'relative', width: '100%', height: '220px' }}>
        <svg
          viewBox="0 0 340 220"
          style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="glowLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent-glow, #a855f7)" stopOpacity="0.8" />
              <stop offset="100%" stopColor="var(--accent-hi, #c084fc)" stopOpacity="1" />
            </linearGradient>
            <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Linhas de conexão (arestas) */}
          {targetNodes.map((node) => {
            const isTargetActive = activeAgent === node.id || lastDispatchedAgent === node.id;
            return (
              <g key={`edge-${node.id}`}>
                {/* Linha base */}
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={node.x}
                  y2={node.y}
                  stroke={isTargetActive ? 'var(--accent-hi, #c084fc)' : 'rgba(255, 255, 255, 0.12)'}
                  strokeWidth={isTargetActive ? 2.5 : 1}
                  strokeDasharray={isTargetActive ? '4 2' : undefined}
                  filter={isTargetActive ? 'url(#glowFilter)' : undefined}
                />
                {/* Pulso de envio ao longo da linha */}
                {isTargetActive && isDispatching && (
                  <circle r="4" fill="var(--accent-glow, #a855f7)">
                    <animateMotion
                      path={`M ${centerX} ${centerY} L ${node.x} ${node.y}`}
                      dur="1.2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Nó Central: Painel A2A Manager */}
          <circle
            cx={centerX}
            cy={centerY}
            r="22"
            fill="var(--bg-card, #111114)"
            stroke="var(--accent-glow, #a855f7)"
            strokeWidth="2"
            filter="url(#glowFilter)"
          />
          <text
            x={centerX}
            y={centerY - 2}
            textAnchor="middle"
            fill="#fff"
            fontSize="9"
            fontWeight="bold"
            fontFamily="var(--font-display, sans-serif)"
          >
            A2A
          </text>
          <text
            x={centerX}
            y={centerY + 9}
            textAnchor="middle"
            fill="var(--accent-hi, #c084fc)"
            fontSize="7"
            fontFamily="var(--font-mono, monospace)"
          >
            Manager
          </text>
        </svg>

        {/* Nós dos Agentes posicionados com HTML sobreposto para acessibilidade */}
        {targetNodes.map((node) => {
          const isTargetActive = activeAgent === node.id || lastDispatchedAgent === node.id;
          const Icon = node.icon;
          return (
            <div
              key={`node-card-${node.id}`}
              data-testid={`routing-node-${node.id}`}
              style={{
                position: 'absolute',
                left: `${(node.x / 340) * 100}%`,
                top: `${(node.y / 220) * 100}%`,
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
                padding: '4px 8px',
                borderRadius: '8px',
                backgroundColor: isTargetActive
                  ? 'rgba(168, 85, 247, 0.25)'
                  : 'var(--bg-card, #111114)',
                border: `1px solid ${
                  isTargetActive
                    ? 'var(--accent-hi, #c084fc)'
                    : 'var(--border-color, rgba(255, 255, 255, 0.08))'
                }`,
                boxShadow: isTargetActive ? '0 0 16px rgba(168, 85, 247, 0.5)' : 'none',
                transition: 'all 0.3s cubic-bezier(.16,1,.3,1)',
                cursor: 'default',
                zIndex: isTargetActive ? 10 : 2,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Icon
                  size={12}
                  color={isTargetActive ? 'var(--accent-hi, #c084fc)' : 'var(--text-soft, #c9c9d1)'}
                />
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    color: isTargetActive ? '#fff' : 'var(--text-soft, #c9c9d1)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {node.label}
                </span>
              </div>
              <span
                style={{
                  fontSize: '8px',
                  fontFamily: 'var(--font-mono, monospace)',
                  color: isTargetActive ? 'var(--accent-hi, #c084fc)' : 'var(--text-muted, #8e8e93)',
                  whiteSpace: 'nowrap',
                }}
              >
                {node.role}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

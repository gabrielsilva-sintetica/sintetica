'use client';

import React from 'react';
import { Sparkles, Bot, Zap, ArrowRight, ShieldCheck } from 'lucide-react';

interface EmptyChatStateProps {
  onSelectPrompt: (prompt: string) => void;
}

export const EmptyChatState: React.FC<EmptyChatStateProps> = ({ onSelectPrompt }) => {
  const suggestions = [
    {
      title: 'Despacho de Packet',
      prompt: 'Consulte os projetos e prepare o despacho do packet de rotas da API Rust para o Cursor Cloud Agent.',
      icon: Zap,
    },
    {
      title: 'Auditoria de Agentes',
      prompt: 'Verifique o estado das contas de IA e das execuções ao vivo do Grok Bot.',
      icon: Bot,
    },
    {
      title: 'Sanitização Segura',
      prompt: 'Demonstre a resposta segura ao encontrar um conteúdo potencialmente hostil.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div
      data-testid="empty-chat-state"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--pad-xl, 55px) var(--pad-md, 21px)',
        textAlign: 'center',
        maxWidth: '680px',
        margin: 'auto',
      }}
    >
      {/* Ilustração SVG de Marca Sintetica */}
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, rgba(10, 10, 12, 0.8) 70%)',
          border: '1px solid var(--border-accent, rgba(168, 85, 247, 0.45))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '20px',
          boxShadow: '0 0 30px rgba(168, 85, 247, 0.3)',
        }}
      >
        <Sparkles size={32} color="var(--accent-hi, #c084fc)" />
      </div>

      <h2
        style={{
          fontSize: 'var(--step-2, 22px)',
          fontWeight: 700,
          fontFamily: 'var(--font-display, Archivo, sans-serif)',
          color: 'var(--text-primary, #ffffff)',
          letterSpacing: '-0.02em',
          margin: '0 0 8px 0',
        }}
      >
        Agente Central do Painel A2A
      </h2>

      <p
        style={{
          fontSize: 'var(--step--1, 13px)',
          color: 'var(--text-soft, #c9c9d1)',
          maxWidth: '520px',
          lineHeight: 1.6,
          margin: '0 0 28px 0',
        }}
      >
        Orquestração com o modelo Opus 5.5 (camada Manager), delegação otimizada para
        Scout/Worker, cache de prompt estrito e roteamento animado para agentes especialistas.
      </p>

      {/* Sugestões Rápidas */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '10px',
          width: '100%',
        }}
      >
        {suggestions.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              type="button"
              data-testid={`prompt-suggestion-${idx}`}
              onClick={() => onSelectPrompt(item.prompt)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm, 10px)',
                backgroundColor: 'var(--bg-card, #111114)',
                border: '1px solid var(--border-color, rgba(255, 255, 255, 0.08))',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(.16,1,.3,1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-accent, rgba(168, 85, 247, 0.45))';
                e.currentTarget.style.backgroundColor = 'rgba(168, 85, 247, 0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color, rgba(255, 255, 255, 0.08))';
                e.currentTarget.style.backgroundColor = 'var(--bg-card, #111114)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <Icon size={14} color="var(--accent-glow, #a855f7)" />
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary, #fff)' }}>
                  {item.title}
                </span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: '11px',
                  color: 'var(--text-muted, #8e8e93)',
                  lineHeight: 1.4,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {item.prompt}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

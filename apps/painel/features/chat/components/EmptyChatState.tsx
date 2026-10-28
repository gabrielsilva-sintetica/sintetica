'use client';

import React from 'react';
import { Bot, Zap, ShieldCheck } from 'lucide-react';
import { VegaAoVivo } from '@painel/vega';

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
      {/* O rosto do Vega (monograma em luz branca, no estado vivo), sobre as luzes do núcleo */}
      <div
        aria-hidden="true"
        style={{
          position: 'relative',
          width: '200px',
          height: '200px',
          display: 'grid',
          placeItems: 'center',
          marginBottom: '8px',
        }}
      >
        <img
          src="/painel/vega/nucleo-luzes-1280.webp"
          alt=""
          style={{
            position: 'absolute',
            inset: '-30%',
            width: '160%',
            height: '160%',
            objectFit: 'cover',
            mixBlendMode: 'screen',
            opacity: 0.55,
            maskImage: 'radial-gradient(circle, #000 30%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(circle, #000 30%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <VegaAoVivo tamanho={150} style={{ position: 'relative' }} />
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
        Vega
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
        O agente do painel A2A da Sintetica. Lê os eventos, roteia o trabalho entre Claude Code, Antigravity,
        Grok, Cursor e Colab, e chama você quando precisa de uma decisão.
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

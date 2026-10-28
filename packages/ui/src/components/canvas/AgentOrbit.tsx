'use client';

import React, { useState } from 'react';

export interface AgentRoleView {
  readonly id: string;
  readonly roleName: string;
  readonly description?: string;
  readonly icon?: React.ReactNode;
}

export const AgentOrbit: React.FC<{
  readonly roles?: readonly AgentRoleView[];
  readonly core?: React.ReactNode;
  /** Altura da órbita em px; os nós correm numa elipse mais larga que alta, para os nomes não se encostarem. */
  readonly tamanho?: number;
}> = ({ roles = [], core, tamanho = 300 }) => {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--pad-xl) var(--pad-md)',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: `${Math.round(tamanho * 1.9)}px`,
          height: `${tamanho}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        aria-hidden="true"
      >
        {/* Anéis orbitais */}
        <div
          style={{
            position: 'absolute',
            inset: '0 12%',
            borderRadius: '50%',
            border: '1px dashed var(--border-strong)',
            animation: 's-respirar 6s ease-in-out infinite',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '22% 30%',
            borderRadius: '50%',
            border: '1px solid var(--border-accent)',
            animation: 's-respirar 4.5s ease-in-out infinite',
          }}
        />

        {/* Núcleo central */}
        <div
          style={{
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            background: 'var(--bg-card)',
            boxShadow: '0 0 30px rgba(168, 85, 247, 0.3)',
            padding: 'var(--pad-sm)',
          }}
        >
          {core}
        </div>

        {/* Nós orbitantes */}
        {roles.map((role, index) => {
          const angle = (index / roles.length) * (Math.PI * 2) - Math.PI / 2;
          const x = Math.cos(angle) * tamanho * 0.78;
          const y = Math.sin(angle) * tamanho * 0.4;
          const isActive = index === active;

          return (
            <div
              key={role.id}
              style={{
                position: 'absolute',
                transform: `translate(${x}px, ${y}px)`,
                zIndex: 20,
              }}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(null)}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: isActive ? 'var(--accent-glow)' : 'var(--bg-raised)',
                  color: isActive ? '#fff' : 'var(--text-soft)',
                  border: `1px solid ${isActive ? 'var(--accent-hi)' : 'var(--border-color)'}`,
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  fontSize: 'var(--step--2)',
                  fontFamily: 'var(--font-mono)',
                  cursor: 'pointer',
                  transition: 'all var(--dur-fast) var(--easing-fluid)',
                  boxShadow: isActive ? '0 0 16px rgba(168, 85, 247, 0.5)' : undefined,
                }}
              >
                {role.icon ? <span style={{ display: 'inline-flex' }}>{role.icon}</span> : null}
                <span style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {role.roleName}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

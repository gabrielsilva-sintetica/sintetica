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
}> = ({ roles = [], core }) => {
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
          width: '280px',
          height: '280px',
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
            inset: 0,
            borderRadius: '50%',
            border: '1px dashed var(--border-color)',
            animation: 's-spin 40s linear infinite',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '30px',
            borderRadius: '50%',
            border: '1px solid var(--border-accent)',
            animation: 's-spin-rev 28s linear infinite',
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
          const angle = (index / roles.length) * (Math.PI * 2);
          const radius = 110;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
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
                {role.icon ? <span>{role.icon}</span> : null}
                <span>{role.roleName}</span>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes s-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes s-spin-rev {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
      `}</style>
    </div>
  );
};

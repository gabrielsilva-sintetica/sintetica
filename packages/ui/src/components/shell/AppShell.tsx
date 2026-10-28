'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/cn';
import { NAV_ITEMS, NavItem } from '../../lib/nav';
import { Badge } from '../primitives/Badge';
import { StatusDot } from '../primitives/StatusDot';

export interface AppShellProps {
  children: React.ReactNode;
  userEmail?: string;
  currentPath?: string;
  onLogout?: () => void;
  systemStatus?: 'ok' | 'danger' | 'accent';
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  userEmail = 'gabriel@sintetica.ai',
  currentPath = '/',
  onLogout,
  systemStatus = 'ok',
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // ⌘K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen]);

  const filteredNav = NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-main)' }}>
      {/* Overlay Mobile */}
      {sidebarOpen ? (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(4px)',
            zIndex: 40,
          }}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar */}
      <aside
        style={{
          width: '260px',
          background: 'var(--bg-surface)',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 50,
          transition: 'transform var(--dur-fast) var(--easing-fluid)',
        }}
        className={cn(
          's-sidebar',
          sidebarOpen ? 's-sidebar--open' : 's-sidebar--closed'
        )}
      >
        {/* Header da Sidebar */}
        <div
          style={{
            height: '64px',
            padding: '0 var(--pad-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: 'var(--accent-glow)',
                boxShadow: '0 0 12px var(--accent-glow)',
              }}
              aria-hidden="true"
            />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 'var(--step-0)',
                letterSpacing: '0.08em',
                color: '#fff',
              }}
            >
              SINTETICA
            </span>
          </a>
          <span
            style={{
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              padding: '2px 6px',
              borderRadius: '4px',
              background: 'var(--accent-a20)',
              color: 'var(--accent-hi)',
              border: '1px solid var(--border-accent)',
            }}
          >
            A2A
          </span>
        </div>

        {/* Navegação */}
        <nav
          style={{
            flex: 1,
            padding: 'var(--pad-sm) var(--pad-xs)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
          aria-label="Menu principal"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.href;
            return (
              <div key={item.id} style={{ position: 'relative' }}>
                {item.ready ? (
                  <a
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: 'var(--step--1)',
                      color: isActive ? '#fff' : 'var(--text-soft)',
                      background: isActive ? 'var(--accent-a10)' : 'transparent',
                      border: `1px solid ${isActive ? 'var(--border-accent)' : 'transparent'}`,
                      transition: 'all var(--dur-fast) var(--easing-fluid)',
                    }}
                  >
                    <span style={{ fontWeight: isActive ? 600 : 400 }}>{item.label}</span>
                    <StatusDot status="ok" pulse={false} />
                  </a>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: 'var(--step--1)',
                      color: 'var(--text-muted)',
                      cursor: 'not-allowed',
                      userSelect: 'none',
                    }}
                    title="Módulo em construção pela Onda B"
                  >
                    <span>{item.label}</span>
                    <Badge variant="neutral" style={{ fontSize: '9px', padding: '1px 5px' }}>
                      Onda B
                    </Badge>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Rodapé da Sidebar */}
        <div
          style={{
            padding: 'var(--pad-md)',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 'var(--step--2)', color: 'var(--text-soft)', fontWeight: 500 }}>
              Operador
            </span>
            <span
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                maxWidth: '140px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {userEmail}
            </span>
          </div>
          {onLogout ? (
            <button
              onClick={onLogout}
              style={{
                fontSize: 'var(--step--2)',
                color: 'var(--danger)',
                padding: '4px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(248, 113, 113, 0.2)',
              }}
              title="Encerrar sessão"
            >
              Sair
            </button>
          ) : null}
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Topbar */}
        <header
          style={{
            height: '64px',
            background: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 var(--pad-md)',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)' }}>
            <button
              type="button"
              className="s-mobile-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Abrir menu lateral"
              style={{
                display: 'none',
                padding: '8px',
                color: 'var(--text-primary)',
              }}
            >
              ☰
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: 'var(--step--1)', color: 'var(--text-soft)' }}>Painel</span>
              <span style={{ color: 'var(--border-strong)' }}>/</span>
              <span style={{ fontSize: 'var(--step--1)', color: 'var(--text-primary)', fontWeight: 600 }}>
                Centro de comando
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)' }}>
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-soft)',
                fontSize: 'var(--step--1)',
              }}
              aria-label="Buscar... ⌘K"
            >
              <span>Buscar...</span>
              <kbd
                style={{
                  padding: '2px 6px',
                  background: 'var(--bg-raised)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-muted)',
                }}
              >
                ⌘K
              </kbd>
            </button>

            <Badge variant={systemStatus === 'ok' ? 'ok' : 'danger'} dot>
              {systemStatus === 'ok' ? 'Sistema Operacional' : 'Atenção'}
            </Badge>
          </div>
        </header>

        {/* Corpo da Página */}
        <main style={{ flex: 1, padding: 'var(--pad-lg)', overflowY: 'auto' }}>
          {children}
        </main>
      </div>

      {/* Paleta de Comandos ⌘K */}
      {commandPaletteOpen ? (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: '12vh',
            paddingInline: 'var(--pad-md)',
          }}
        >
          <div
            onClick={() => setCommandPaletteOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.75)',
              backdropFilter: 'blur(8px)',
            }}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Paleta de Comandos"
            className="s-card s-card--accent-glow"
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '560px',
              padding: '0',
              overflow: 'hidden',
              background: 'var(--bg-card)',
              zIndex: 100000,
            }}
          >
            <div style={{ padding: 'var(--pad-sm) var(--pad-md)', borderBottom: '1px solid var(--border-color)' }}>
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Digite um comando ou navegue..."
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: 'var(--step-0)',
                }}
              />
            </div>
            <div style={{ maxHeight: '320px', overflowY: 'auto', padding: 'var(--pad-xs)' }}>
              <div style={{ padding: '6px 12px', fontSize: '11px', color: 'var(--text-faint)', textTransform: 'uppercase' }}>
                Navegação
              </div>
              {filteredNav.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: item.ready ? 'pointer' : 'default',
                    opacity: item.ready ? 1 : 0.6,
                    background: 'transparent',
                  }}
                  onClick={() => {
                    if (item.ready) {
                      setCommandPaletteOpen(false);
                      window.location.href = item.href;
                    }
                  }}
                >
                  <div>
                    <div style={{ fontSize: 'var(--step--1)', color: '#fff', fontWeight: 500 }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: 'var(--step--2)', color: 'var(--text-muted)' }}>
                      {item.description}
                    </div>
                  </div>
                  {item.ready ? (
                    <span style={{ fontSize: '11px', color: 'var(--accent-hi)' }}>Acessar ↵</span>
                  ) : (
                    <Badge variant="neutral">Onda B</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

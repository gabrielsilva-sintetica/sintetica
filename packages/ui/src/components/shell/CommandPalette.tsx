'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../../lib/cn';
import { NAV_ITEMS, NAV_SECTIONS, itemVisivel, type PerfilDoMenu } from '../../lib/nav';
import { Badge } from '../primitives/Badge';

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  category: 'navegação' | 'ações' | 'atalhos' | 'sistema';
  shortcut?: string;
  onSelect: () => void;
  ready?: boolean;
}

// Registro global dinâmico de comandos (extensível pelas telas da Onda B)
const globalCustomCommands = new Set<CommandItem>();
const commandListeners = new Set<() => void>();

export function registerCommands(commands: CommandItem[]): () => void {
  for (const cmd of commands) {
    globalCustomCommands.add(cmd);
  }
  commandListeners.forEach((l) => l());
  return () => {
    for (const cmd of commands) {
      globalCustomCommands.delete(cmd);
    }
    commandListeners.forEach((l) => l());
  };
}

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (href: string) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
  /** Só as telas que o perfil vê. */
  perfil?: PerfilDoMenu | null;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  triggerRef,
  perfil,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [, setVersion] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // Escuta registros dinâmicos
  useEffect(() => {
    const update = () => setVersion((v) => v + 1);
    commandListeners.add(update);
    return () => {
      commandListeners.delete(update);
    };
  }, []);

  // Guarda elemento focado anteriormente e foca input ao abrir
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement | null;
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      if (previousActiveElement.current && typeof previousActiveElement.current.focus === 'function') {
        previousActiveElement.current.focus();
      } else if (triggerRef?.current && typeof triggerRef.current.focus === 'function') {
        triggerRef.current.focus();
      }
    }
  }, [isOpen, triggerRef]);

  // Trap de foco e teclas de navegação (Tab, Esc, Setas, Enter)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      // Foco preso com Tab
      if (e.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Monta lista de comandos combinando rotas e comandos customizados
  const navCommands: CommandItem[] = NAV_ITEMS.filter((item) => itemVisivel(item, perfil)).map((item) => ({
    id: `nav-${item.id}`,
    // o nome da seção entra no rótulo: "Clientes › CRM" (e a busca por "clientes" acha as duas subpáginas)
    label: item.section === 'inicio' ? item.label : `${NAV_SECTIONS.find((s) => s.id === item.section)?.label ?? ''} › ${item.label}`,
    description: item.description,
    category: 'navegação',
    shortcut: item.id === 'comando' ? 'g c' :
      item.id === 'clientes' ? 'g l' :
      item.id === 'crm' ? 'g r' :
      item.id === 'tarefas' ? 'g f' :
      item.id === 'chat' ? 'g t' :
      item.id === 'projetos' ? 'g p' :
      item.id === 'agentes' ? 'g a' :
      item.id === 'execucoes' ? 'g e' :
      item.id === 'vms' ? 'g o' :
      item.id === 'workers' ? 'g w' :
      item.id === 'continuidade' ? 'g m' :
      item.id === 'conexoes' ? 'g x' :
      item.id === 'custos' ? 'g u' :
      item.id === 'vega' ? 'g v' : undefined,
    ready: item.ready,
    onSelect: () => {
      if (item.ready) {
        onClose();
        if (onNavigate) {
          onNavigate(item.href);
        } else {
          window.location.href = item.href;
        }
      }
    },
  }));

  const allCommands = [...navCommands, ...Array.from(globalCustomCommands)];

  const filteredCommands = allCommands.filter((cmd) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      cmd.label.toLowerCase().includes(q) ||
      (cmd.description && cmd.description.toLowerCase().includes(q)) ||
      (cmd.shortcut && cmd.shortcut.toLowerCase().includes(q)) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  const handleSelect = (cmd: CommandItem) => {
    cmd.onSelect();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 'clamp(3rem, 12vh, 6rem)',
        paddingInline: 'var(--pad-md)',
      }}
      role="presentation"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Paleta de Comandos e Atalhos (Ctrl/⌘+K)"
        className="s-card s-card--accent-glow"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '580px',
          padding: '0',
          overflow: 'hidden',
          background: 'var(--bg-card)',
          zIndex: 100000,
          boxShadow: '0 20px 50px rgba(0,0,0,0.8), 0 0 30px var(--accent-a20)',
          border: '1px solid var(--border-accent)',
        }}
      >
        {/* Campo de Busca */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--pad-sm)',
            padding: 'var(--pad-sm) var(--pad-md)',
            borderBottom: '1px solid var(--border-color)',
            background: 'var(--bg-surface)',
          }}
        >
          <span style={{ color: 'var(--accent-hi)', fontSize: '18px' }} aria-hidden="true">
            ⌕
          </span>
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Digite um comando, tela ou atalho..."
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#fff',
              fontSize: 'var(--step-0)',
              fontFamily: 'var(--font-body)',
            }}
            aria-label="Buscar comandos ou telas"
          />
          <kbd
            style={{
              padding: '2px 8px',
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
            }}
          >
            Esc
          </kbd>
        </div>

        {/* Lista de Resultados */}
        <div
          style={{
            maxHeight: '340px',
            overflowY: 'auto',
            padding: 'var(--pad-xs)',
          }}
          role="listbox"
        >
          {filteredCommands.length === 0 ? (
            <div style={{ padding: 'var(--pad-lg)', textAlign: 'center', color: 'var(--text-muted)' }}>
              Nenhum comando ou tela encontrado para "{searchQuery}".
            </div>
          ) : (
            filteredCommands.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px var(--pad-sm)',
                    borderRadius: 'var(--radius-sm)',
                    cursor: item.ready !== false ? 'pointer' : 'default',
                    opacity: item.ready !== false ? 1 : 0.6,
                    background: isSelected ? 'var(--accent-a10)' : 'transparent',
                    border: `1px solid ${isSelected ? 'var(--border-accent)' : 'transparent'}`,
                    transition: 'background var(--dur-fast) ease, border-color var(--dur-fast) ease',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1, paddingRight: 'var(--pad-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: 'var(--step--1)',
                          color: isSelected ? '#ffffff' : 'var(--text-primary)',
                          fontWeight: 500,
                        }}
                      >
                        {item.label}
                      </span>
                      {item.ready === false && (
                        <Badge variant="neutral" style={{ fontSize: '9px', padding: '1px 5px' }}>
                          Onda B
                        </Badge>
                      )}
                    </div>
                    {item.description && (
                      <div
                        style={{
                          fontSize: 'var(--step--2)',
                          color: 'var(--text-muted)',
                          marginTop: '2px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.description}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    {item.shortcut && (
                      <kbd
                        style={{
                          padding: '2px 6px',
                          background: 'var(--bg-raised)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--accent-hi)',
                        }}
                      >
                        {item.shortcut}
                      </kbd>
                    )}
                    {item.ready !== false && (
                      <span style={{ fontSize: '11px', color: 'var(--text-faint)' }}>↵</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Rodapé de Dicas de Teclado */}
        <div
          style={{
            padding: '8px var(--pad-md)',
            borderTop: '1px solid var(--border-color)',
            background: 'var(--bg-surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: 'var(--text-faint)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <span>Pressione ? para ajuda rápida de atalhos</span>
          <span>Navegue com g + letra (ex: g c para comando)</span>
        </div>
      </div>
    </div>
  );
};

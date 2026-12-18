'use client';

// Menu do usuário no topo de todas as telas: foto e nome de quem está logado, "Trocar de usuário" e "Sair".
// Existe para ninguém ficar preso na conta do outro (o ícone de sair do menu lateral era pequeno demais).
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, UserRound } from 'lucide-react';
import { Insignia, TituloDoUsuario } from './Insignia';

export interface UserMenuProps {
  nome: string;
  avatar?: string;
  titulo?: string;
  onLogout: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ nome, avatar, titulo, onLogout }) => {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (raiz.current && !raiz.current.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false);
    };
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('mousedown', fora);
      document.removeEventListener('keydown', tecla);
    };
  }, [aberto]);

  const item: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    minHeight: '44px',
    padding: '0 14px',
    textAlign: 'left',
    color: 'var(--text-primary)',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: 'var(--step--1)',
  };

  return (
    <div ref={raiz} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={`Menu do usuário ${nome}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          minHeight: '40px',
          padding: '0 10px 0 4px',
          border: '1px solid var(--border-color)',
          borderRadius: '999px',
          background: 'rgba(8, 7, 12, 0.6)',
          color: 'var(--text-primary)',
          cursor: 'pointer',
        }}
      >
        <Insignia titulo={titulo} avatar={avatar} tamanho={32} />
        <span className="s-user-chip-nome" style={{ fontSize: 'var(--step--1)', fontWeight: 600, maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {nome}
        </span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {aberto ? (
        <div
          role="menu"
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 6px)',
            minWidth: '230px',
            zIndex: 60,
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(12, 10, 18, 0.97)',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderBottom: '1px solid var(--border-color)' }}>
            <Insignia titulo={titulo} avatar={avatar} tamanho={44} />
            <span style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
              <TituloDoUsuario titulo={titulo} tamanho={12} />
              <strong style={{ color: 'var(--text-primary)', fontSize: 'var(--step--1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nome}</strong>
            </span>
          </div>
          <button type="button" role="menuitem" style={item} onClick={() => { setAberto(false); onLogout(); }}>
            <UserRound size={16} aria-hidden="true" /> Trocar de usuário
          </button>
          <button type="button" role="menuitem" style={{ ...item, color: 'var(--danger)' }} onClick={() => { setAberto(false); onLogout(); }}>
            <LogOut size={16} aria-hidden="true" /> Sair
          </button>
        </div>
      ) : null}
    </div>
  );
};

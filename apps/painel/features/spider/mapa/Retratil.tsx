'use client';

// Um grupo de controles que recolhe: sobra só a alça com o nome, e o estado fica lembrado neste navegador (localStorage, com
// try/catch: sem ele o grupo abre aberto). Usado em todos os controles sobre o mapa.
import React, { useEffect, useState } from 'react';
import estilos from './mapa.module.css';

const CHAVE = (id: string) => `sintetica:spider:mapa:retratil:${id}`;

export function lembrado(id: string, padrao: boolean): boolean {
  try {
    const v = window.localStorage.getItem(CHAVE(id));
    return v === null ? padrao : v === '1';
  } catch {
    return padrao;
  }
}

export function lembrar(id: string, aberto: boolean): void {
  try {
    window.localStorage.setItem(CHAVE(id), aberto ? '1' : '0');
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
}

export function Retratil({ id, rotulo, className, padrao = true, estatico = false, fechaNoCelular = false, children }: { id: string; rotulo: string; className?: string; padrao?: boolean; estatico?: boolean; fechaNoCelular?: boolean; children: React.ReactNode }) {
  const [aberto, setAberto] = useState(padrao);
  // em tela pequena os grupos marcados começam recolhidos (o mapa fica livre); o que a pessoa abrir ou fechar fica lembrado
  useEffect(() => setAberto(lembrado(id, padrao && !(fechaNoCelular && window.innerWidth < 720))), [id, padrao, fechaNoCelular]);
  const alternar = () => {
    setAberto((v) => {
      lembrar(id, !v);
      return !v;
    });
  };
  return (
    <div className={`${estilos.retratil} ${estatico ? estilos.estatico : ''} ${className ?? ''}`} data-aberto={aberto} onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className={estilos.alca} onClick={alternar} aria-expanded={aberto} aria-controls={`painel-${id}`}>
        <span aria-hidden="true" className={estilos.seta}>
          {aberto ? '▾' : '▸'}
        </span>
        {rotulo}
      </button>
      {aberto ? (
        <div id={`painel-${id}`} className={estilos.retratilCorpo}>
          {children}
        </div>
      ) : null}
    </div>
  );
}

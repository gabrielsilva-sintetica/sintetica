'use client';

// Um grupo de controles que recolhe: sobra só a alça com o nome, e o estado fica lembrado neste navegador (localStorage, com
// try/catch: sem ele o grupo abre aberto). Motor compartilhado: o mapa do Spider, a galáxia e o /universo usam este mesmo
// componente; cada um passa o prefixo da chave de armazenamento e, se quiser, o CSS module com as classes (`retratil`,
// `estatico`, `retratilCorpo`, `alca`, `seta`), para o grupo herdar a posição e o visual da tela onde está.
import React, { useEffect, useState } from 'react';
import padrao_ from './retratil.module.css';

export type EstilosDoRetratil = Record<string, string>;

export const PREFIXO_PADRAO = 'sintetica:universo:retratil:';

export function lembrado(id: string, padrao: boolean, prefixo = PREFIXO_PADRAO): boolean {
  try {
    const v = window.localStorage.getItem(prefixo + id);
    return v === null ? padrao : v === '1';
  } catch {
    return padrao;
  }
}

export function lembrar(id: string, aberto: boolean, prefixo = PREFIXO_PADRAO): void {
  try {
    window.localStorage.setItem(prefixo + id, aberto ? '1' : '0');
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
}

export interface RetratilProps {
  id: string;
  rotulo: string;
  className?: string;
  padrao?: boolean;
  estatico?: boolean;
  /** em tela pequena (menos de 720 px) o grupo começa recolhido, se a pessoa ainda não escolheu */
  fechaNoCelular?: boolean;
  prefixo?: string;
  estilos?: EstilosDoRetratil;
  children: React.ReactNode;
}

export function Retratil({ id, rotulo, className, padrao = true, estatico = false, fechaNoCelular = false, prefixo = PREFIXO_PADRAO, estilos = padrao_, children }: RetratilProps) {
  const [aberto, setAberto] = useState(padrao);
  useEffect(() => setAberto(lembrado(id, padrao && !(fechaNoCelular && window.innerWidth < 720), prefixo)), [id, padrao, fechaNoCelular, prefixo]);
  const alternar = () => {
    setAberto((v) => {
      lembrar(id, !v, prefixo);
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

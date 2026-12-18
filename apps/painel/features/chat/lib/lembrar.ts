'use client';

// Estado de tela que o chat lembra entre visitas (lateral retraída, pastas fechadas). Guardado no navegador de quem usa:
// é conveniência, então qualquer falha do armazenamento (janela privada, bloqueio) cai no valor padrão sem erro.
import { useCallback, useEffect, useState } from 'react';

export function lerLembrado<T>(chave: string, padrao: T): T {
  try {
    const bruto = window.localStorage.getItem(chave);
    return bruto === null ? padrao : (JSON.parse(bruto) as T);
  } catch {
    return padrao;
  }
}

export function gravarLembrado(chave: string, valor: unknown): void {
  try {
    window.localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento: o estado vale só nesta visita */
  }
}

/** Como useState, mas lembra o valor. Começa no padrão (igual no servidor e no navegador) e lê o guardado ao montar. */
export function useLembrado<T>(chave: string, padrao: T): [T, (v: T | ((anterior: T) => T)) => void] {
  const [valor, setValor] = useState<T>(padrao);
  useEffect(() => {
    setValor(lerLembrado(chave, padrao));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);
  const mudar = useCallback(
    (v: T | ((anterior: T) => T)) => {
      setValor((anterior) => {
        const novo = typeof v === 'function' ? (v as (a: T) => T)(anterior) : v;
        gravarLembrado(chave, novo);
        return novo;
      });
    },
    [chave],
  );
  return [valor, mudar];
}

export const CHAVES_DO_CHAT = {
  lista: 'sintetica.chat.lista-recolhida',
  atividade: 'sintetica.chat.atividade-recolhida',
  pastas: 'sintetica.chat.pastas-fechadas',
} as const;

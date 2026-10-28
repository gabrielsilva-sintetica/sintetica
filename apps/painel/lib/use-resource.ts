'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { emDemonstracao } from './demo';
import { isAbort, mensagemDeErro } from './http';

export interface UseResourceOptions<T> {
  /** Busca de verdade na API (via BFF). */
  load: (signal: AbortSignal) => Promise<T>;
  /** Dado de exemplo. Só é chamado quando a chave de demonstração está ligada. */
  demo?: () => Promise<T>;
  /** Muda a chave para refazer a busca com outros parâmetros (ex.: período). */
  key?: string | number;
}

export interface ResourceResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  /** true quando `data` veio do ramo de demonstração. */
  demo: boolean;
  /** Refaz a busca mostrando o estado de carregamento (botão "Tentar de novo"). */
  reload: () => void;
  /** Refaz a busca sem piscar a tela; erro silencioso mantém o que já está na tela. */
  refresh: () => void;
  setData: (valor: T | null | ((anterior: T | null) => T | null)) => void;
}

interface Estado<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  demo: boolean;
}

/**
 * Estado de uma busca: carregando, erro (com reload), dados. Nunca cai em fixture quando a API falha:
 * o erro fica visível. `data` só vem do ramo de demonstração se a chave estiver ligada.
 */
export function useResource<T>(options: UseResourceOptions<T>): ResourceResult<T> {
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [estado, setEstado] = useState<Estado<T>>({ data: null, loading: true, error: null, demo: false });
  const execucaoRef = useRef(0);
  const controleRef = useRef<AbortController | null>(null);

  const executar = useCallback(async (silencioso: boolean) => {
    const execucao = ++execucaoRef.current;
    controleRef.current?.abort();
    const controle = new AbortController();
    controleRef.current = controle;
    if (!silencioso) setEstado((s) => ({ ...s, loading: true, error: null }));

    const { load, demo } = optionsRef.current;
    const emDemo = emDemonstracao() && !!demo;
    try {
      const data = emDemo ? await demo!() : await load(controle.signal);
      if (execucao !== execucaoRef.current) return;
      setEstado({ data, loading: false, error: null, demo: emDemo });
    } catch (err) {
      if (isAbort(err) || execucao !== execucaoRef.current) return;
      if (silencioso) return;
      setEstado({ data: null, loading: false, error: mensagemDeErro(err), demo: false });
    }
  }, []);

  useEffect(() => {
    void executar(false);
    return () => {
      execucaoRef.current++;
      controleRef.current?.abort();
    };
  }, [executar, options.key]);

  const reload = useCallback(() => void executar(false), [executar]);
  const refresh = useCallback(() => void executar(true), [executar]);
  const setData = useCallback((valor: T | null | ((anterior: T | null) => T | null)) => {
    setEstado((s) => ({
      ...s,
      data: typeof valor === 'function' ? (valor as (a: T | null) => T | null)(s.data) : valor,
    }));
  }, []);

  return { ...estado, reload, refresh, setData };
}

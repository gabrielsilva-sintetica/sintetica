'use client';

import { useCallback, useState } from 'react';
import { buscarConexoes, verificarConexaoNaApi } from './api';
import type { ConnectionRecord } from './types';
import { emDemonstracao } from '../../lib/demo';
import { mensagemDeErro } from '../../lib/http';
import { useResource } from '../../lib/use-resource';

async function carregarDemo(): Promise<ConnectionRecord[]> {
  if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
  const { carregarDemoConexoes } = await import('./demonstracao');
  return carregarDemoConexoes();
}

export interface ResultadoDaVerificacao {
  ok: boolean;
  mensagem: string;
}

export function useConnections() {
  const recurso = useResource<ConnectionRecord[]>({ load: buscarConexoes, demo: carregarDemo });
  const { setData, refresh } = recurso;
  const [verificando, setVerificando] = useState<Record<string, boolean>>({});
  const [resultados, setResultados] = useState<Record<string, ResultadoDaVerificacao>>({});

  /** "Verificar agora": dispara direto, sem diálogo. O servidor faz a checagem e devolve status e resultado. */
  const verificar = useCallback(
    async (slug: string) => {
      setVerificando((v) => ({ ...v, [slug]: true }));
      setResultados((r) => {
        const { [slug]: _descartado, ...resto } = r;
        return resto;
      });
      if (recurso.demo) {
        setResultados((r) => ({ ...r, [slug]: { ok: true, mensagem: 'Demonstração: nenhuma verificação real foi feita.' } }));
        setVerificando((v) => ({ ...v, [slug]: false }));
        return;
      }
      try {
        const novo = await verificarConexaoNaApi(slug);
        setData((prev) => (prev ? prev.map((c) => (c.slug === slug ? { ...c, ...novo, last_check_result: novo.last_check_result ?? c.last_check_result } : c)) : prev));
        setResultados((r) => ({ ...r, [slug]: { ok: novo.status !== 'down', mensagem: `Verificação concluída: ${novo.status}.` } }));
        refresh(); // traz last_check_result completo da lista
      } catch (err) {
        setResultados((r) => ({ ...r, [slug]: { ok: false, mensagem: mensagemDeErro(err) } }));
      } finally {
        setVerificando((v) => ({ ...v, [slug]: false }));
      }
    },
    [recurso.demo, setData, refresh],
  );

  return {
    connections: recurso.data ?? SEM_CONEXOES,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
    reload: recurso.reload,
    verificar,
    verificando,
    resultados,
  };
}

const SEM_CONEXOES: ConnectionRecord[] = [];

'use client';

import { useCallback, useState } from 'react';
import { salvarExpiracaoNaApi, verificarConexaoNaApi } from './api';
import { buscarConexoesEmCache, invalidarConexoes } from './cache-de-conexoes';
import { avisarMudancaDeChaves } from './sinal-de-chaves';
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

export interface ErroDeValidade {
  mensagem: string;
  /** o valor que se tentava gravar, para o "Tentar de novo" repetir */
  valor: string | null;
}

export function useConnections() {
  const recurso = useResource<ConnectionRecord[]>({ load: buscarConexoesEmCache, demo: carregarDemo });
  const { setData } = recurso;
  // Depois de mudar uma conexão (ou "Tentar de novo"), a releitura vai à API: esquece o cache comum antes.
  const refresh = useCallback(() => {
    invalidarConexoes();
    recurso.refresh();
  }, [recurso.refresh]);
  const reload = useCallback(() => {
    invalidarConexoes();
    recurso.reload();
  }, [recurso.reload]);
  const [verificando, setVerificando] = useState<Record<string, boolean>>({});
  const [resultados, setResultados] = useState<Record<string, ResultadoDaVerificacao>>({});
  const [salvandoValidade, setSalvandoValidade] = useState<Record<string, boolean>>({});
  const [erroDeValidade, setErroDeValidade] = useState<Record<string, ErroDeValidade>>({});
  const [validadeSalva, setValidadeSalva] = useState<Record<string, string>>({});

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

  /** Grava a validade da chave ('AAAA-MM-DD' ou null = sem expiração). Depois de salvar, a faixa global atualiza. */
  const salvarExpiracao = useCallback(
    async (slug: string, valor: string | null) => {
      setSalvandoValidade((v) => ({ ...v, [slug]: true }));
      setErroDeValidade((e) => {
        const { [slug]: _descartado, ...resto } = e;
        return resto;
      });
      setValidadeSalva((m) => {
        const { [slug]: _descartado, ...resto } = m;
        return resto;
      });
      try {
        if (!recurso.demo) await salvarExpiracaoNaApi(slug, valor);
        setData((prev) => (prev ? prev.map((c) => (c.slug === slug ? { ...c, expires_at: valor ?? undefined } : c)) : prev));
        setValidadeSalva((m) => ({ ...m, [slug]: valor === null ? 'Marcada como sem expiração.' : 'Validade salva.' }));
        if (!recurso.demo) {
          avisarMudancaDeChaves();
          refresh();
        }
      } catch (err) {
        setErroDeValidade((e) => ({ ...e, [slug]: { mensagem: mensagemDeErro(err), valor } }));
      } finally {
        setSalvandoValidade((v) => ({ ...v, [slug]: false }));
      }
    },
    [recurso.demo, setData, refresh],
  );

  return {
    connections: recurso.data ?? SEM_CONEXOES,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
    reload,
    verificar,
    verificando,
    resultados,
    salvarExpiracao,
    salvandoValidade,
    erroDeValidade,
    validadeSalva,
  };
}

const SEM_CONEXOES: ConnectionRecord[] = [];

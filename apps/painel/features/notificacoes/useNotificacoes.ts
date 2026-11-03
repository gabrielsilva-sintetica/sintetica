'use client';

import { useCallback, useState } from 'react';
import { buscarNotificacoes, marcarNotificacaoNaApi, type EstadoDaNotificacao, type FiltroDeNotificacoes, type Notificacao } from './api';
import { mensagemDeErro } from '../../lib/http';
import { useResource } from '../../lib/use-resource';

/** Lista de notificações do filtro e a ação de marcar (vista, resolvida, reaberta); depois de marcar, relê sem piscar a tela. */
export function useNotificacoes(filtro: FiltroDeNotificacoes) {
  const recurso = useResource<Notificacao[]>({ load: (signal) => buscarNotificacoes(filtro, signal), key: filtro });
  const { refresh } = recurso;
  const [marcando, setMarcando] = useState<Record<string, boolean>>({});
  const [erroAoMarcar, setErroAoMarcar] = useState<string | null>(null);

  const marcar = useCallback(
    async (id: string, estado: EstadoDaNotificacao) => {
      setMarcando((m) => ({ ...m, [id]: true }));
      setErroAoMarcar(null);
      try {
        await marcarNotificacaoNaApi(id, estado);
        refresh();
      } catch (err) {
        setErroAoMarcar(mensagemDeErro(err));
      } finally {
        setMarcando((m) => ({ ...m, [id]: false }));
      }
    },
    [refresh],
  );

  return { notificacoes: recurso.data ?? [], loading: recurso.loading, error: recurso.error, reload: recurso.reload, marcar, marcando, erroAoMarcar };
}

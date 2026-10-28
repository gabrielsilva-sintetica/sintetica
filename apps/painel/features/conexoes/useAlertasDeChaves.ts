'use client';

import { useEffect, useMemo, useState } from 'react';
import { buscarConexoes } from './api';
import { type AlertaDeChave, calcularAlertas } from './chaves';
import { aoMudarChaves } from './sinal-de-chaves';
import { emDemonstracao } from '../../lib/demo';
import { isAbort } from '../../lib/http';
import type { ConnectionRecord } from './types';

const A_CADA_MS = 10 * 60 * 1000;

/**
 * Chaves vencidas ou perto de vencer. Busca as conexões por conta própria e em silêncio: se a API falhar, não
 * aparece nada (a página que está aberta cuida dos próprios erros). Atualiza quando a validade muda na tela de
 * Conexões, quando a aba volta ao foco e a cada 10 minutos. Na demonstração não busca nada.
 */
export function useAlertasDeChaves(): { alertas: AlertaDeChave[] } {
  const [conexoes, setConexoes] = useState<Pick<ConnectionRecord, 'slug' | 'name' | 'expires_at'>[]>([]);
  const [agora, setAgora] = useState<Date>(() => new Date());

  useEffect(() => {
    if (emDemonstracao()) return;
    let ativo = true;
    let controle = new AbortController();

    const carregar = () => {
      controle.abort();
      controle = new AbortController();
      buscarConexoes(controle.signal)
        .then((lista) => {
          if (!ativo) return;
          setConexoes(lista);
          setAgora(new Date());
        })
        .catch((err) => {
          if (!isAbort(err)) {
            /* silencioso: o aviso é um extra, não pode atrapalhar a página */
          }
        });
    };

    carregar();
    const desligarSinal = aoMudarChaves(carregar);
    const timer = setInterval(carregar, A_CADA_MS);
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') carregar();
    };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      ativo = false;
      controle.abort();
      desligarSinal();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', aoVoltar);
    };
  }, []);

  const alertas = useMemo(() => calcularAlertas(conexoes, agora), [conexoes, agora]);
  return { alertas };
}

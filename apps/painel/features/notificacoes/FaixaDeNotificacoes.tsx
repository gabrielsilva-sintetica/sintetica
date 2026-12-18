'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { buscarNotificacoes, contarAbertas } from './api';
import { emDemonstracao } from '../../lib/demo';

const A_CADA_MS = 60 * 1000;

/** Quantas notificações urgentes estão abertas. Busca em silêncio (se a API falhar, nada aparece) a cada minuto e quando a aba volta ao foco. */
export function useUrgentesAbertas(): number {
  const [urgentes, setUrgentes] = useState(0);
  useEffect(() => {
    if (emDemonstracao()) return;
    let ativo = true;
    let controle = new AbortController();
    const carregar = () => {
      controle.abort();
      controle = new AbortController();
      buscarNotificacoes('abertas', controle.signal)
        .then((lista) => {
          if (ativo) setUrgentes(contarAbertas(lista).urgentes);
        })
        .catch(() => {
          /* silencioso: a faixa é um extra, não pode atrapalhar a página */
        });
    };
    carregar();
    const timer = setInterval(carregar, A_CADA_MS);
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') carregar();
    };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      ativo = false;
      controle.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', aoVoltar);
    };
  }, []);
  return urgentes;
}

/**
 * Faixa global do painel: aparece enquanto houver notificação URGENTE aberta (pendência que só o Gabriel resolve) e leva à tela
 * de Notificações. Só aviso: não é modal, não trava a navegação e some sozinha quando a pendência é resolvida.
 */
export function FaixaDeNotificacoes({ oculto = false }: { oculto?: boolean }) {
  const urgentes = useUrgentesAbertas();
  if (oculto || urgentes === 0) return null;
  return (
    <div role="alert" data-testid="faixa-de-notificacoes" style={{ marginBottom: 'var(--pad-md)' }}>
      <Link
        href="/notificacoes"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          padding: '8px 12px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--danger)',
          borderLeftWidth: '4px',
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
          fontSize: '13px',
          textDecoration: 'none',
        }}
      >
        <span>
          <strong style={{ color: 'var(--danger)' }}>{urgentes === 1 ? '1 notificação urgente' : `${urgentes} notificações urgentes`}</strong> precisa{urgentes === 1 ? '' : 'm'} de você.
        </span>
        <span style={{ textDecoration: 'underline' }}>Abrir notificações</span>
      </Link>
    </div>
  );
}

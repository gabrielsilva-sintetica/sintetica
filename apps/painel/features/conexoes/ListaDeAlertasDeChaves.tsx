'use client';

import React from 'react';
import Link from 'next/link';
import type { AlertaDeChave } from './chaves';
import { useAlertasDeChaves } from './useAlertasDeChaves';

const AMARELO = '#facc15';
const VERMELHO = 'var(--danger)';

export function corDoNivel(nivel: AlertaDeChave['nivel']): string {
  return nivel === 'atencao' ? AMARELO : VERMELHO;
}

/** Uma linha por chave. Amarela até 14 dias; vermelha se vencida ou a até 3 dias. Só aviso: não bloqueia nada. */
export function ListaDeAlertasDeChaves({ alertas }: { alertas: AlertaDeChave[] }) {
  if (alertas.length === 0) return null;
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {alertas.map((a) => (
        <li
          key={a.slug}
          data-testid="alerta-de-chave"
          data-nivel={a.nivel}
          data-slug={a.slug}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${corDoNivel(a.nivel)}`,
            borderLeftWidth: '4px',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            fontSize: '13px',
          }}
        >
          <span>
            <strong style={{ color: corDoNivel(a.nivel), marginRight: '6px' }}>{a.nivel === 'vencida' ? 'Chave vencida' : 'Chave vencendo'}</strong>
            {a.mensagem}
          </span>
          <Link href="/conexoes" style={{ color: corDoNivel(a.nivel), fontWeight: 600, textDecoration: 'underline', whiteSpace: 'nowrap' }}>
            Abrir Conexões
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Cartão curto no topo da home (a faixa global fica escondida na home para não repetir o aviso). */
export function CartaoDeChavesVencendo() {
  const { alertas } = useAlertasDeChaves();
  if (alertas.length === 0) return null;
  return (
    <section aria-label="Chaves perto de vencer" data-testid="cartao-de-chaves">
      <ListaDeAlertasDeChaves alertas={alertas} />
    </section>
  );
}

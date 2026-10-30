'use client';

// O Edwin flutuante (pedido do Gabriel, 2026-10-30): acima do Vega, em toda tela menos a do próprio Edwin. O clique
// abre a página do Edwin já com o contexto do que está aberto (o cliente da página, o negócio da gaveta do CRM, o
// projeto) e começa a gravar. `BotaoDoEdwin` é o mesmo atalho dentro das telas (Cliente, CRM e Conversa).

import React from 'react';
import { useRouter } from 'next/navigation';
import { EdwinMarca } from './EdwinMarca';
import { type OrigemDoEdwin, linkDoEdwin } from './api';
import { type FocoDoVega, useFocoAtual } from '../../lib/foco-do-vega';
import { tocarSom } from '../../lib/sons';
import styles from './edwin.module.css';

/** Contexto do Edwin a partir do que a tela registrou para o Vega (exportado para teste). */
export function contextoDoFoco(foco: FocoDoVega | null, rota: string): { origem: OrigemDoEdwin; cliente?: string; projeto?: string; negocio?: string } {
  const d = foco?.dados ?? {};
  const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);
  const origem: OrigemDoEdwin = rota.startsWith('/clientes/crm')
    ? 'crm'
    : rota.startsWith('/chat')
      ? 'chat'
      : rota.startsWith('/clientes/')
        ? 'cliente'
        : rota.startsWith('/projetos')
          ? 'projeto'
          : 'flutuante';
  return { origem, cliente: str(d.cliente), projeto: str(d.projeto) ?? str(d.project), negocio: str(d.negocio_id) };
}

export function BotaoDoEdwin({
  origem,
  cliente,
  projeto,
  negocio,
  rotulo = 'Gravar com o Edwin',
}: {
  origem: OrigemDoEdwin;
  cliente?: string | null;
  projeto?: string | null;
  negocio?: string | null;
  rotulo?: string;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={styles.atalho}
      onClick={() => {
        tocarSom('edwinRec');
        router.push(linkDoEdwin({ origem, cliente, projeto, negocio, gravar: true }));
      }}
    >
      <EdwinMarca tamanho={26} /> {rotulo}
    </button>
  );
}

export function EdwinFlutuante({ rota }: { rota: string }) {
  const router = useRouter();
  const foco = useFocoAtual();
  if (rota === '/edwin' || rota.startsWith('/edwin?')) return null;
  const c = contextoDoFoco(foco, rota);
  const sobre = foco ? `${foco.tipo}: ${foco.titulo}` : 'sem contexto';
  return (
    <button
      type="button"
      className={styles.botaoFlutuante}
      aria-label={`Gravar com o Edwin (${sobre})`}
      onClick={() => {
        tocarSom('edwinRec');
        router.push(linkDoEdwin({ ...c, gravar: true }));
      }}
    >
      <EdwinMarca tamanho={34} />
      <span className={styles.dica}>Gravar com o Edwin · {sobre}</span>
    </button>
  );
}

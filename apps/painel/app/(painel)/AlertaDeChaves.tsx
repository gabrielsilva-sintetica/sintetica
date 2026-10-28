'use client';

import React from 'react';
import { ListaDeAlertasDeChaves } from '../../features/conexoes/ListaDeAlertasDeChaves';
import { useAlertasDeChaves } from '../../features/conexoes/useAlertasDeChaves';

function Faixa() {
  const { alertas } = useAlertasDeChaves();
  if (alertas.length === 0) return null;
  return (
    <div role="status" aria-live="polite" aria-label="Chaves perto de vencer" data-testid="faixa-de-chaves" style={{ marginBottom: 'var(--pad-md)' }}>
      <ListaDeAlertasDeChaves alertas={alertas} />
    </div>
  );
}

/**
 * Faixa global do grupo (painel): aparece quando alguma chave está vencida ou a até 14 dias do vencimento, uma linha
 * por chave. Só aviso: não é modal, não trava a navegação e some sozinha quando a validade é atualizada.
 * Na home (`oculto`) quem mostra é o cartão do topo da página, para o aviso não ficar repetido.
 */
export function AlertaDeChaves({ oculto = false }: { oculto?: boolean }) {
  if (oculto) return null;
  return <Faixa />;
}

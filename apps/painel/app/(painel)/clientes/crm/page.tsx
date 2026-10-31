import React, { Suspense } from 'react';
import { Crm } from '../../../../features/clientes';

export const metadata = {
  title: 'CRM | Painel Sintetica',
  description: 'Esteira comercial: Entrada, Em contato, Follow-up, Em proposta e Fechado.',
};

export default function CrmPage() {
  return (
    <Suspense fallback={null}>
      <Crm />
    </Suspense>
  );
}

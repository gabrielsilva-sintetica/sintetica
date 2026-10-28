import React from 'react';
import { ClienteDetalhe } from '../../../../features/clientes';

export const metadata = {
  title: 'Cliente | Painel Sintetica',
  description: 'Andamento, contexto, escopo, pesquisa e atividades de um cliente.',
};

// Next 16: `params` chega como Promise.
export default async function ClientePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ClienteDetalhe slug={decodeURIComponent(slug)} />;
}

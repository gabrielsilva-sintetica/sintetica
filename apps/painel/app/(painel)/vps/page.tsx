import React, { Suspense } from 'react';
import { VpsPagina } from '../../../features/vps/VpsPagina';

export const metadata = {
  title: 'VPS | Painel Sintetica',
  description: 'A fila de pedidos do painel para o Claude Code da VPS: Edwin, Distilla, o diagnóstico do Spider e a Oficina GPT, com o uso da assinatura.',
};

export default function VpsPage() {
  return (
    <Suspense fallback={null}>
      <VpsPagina />
    </Suspense>
  );
}

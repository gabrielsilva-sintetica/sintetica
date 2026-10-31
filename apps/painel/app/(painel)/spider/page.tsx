import React, { Suspense } from 'react';
import { SpiderPagina } from '../../../features/spider/SpiderPagina';

export const metadata = {
  title: 'Spider | Painel Sintetica',
  description: 'A teia dos agentes ao vivo: logs dos Diretores, casos, filas, fluxo em paralelo e as sondas da máquina.',
};

export default function SpiderPage() {
  return (
    <Suspense fallback={null}>
      <SpiderPagina />
    </Suspense>
  );
}

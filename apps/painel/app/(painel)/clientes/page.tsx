import React, { Suspense } from 'react';
import { Carteira } from '../../../features/clientes';

export const metadata = {
  title: 'Carteira | Painel Sintetica',
  description: 'Clientes da Sintetica e as tarefas que o Vega executa para cada um.',
};

export default function CarteiraPage() {
  return (
    <Suspense fallback={null}>
      <Carteira />
    </Suspense>
  );
}

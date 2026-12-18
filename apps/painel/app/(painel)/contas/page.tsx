import React from 'react';
import { Contas } from '../../../features/contas/Contas';

export const metadata = {
  title: 'Contas | Painel Sintetica',
  description: 'Todas as contas dos agentes por tipo, as vagas aguardando login e o assistente que adiciona uma conta pelo Atlas.',
};

export default function ContasPage() {
  return <Contas />;
}

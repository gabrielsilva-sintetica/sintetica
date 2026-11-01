import React from 'react';
import { Creditos } from '../../../features/creditos/Creditos';

export const metadata = {
  title: 'Créditos da API | Painel Sintetica',
  description: 'Gasto da API do Claude, saldo estimado, aviso de crédito acabando e atalho para carregar no Console.',
};

export default function CreditosPage() {
  return <Creditos />;
}

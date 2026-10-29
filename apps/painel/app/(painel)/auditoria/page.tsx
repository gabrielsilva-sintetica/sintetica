import React from 'react';
import { Auditoria } from '../../../features/auditoria/Auditoria';

export const metadata = {
  title: 'Auditoria | Painel Sintetica',
  description: 'Usuários ativos, o que cada um fez no painel e o limite do Vega por usuário.',
};

export default function AuditoriaPage() {
  return <Auditoria />;
}

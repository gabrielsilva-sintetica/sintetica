import React from 'react';
import { NotificacoesTela } from '../../../features/notificacoes/NotificacoesTela';

export const metadata = {
  title: 'Notificações | Sintetica A2A',
  description: 'Pendências que pedem uma ação sua e avisos dos agentes.',
};

export default function NotificacoesPage() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <NotificacoesTela />
    </div>
  );
}

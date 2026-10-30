import React from 'react';
import { WorkersDashboard } from '../../../features/workers/WorkersDashboard';

export const metadata = {
  title: 'Workers & Sessões Web | Painel Sintetica',
  description: 'Sessões de navegador e automações web operadas pelo Grok, Claude e agentes conectados.',
};

export default function WorkersPage() {
  return <WorkersDashboard />;
}

import React from 'react';
import { VmsDashboard } from '../../../features/vms/VmsDashboard';

export const metadata = {
  title: 'Máquinas virtuais | Painel Sintetica',
  description: 'Instâncias remotas do Google Colab, Cursor Cloud e Origin operadas pela frota de IA.',
};

export default function VmsPage() {
  return <VmsDashboard />;
}

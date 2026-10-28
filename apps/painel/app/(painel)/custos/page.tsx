import React from 'react';
import { CostDashboard } from '../../../features/custos/CostDashboard';

export const metadata = {
  title: 'Custos e Uso de LLM | Sintetica A2A',
  description: 'Consumo de LLM por dia, camada e modelo, com leitura de cache.',
};

export default function CustosPage() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <CostDashboard />
    </div>
  );
}

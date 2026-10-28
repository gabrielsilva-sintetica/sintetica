import React from 'react';
import { CostDashboard } from '../../../features/custos/CostDashboard';
import { MOCK_COST_DATA } from '../../../features/custos/mock-custos';

export const metadata = {
  title: 'Custos e Uso de LLM | Sintetica A2A',
  description: 'Métricas financeiras por camada, consumo diário, tetos e telemetria de cache.',
};

export default function CustosPage() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <CostDashboard initialData={MOCK_COST_DATA} />
    </div>
  );
}

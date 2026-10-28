import React from 'react';
import { ContinuityDashboard } from '../../../features/continuidade/ContinuityDashboard';

export const metadata = {
  title: 'Continuidade e Retomada | Sintetica A2A',
  description: 'Documentos vivos de memória, sessões, diffs e despacho de pacotes de retomada.',
};

export default function ContinuidadePage() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <ContinuityDashboard />
    </div>
  );
}

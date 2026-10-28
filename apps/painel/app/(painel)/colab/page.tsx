import React from 'react';
import { ColabDashboard } from '../../../features/colab/ColabDashboard';
import { MOCK_COLAB_JOBS, MOCK_COLAB_SUMMARY } from '../../../features/colab/mock-colab';

export const metadata = {
  title: 'Google Colab — Sessões e Runtimes | Sintetica A2A',
  description: 'Monitoramento de jobs no Colab, consumo de CUs, logs e artefatos.',
};

export default function ColabPage() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <ColabDashboard initialJobs={MOCK_COLAB_JOBS} summary={MOCK_COLAB_SUMMARY} />
    </div>
  );
}

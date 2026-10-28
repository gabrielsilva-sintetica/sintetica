import React from 'react';
import { ConnectionsDashboard } from '../../../features/conexoes/ConnectionsDashboard';
import { MOCK_CONNECTIONS } from '../../../features/conexoes/mock-conexoes';

export const metadata = {
  title: 'Conexões e MCPs | Sintetica A2A',
  description: 'Saúde de APIs, CLIs, servidores MCP e webhooks sem vazamento de segredos.',
};

export default function ConexoesPage() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <ConnectionsDashboard initialConnections={MOCK_CONNECTIONS} />
    </div>
  );
}

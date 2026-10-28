import React from 'react';
import { ConnectionsDashboard } from '../../../features/conexoes/ConnectionsDashboard';

export const metadata = {
  title: 'Conexões e MCPs | Sintetica A2A',
  description: 'Saúde de APIs, CLIs, servidores MCP e webhooks.',
};

export default function ConexoesPage() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <ConnectionsDashboard />
    </div>
  );
}

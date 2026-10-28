import React from 'react';
import type { Metadata } from 'next';
import '@painel/ui/globals.css';

export const metadata: Metadata = {
  title: 'Sintetica — Painel A2A',
  description: 'Painel de controle e orquestração multi-agêntica da Sintetica.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" style={{ colorScheme: 'dark' }}>
      <body style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-primary)', minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  );
}

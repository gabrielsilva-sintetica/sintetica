import React from 'react';
import type { Metadata, Viewport } from 'next';
import '@painel/ui/globals.css';
import { AberturaDoSite } from '../features/vega/AberturaDoSite';

export const metadata: Metadata = {
  metadataBase: new URL('https://painel.sintetica.ai'),
  title: 'Sintetica — Painel A2A',
  description: 'Painel de controle e orquestração multi-agêntica da Sintetica.',
  applicationName: 'Sintetica A2A',
  authors: [{ name: 'Sintetica' }],
  icons: {
    icon: [
      { url: '/painel/brand/favicon.svg', type: 'image/svg+xml' },
      { url: '/painel/brand/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/painel/brand/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [
      { url: '/painel/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: 'Sintetica — Painel A2A',
    description: 'Painel de controle e orquestração multi-agêntica da Sintetica.',
    url: 'https://painel.sintetica.ai',
    siteName: 'Sintetica A2A',
    images: [
      {
        url: '/painel/brand/og-image.webp',
        width: 1200,
        height: 630,
        alt: 'Painel A2A da Sintetica com emblema e identidade visual oficial',
      },
    ],
    locale: 'pt_BR',
    type: 'website',
  },
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" style={{ colorScheme: 'dark' }}>
      <body
        style={{
          backgroundColor: 'var(--bg-main)',
          color: 'var(--text-primary)',
          minHeight: '100dvh',
        }}
      >
        <AberturaDoSite />
        {children}
      </body>
    </html>
  );
}

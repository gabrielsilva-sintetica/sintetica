import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Archivo, Cinzel, JetBrains_Mono } from 'next/font/google';
import './utilitarios.css';
import '@painel/ui/globals.css';
import { AberturaDoSite } from '../features/vega/AberturaDoSite';
import { PwaDoPainel } from '../components/pwa/PwaDoPainel';
import { SonsDaPlataforma } from '../components/sons/SonsDaPlataforma';

export const metadata: Metadata = {
  metadataBase: new URL('https://painel.sintetica.ai'),
  title: 'Sintetica — Painel A2A',
  description: 'Painel de controle e orquestração multi-agêntica da Sintetica.',
  applicationName: 'Sintetica A2A',
  appleWebApp: { capable: true, title: 'Painel A2A', statusBarStyle: 'black-translucent' },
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

// As fontes do site da Sintetica (Archivo com eixo de largura e JetBrains Mono), as mesmas variáveis dos tokens.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], display: 'swap', variable: '--font-archivo' });
// Fonte dos títulos dos sócios (Imperador, Rei, Diplomata): serifada de inscrição, só em palavras curtas.
const cinzel = Cinzel({ subsets: ['latin'], weight: ['600', '700', '800'], display: 'swap', variable: '--font-titulo' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-jetbrains' });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${jetbrainsMono.variable} ${cinzel.variable}`} style={{ colorScheme: 'dark' }}>
      <body
        style={{
          backgroundColor: 'var(--bg-main)',
          color: 'var(--text-primary)',
          minHeight: '100dvh',
        }}
      >
        <AberturaDoSite />
        {children}
        <PwaDoPainel />
        <SonsDaPlataforma />
      </body>
    </html>
  );
}

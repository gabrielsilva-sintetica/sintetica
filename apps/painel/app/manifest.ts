import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Sintetica — Painel A2A',
    short_name: 'Sintetica A2A',
    description: 'Painel de controle e orquestração multi-agêntica da Sintetica.',
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#000000',
    icons: [
      {
        src: '/painel/brand/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/painel/brand/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/painel/brand/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}

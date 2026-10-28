import type { MetadataRoute } from 'next';

// Manifesto do PWA (Next serve em /manifest.webmanifest, liberado no middleware). Com o service worker de
// public/sw.js e os ícones 192/512/maskable, o Chrome do celular e do tablet oferece "Instalar app"; o cartão de
// components/pwa/ dá o caminho também no iPhone/iPad (Safari) e quando o Chrome não entrega o evento.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Sintetica — Painel A2A',
    // Aparece embaixo do ícone; o Android corta por volta de 12 caracteres.
    short_name: 'Painel A2A',
    description: 'Painel de controle e orquestração multi-agêntica da Sintetica.',
    start_url: '/',
    scope: '/',
    // Sem barra de endereço, como aplicativo; mantém a barra de status do aparelho.
    display: 'standalone',
    // Celular em pé e tablet deitado: a orientação fica com o aparelho.
    orientation: 'any',
    background_color: '#000000',
    theme_color: '#000000',
    lang: 'pt-BR',
    dir: 'ltr',
    categories: ['business', 'productivity'],
    icons: [
      { src: '/painel/brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/painel/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      // A logo ocupa 60% da largura para sobreviver ao recorte do Android (círculo, squircle).
      { src: '/painel/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/painel/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import '@/styles/components.css';
import '@/styles/sections.css';
import { site, siteUrl, nav } from '@/lib/site';
import { Header } from '@/components/ui/Header';
import { SmoothScroll } from '@/components/ui/SmoothScroll';
import { JsonLd } from '@/components/JsonLd';
import { Footer } from '@/components/sections/Footer';

/**
 * Metadados globais (guia 20). metadataBase vem da env: og:image, canonical e twitter:image
 * relativos viram URLs absolutas. A imagem OG é gerada por app/opengraph-image.tsx.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: site.locale,
    url: '/',
    title: site.title,
    description: site.description,
  },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description },
};

/**
 * Viewport SEM `maximumScale`/`userScalable=no`: zoom livre (WCAG 1.4.4, guia 16).
 * themeColor por esquema; o ThemeToggle atualiza as metas no toggle manual.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: site.themeColor.light },
    { media: '(prefers-color-scheme: dark)', color: site.themeColor.dark },
  ],
};

/**
 * Script inline BLOQUEANTE de propósito (~300 bytes), antes da pintura:
 *  - marca <html class="js"> (CSS de efeitos só esconde conteúdo se houver JS)
 *  - aplica o tema salvo/do sistema (sem flash). Falha de storage cai no padrão do CSS.
 */
const bootScript = `(function(){var h=document.documentElement;h.classList.add('js');try{var s=localStorage.getItem('theme');var t=(s==='light'||s==='dark')?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');h.setAttribute('data-theme',t);h.style.colorScheme=t;}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: o script acima altera class/data-theme/style do <html> antes da hidratação
    <html lang={site.lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <JsonLd />
      </head>
      <body id="top">
        <a className="skip-link" href="#main-content">
          Pular para o conteúdo
        </a>
        <Header brand={site.name} items={nav} />
        {/* Para ligar View Transitions: envolva {children} em <ViewTransitions> (components/ViewTransitions.tsx) */}
        {children}
        <Footer />
        <SmoothScroll />
      </body>
    </html>
  );
}

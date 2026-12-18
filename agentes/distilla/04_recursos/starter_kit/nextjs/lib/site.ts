/**
 * Configuração central do site. TROQUE aqui: marca, textos globais e navegação.
 * A URL base vem SEMPRE de NEXT_PUBLIC_SITE_URL (guia 20: nada de domínio hardcoded).
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export type NavItem = { href: string; label: string };

export const site = {
  name: 'Sua Marca',
  legalName: 'Sua Marca Ltda.',
  title: 'Sua Marca | Promessa clara em até 60 caracteres',
  description:
    'Resumo de 140 a 160 caracteres com a promessa da página e a ação que o visitante deve tomar agora.',
  locale: 'pt_BR',
  lang: 'pt-BR',
  themeColor: { light: '#ffffff', dark: '#0b0b0f' },
  contactEmail: 'contato@exemplo.com.br',
  social: [] as string[], // ex.: ['https://www.linkedin.com/company/sua-marca'] (entra no JSON-LD sameAs)
};

/** Âncoras da página única. Os ids precisam existir nas seções (components/sections). */
export const nav: NavItem[] = [
  { href: '#servicos', label: 'Serviços' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#faq', label: 'Perguntas' },
  { href: '#contato', label: 'Contato' },
];

/** Rotas indexáveis (alimenta app/sitemap.ts). Adicione páginas novas aqui. */
export const routes: { path: string; changeFrequency?: 'weekly' | 'monthly'; priority?: number }[] = [
  { path: '/', changeFrequency: 'monthly', priority: 1 },
];

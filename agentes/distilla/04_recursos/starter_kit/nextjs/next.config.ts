import type { NextConfig } from 'next';

/**
 * View Transitions entre rotas: DESLIGADO por padrão.
 * Ligue com NEXT_VIEW_TRANSITIONS=1 (ver README e components/ViewTransitions.tsx).
 * É recurso experimental do Next: troca para o React experimental embutido (+12 kB de First Load medido); o react 19.3 estável já exporta <ViewTransition>.
 */
const viewTransition = process.env.NEXT_VIEW_TRANSITIONS === '1';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // HSTS só vale em HTTPS (ignorado em http://localhost). Remova se o domínio ainda não é 100% HTTPS.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  // CSP NÃO incluída de propósito: o script anti-flash de tema e o JSON-LD são inline;
  // uma CSP exige nonce por requisição (renderização dinâmica). Ver README, seção Segurança.
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // remotePatterns: [{ protocol: 'https', hostname: 'cdn.exemplo.com' }],
  },
  ...(viewTransition ? { experimental: { viewTransition: true } } : {}),
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;

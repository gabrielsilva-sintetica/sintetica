import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Os testes e2e sobem `next dev` num diretório próprio (NEXT_DIST_DIR) para não pisar no `next build` normal.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  transpilePackages: ['@painel/ui'],
  experimental: {
    optimizePackageImports: ['@painel/ui', 'lucide-react', 'clsx'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

# apps/painel — Painel Web A2A Sintetica

Aplicação Next.js 16 (App Router) que atua como casca de interface e BFF (Backend for Frontend) do Painel A2A da Sintetica.

## Arquivos e Estrutura
- `app/layout.tsx`: Layout raiz com importação dos tokens e estilos de `@painel/ui`.
- `app/login/`: Rota de login com cena de marca interativa, validação e bloqueio por tentativas.
- `app/(painel)/`: Rotas protegidas da área logada (centro de comando e layout estrutural).
- `app/api/`: BFF que realiza o proxy seguro e autenticado para a API Rust e rotas de sessão / stream SSE.
- `lib/`: Cliente de API tipado, autenticação de sessão e modo de demonstração (`PAINEL_MOCK`).
- `middleware.ts`: Proteção e redirecionamento de rotas com base em cookies de sessão `HttpOnly`.

## Conexões
- Consome o sistema de design `@painel/ui` via workspace local.
- Conecta-se à API Rust (`PAINEL_API_URL`) em produção, ou opera em modo de demonstração com fixtures em memória (`PAINEL_MOCK=1`).

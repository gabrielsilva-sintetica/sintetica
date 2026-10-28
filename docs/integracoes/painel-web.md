# Integração — Painel Web (Next.js BFF)

Interface web principal da Sintetica para o sistema A2A.

## 1. Arquitetura e Papel (BFF)
O `apps/painel` atua como casca de aplicação e BFF (Backend for Frontend):
- O navegador do usuário fala **exclusivamente** com a aplicação Next.js no mesmo domínio (`Origin` restrito).
- A API Rust (`painel-api` no Fly) nunca é exposta diretamente ao navegador.
- Rotas de API do Next.js (`/api/[...path]`) repassam requisições autenticadas para `PAINEL_API_URL` com `PAINEL_PROXY_KEY` e sessão do usuário.
- Fluxo de Server-Sent Events (SSE) `/api/stream` repassado com cabeçalhos adequados e sem buffering (`X-Accel-Buffering: no`).

## 2. Variáveis de Ambiente
Conforme o Contrato 08 §3:
- `PAINEL_API_URL`: URL interna/privada da API Rust (servidor).
- `PAINEL_PROXY_KEY`: Chave de autenticação interna entre Next.js e API (servidor).
- `PAINEL_MOCK`: Quando definido como `1`, habilita o modo de demonstração com fixtures em memória (servidor).

Nenhuma destas variáveis possui prefixo `NEXT_PUBLIC_`.

## 3. Sessão e Autenticação
- Login com credenciais únicas em `/api/auth/login`.
- Cookie de sessão `HttpOnly; Secure; SameSite=Lax; Path=/`.
- Validação no `middleware.ts` para proteger rotas sob `/(painel)`.

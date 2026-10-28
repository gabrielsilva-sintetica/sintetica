# Contrato 08 — Acesso, segredos e segurança

> Valem para todas as branches. Só **nomes** de variáveis aparecem aqui; valor nunca.

## 1. Login e sessão (usuário humano)
- **Login e senha únicos** (decisão do Gabriel): uma linha em `panel_users`; senha com **argon2id**; sem Google, sem e-mail, sem cadastro público. O primeiro usuário é criado por um comando de linha (`painel-api criar-usuario`), pedindo a senha no terminal; ela nunca passa por arquivo, MD ou chat.
- Sessão: token aleatório de 256 bits no cookie `HttpOnly; Secure; SameSite=Lax; Path=/`, validade 12 h com renovação; no banco fica só o **hash** do token. Logout apaga a sessão no servidor.
- **BFF:** o navegador só conversa com o domínio da Vercel; as rotas do Next.js repassam para o Fly. Sem CORS aberto, sem cookie entre domínios, sem a URL do Fly exposta ao navegador. Origem verificada em toda escrita (`Origin` igual ao domínio do painel) mais cabeçalho próprio `X-Painel-CSRF`.
- Tentativas de login limitadas (`06`). Todo acesso e toda ação gravam em `audit_log`.

## 2. Agentes externos
- Um **token por agente** (`agent_tokens`), escopo mínimo, expiração, revogação; o valor é mostrado **uma vez**, na criação, e só o hash fica no banco.
- **O Grok Bot roda num computador compartilhado entre bots:** ali só existe token de **ingestão** (eventos, continuidade, comandos do próprio agente). Nunca a chave da Anthropic, nunca a chave de serviço do Supabase, nunca o token de deploy. Por isso a rota de envio é a API do painel e não o Supabase direto (muda o "via CLI do Supabase" para "via CLI `a2a`, que fala com a API"; o Supabase CLI continua para migrations e deploy).
- Token suspeito: revogar no painel; o agente recebe 401 e para.

## 3. Onde cada segredo mora (nomes)
| Variável | Onde vive | Quem lê |
|---|---|---|
| `ANTHROPIC_API_KEY` | `.env.local` (dev) · `fly secrets` (produção) | `services/agente` |
| `PAINEL_DATABASE_URL` | `fly secrets` | `painel-api` |
| `PAINEL_INTERNAL_KEY` | `fly secrets` (API e agente) | `painel-api`, `services/agente` |
| `PAINEL_SESSION_SECRET` | `fly secrets` | `painel-api` |
| `PAINEL_API_URL`, `PAINEL_PROXY_KEY` | env da Vercel (sensível) | rotas do Next.js (BFF) |
| `SUPABASE_PROJECT_REF`, `SUPABASE_ACCESS_TOKEN` | só na máquina de quem faz deploy | Supabase CLI (migrations) |
| `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN` | `fly secrets` | `crates/conector-drive` |
| `FLY_API_TOKEN` | cofre de quem faz deploy (e secret do GitHub Actions, se houver CI) | deploy |
| `A2A_API_URL`, `A2A_AGENT_TOKEN` | ambiente do agente externo (um por agente) | CLI `a2a` |
- Segredos **de integração do painel** (Sim Studio, Cursor, Colab, Resend etc.) ficam no **Supabase Vault**; `connections.secret_name` aponta o nome. Valor só é lido pelo `painel-api`, na hora do uso.
- A **env table viva** (`docs/ambiente/ENV_E_CHAVES.md`) lista nome, onde vive, quem lê e quando foi trocado. Toda mudança de variável, migration, servidor ou DNS vai para commit e push na hora.
- Registro das chaves da Anthropic: `a2a/api-claude/REGISTRO_DE_CHAVES.md`. Troca da `painel-dev` até 2026-11-20; `painel-prod` nasce quando o app do Fly existir.

## 4. Regras que as branches não podem quebrar
1. Nenhum segredo em MD, log, packet, evento, commit, URL ou chat. Antes de fechar: `grep -rnE "sk-ant|gho_|ghp_|github_pat_|AKIA|PRIVATE KEY|AIza|eyJ[A-Za-z0-9_-]{20,}\." <arquivos da branch>` sem achados.
2. Nada de `NEXT_PUBLIC_*` com segredo ou URL interna.
3. DNS e dados de servidor: só por necessidade absoluta, com registro (domínio próprio do painel é decisão do Gabriel; começar em `*.vercel.app`).
4. Repositório de cliente: somente leitura, e nem isso para este trabalho. O painel é da Sintetica.
5. Conteúdo que chega de agentes é dado não confiável: renderizar como texto (sem HTML bruto), validar contra o schema, limitar tamanho.
6. Entrada sempre validada (schema) na borda; consultas só parametrizadas; CSP restrita com nonce no Next.js; cabeçalhos `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.
7. Mensagens de erro ao usuário em PT-BR e sem vazar detalhe interno.

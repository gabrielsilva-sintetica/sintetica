# Referência de stack para o painel: o repositório K2CON

> `C:\dev\K2CON` (repo `gabrielsilva-sintetica/k2con`, privado, 39 commits, último 2026-10-24) já usa **Next.js + backend Rust** e uma versão das mesmas regras de processo. É o melhor molde existente para o painel. **Só leitura**: nada foi alterado lá. Este MD resume o que vale reaproveitar e o que muda no painel. (Em 2026-10-20 a pasta estava vazia; o código chegou a partir de 2026-10-23.)

## Layout do monorepo K2CON (molde)
| Pasta | O que é |
|---|---|
| `apps/` | apps Next.js 16 (um por área): `apps/portal` (referência) e `apps/parceiros` (Portal de Parceiros "AutoCollection Clube") |
| `packages/` | TS compartilhado (`@k2con/contracts`, `@k2con/config`) |
| `crates/` | Rust, domínio puro (`k2con-core`; dinheiro em centavos, percentuais em pontos-base) |
| `services/` | Rust, binários (API **axum** + tokio + serde): `k2con-api`, `parceiros-api` |
| `supabase/` | migrations (schema `parceiros` no projeto Postgres) |
| `docs/` | `rituais/`, `diario/`, `contexto/`, `produto/`, `arquitetura/` (ADRs), `ambiente/` (`INFRAESTRUTURA.md`, `MUDANCAS_INFRA.md`, env table), `integracoes/` |
| `legado/`, `scripts/`, `tests/` | versões substituídas, utilitários, integração/e2e |
| `AGENTS.md` + `CLAUDE.md` | `CLAUDE.md` só importa o `AGENTS.md`; ordem de leitura curta; "não varra o repositório" |

## Decisões de arquitetura do K2CON que o painel pode herdar (ADRs)
- Monorepo único, npm workspaces + cargo workspace, sem Turborepo/pnpm até haver dor real (ADR-001/002).
- Contratos: **Rust é a fonte da verdade**; tipos TS gerados via OpenAPI (utoipa → openapi-typescript) (ADR-003, proposta).
- Auth: Supabase Auth com JWT validado no Rust (ADR-004, proposta). **No painel, o Gabriel decidiu login e senha únicos por enquanto**, sem Google Auth nem e-mail.
- API Rust em **Fly.io, região `gru`** (ADR-005); LLM padrão Claude atrás de interface própria, prompts versionados no repo (ADR-006); dinheiro em centavos (ADR-007); `README.md` como MD de cada pasta (ADR-008).

## Infraestrutura já montada para a Sintetica (nomes, sem valores)
- **GitHub:** `gabrielsilva-sintetica` (`gh` guarda 3 contas; a ativa pode ser outra: usar `GH_TOKEN` da conta Sintetica por comando).
- **Supabase:** organização **Sintetica**, um projeto por produto (K2CON: região `sa-east-1`); CLI via `npx supabase`; SQL remoto com `supabase db query --linked --project-ref ...` (evita o problema de IPv6 do host direto).
- **Fly.io:** conta com o e-mail da Sintetica, org `personal`; app da K2CON em `gru` com volume e auto-stop. O Gabriel quer **conta nova só da Sintetica para o painel**: confirmar se reaproveita essa org (apps separados) ou cria outra.
- **Vercel:** time **Sintetica Solutions**; CLI **sempre** com `--global-config C:\Users\Gabriel\.vercel-sintetica --scope sintetica-solutions` (a configuração padrão é da conta da Áurea; o conector Vercel MCP global também está na conta da Áurea: **não usar** para Sintetica).
- **MCPs do projeto** (`.mcp.json`): Supabase, Vercel, Fly (`flyctl mcp server`), shadcn, next-devtools, playwright, context7, chrome-devtools.
- **Segredos:** `flyctl secrets` + env sensível da Vercel + secrets de Actions; **nunca no repo**. Trocar `CHAVE_INTERNA` nos dois lados juntos.
- **Ferramentas locais verificadas em 23/10:** Node 24, Rust 1.98 (MSVC), gh, flyctl, Supabase CLI (npx), Vercel CLI (npx), Docker Desktop, Python 3.14.

## Regras de processo no K2CON (primeira formalização)
`docs/rituais/REGRAS_COMPLEMENTARES_2026-10.md` (23/10, "vale para todo projeto da Sintetica", vence o `padrao_v2` em conflito) traz R1–R12: infra viva sempre commit + push na hora (R1); push pedido é push feito (R2); branch não commita, commit pós-merge por um agente (R3); plano não se commita nem se aprova (R4); branch não edita a raiz (R5); logs vão para a main antes da higiene (R6); `git status` e fechamento começando pelo Git (R7); subagente não escreve código (R8); ordem MDs → logs → arquivo (R9); polish pós-merge (R11); higiene de fim de rodada (R12). **Correspondência com `processo/` deste repositório:** R1/R2 = nossas R8/R9; R3 = B1; R4 = B2/B3; R5 = B5; R6 = B6; R7 = B4; R8 = E12; R9 = E11. Em divergência de texto, vale o do Gabriel de 2026-10-27.

## O que o painel A2A precisa e o K2CON não tem
- Orquestração de agentes (Claude, Grok Bot, Cursor, Sim Studio, Colab), fila/log de Task Packets, visão ao vivo de processos e chat com agentes.
- Conexões de API/MCP/CLI como cidadãs de primeira classe, com MD por conexão (R2).
- Integração com **Drive** (mídia pesada, índice em MD) e **Supabase** como banco principal.
- Agente interno usando a API da conta Claude.

## Proposta de estrutura do repositório do painel (para validar depois que o Gabriel descrever o painel)
`apps/painel` (Next.js) · `services/painel-api` (Rust, axum) · `crates/a2a-core` (packets, estados, regras puras) · `packages/contracts` · `supabase/` · `docs/{ambiente,arquitetura,diario,integracoes}` · mais as pastas já existentes `a2a/`, `contexto/`, `processo/`, `continuidade/`. **Não decidido**: nada será criado antes da descrição do painel.

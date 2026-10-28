# ADR-001 — Monorepo único com npm workspaces e cargo workspace

**Status:** aceita (o Gabriel aprovou o monorepo). **Data:** 2026-10-28. **Origem:** decisão D1 do plano mestre.

## Contexto
O painel tem interface, API em Rust, agente de chat em TypeScript, banco, kits de agentes e infraestrutura. Várias branches rodam em paralelo (Claude Code, Antigravity, Cursor) e cada uma precisa de pastas só dela. O repositório K2CON já provou esse molde.

## Decisão
- **Um repositório** com `apps/`, `packages/`, `services/`, `crates/`, `supabase/`, `agentes/`, `infra/` e `docs/`.
- **npm workspaces** na raiz: `apps/*`, `packages/*` e `services/agente`.
- **cargo workspace** na raiz: `crates/*` e `services/painel-api`.
- Sem Turborepo nem pnpm até existir dor real. Node 24 e Rust 1.98.0 fixados (`engines` e `rust-toolchain.toml`).
- Uma frente = uma branch = um agente = um conjunto de pastas que não se cruza com o de outra branch.

## Consequências
- O que as branches têm em comum (manifestos da raiz, `.gitignore`, ambiente) é só da fundação; as outras não editam a raiz.
- Os manifestos listam pastas que outras branches criam. O `npm install` aceita workspace ausente; o `cargo` na raiz reclama de membro ausente (`crates/*` e `services/painel-api`) até o merge da onda A trazer os crates. Isso é esperado; com os membros presentes o manifesto carrega sem erro (conferido com crates de mentira).
- Um único `package-lock.json` e um único `Cargo.lock` na raiz: o merge da onda confere os dois.

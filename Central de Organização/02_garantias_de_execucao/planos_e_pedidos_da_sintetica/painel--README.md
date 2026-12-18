# painel/ — plano, contratos e prompts de construção do painel A2A

> **NUNCA CRIE REGRAS QUE O GABRIEL NÃO FALOU PARA CRIAR, NUNCA NUNCA NUNCA** (R13, `processo/01_REGRAS_DE_EXECUCAO.md`).

> Pasta de **construção**. O código do painel vive em `apps/`, `services/`, `crates/`, `packages/`, `agentes/`, `supabase/` e `infra/` (criados pelas branches). Aqui ficam o plano, os contratos que todas as branches respeitam e os prompts de cada branch. Os prompts e o plano viram log depois do merge; os **contratos** continuam sendo a fonte canônica.

| Item | O que é |
|---|---|
| `00_PLANO_MESTRE.md` | Fluxo, decisões, estrutura do repositório, ondas e branches, marco de sucesso, pendências |
| `contratos/` | Banco, formatos (evento, comando, packet, continuidade), API, ferramentas do agente, segurança, identidade visual, o personagem Vega, a geração de mídia e a ligação com o front-end |
| `branches/` | `_REGRAS_COMUNS.md`, um prompt por branch (A1–A7, B1–B12 com as passadas B8-2, B8-3 e B8-4, C1) e o prompt do agente de merge |

## Conexões
Lê: `CLAUDE.md`, `processo/`, `a2a/` (incluindo `a2a/api-claude/`), `contexto/`. Referências: `C:\dev\K2CON`, `C:\dev\sintetica_site`, `C:\dev\aprendizado_frontend`, `C:\dev\sintetica_assets_src`.
Alimenta: `packages/contracts` (cópia conferida dos schemas), `supabase/` (migration = contrato 01), `docs/arquitetura/` (ADRs).

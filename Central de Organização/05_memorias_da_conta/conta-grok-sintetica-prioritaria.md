---
name: conta-grok-sintetica-prioritaria
description: "grok-2/cursor-2 (Grok da Sintetica, 4x de uso) cadastradas em 31/10/2026 e prioritárias para Grok worker, Grok Bot e Cursor; grok-1/cursor-1 de reserva"
metadata:
  node_type: memory
  type: project
  originSessionId: 58ea1887-885e-4707-9f23-6c18f8967c52
  modified: 2026-10-31T19:39:04.482Z
---

Em 31/10/2026 o Gabriel cadastrou uma conta Grok com o e-mail da Sintetica (gabrielsilva@sinteticasolutions.com.br, 4x de uso). Rótulos `grok-2` e `cursor-2`, prioritárias (failover_order 1); `grok-1` e `cursor-1` ficam de reserva. Registro em `docs/memorias/2026-10-31--claude-code--conta-grok-sintetica.md`.

**Why:** desconto bom e 4x de uso; o Gabriel pediu que todo chat com Grok como worker use essa conta primeiro.

**How to apply:** worker `grok_web` novo nasce com `--conta grok-2`; login no cofre (`a2a acesso ler --rotulo grok-2`). `db push` costuma travar com migrations de outros chats: aplicar SQL em transação com `pg` e registrar em `supabase_migrations.schema_migrations`. Ligações: [[frota-do-grok]], [[cofre-de-acessos]], [[repo-via-cloud-cursor]].

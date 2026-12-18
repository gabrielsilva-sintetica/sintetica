---
name: painel-interno-seguranca-baixa
description: Painel A2A é só interno da Sintetica; segurança é prioridade baixa; criação de tabelas/colunas/buckets pode ser por código desde que rápida
metadata:
  node_type: memory
  type: project
  originSessionId: a818daa6-e7ae-427c-8076-0bb397559506
  modified: 2026-10-28T14:19:50.714Z
---

O painel A2A é de uso interno (Gabriel e Bruno). Decisão do Gabriel em 2026-10-28, durante o merge da onda A.

**Why:** foi dito expressamente "não precisa preocupar demais com a segurança desse painel, é só interno". A API (`/v1/painel/*`) e o cookie da BFF têm lacunas de autenticação conhecidas e aceitas; ficaram registradas em `docs/diario/execucoes/MERGE-onda-A--RELATORIO.md`, sem bloquear commit.

**How to apply:** não gaste tempo endurecendo auth/CSP; registre a lacuna e siga. Só lembre uma vez que o deploy (C1) vai a URL pública e que ligar a conferência da `PAINEL_PROXY_KEY` custa poucas linhas. Acessos e segredos ficam salvos no cofre do painel (`painel.acessos`, Vault) e nos `.env` (ver [[cofre-de-acessos]]). Pedido do Gabriel: criar tabelas, colunas e buckets pode ser por código (o Grok usa o terminal); o que importa é ser rápido e simples para o Grok e para o agente do chat. Migration nova no Supabase remoto e a higiene de worktrees/branches só **depois** que as rodadas B acabarem. Ver [[subagentes-sempre-perguntar]]: neste caso o Gabriel autorizou subagentes para as correções pós-merge.

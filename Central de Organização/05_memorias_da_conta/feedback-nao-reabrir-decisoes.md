---
name: feedback-nao-reabrir-decisoes
description: O Gabriel se irrita quando peço confirmação de decisão que ele já tomou; o agente do painel é o Claude pela API da conta
metadata:
  type: feedback
---

Em 2026-10-28 ele reagiu mal a "confirmar D3" (onde roda o laço do agente): "Eu já falei qual será o agente do Fly! O agente será o próprio Claude, eu não te pedi pra criar as APIs na Claude Platform à toa". O agente do painel É o Claude, pela API/workspace "Painel A2A" que configuramos (camadas Haiku/Sonnet/Opus); nunca apresentar isso como decisão em aberto.

**Why:** ele já respondeu muita coisa em mensagens longas (rodadas de respostas, descrição do painel) e perguntar de novo soa como não ter lido. Também decidiu: Grok direto no Supabase com chave de serviço (D4), "organize as branches como sugeriu" (ondas, merge por onda).

**How to apply:** antes de listar "pendências para confirmar", conferir `contexto/06_*`, `painel/00_PLANO_MESTRE.md` e as mensagens dele; só perguntar o que de fato falta (contas, nomes, custos de recurso novo). Quando eu fizer uma escolha de detalhe, avisar numa linha e seguir, sem pedir confirmação. Ver [[painel-plano-de-construcao]], [[subagentes-sempre-perguntar]].

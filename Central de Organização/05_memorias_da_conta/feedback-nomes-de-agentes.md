---
name: feedback-nomes-de-agentes
description: "Todo chat, agente e subagente precisa de nome e descrição de execução que batem com o trabalho; trabalho novo = agente novo (não reabrir agente antigo)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-28T20:17:24.918Z
---

O Gabriel exigiu (2026-10-28): todo chat, agente e subagente tem **nome e descrição de execução que batem com o que está fazendo**; "se não, fode minha visualização e depois o Vega". Virou a regra **R12** (`processo/01_REGRAS_DE_EXECUCAO.md`, `CLAUDE.md`, base do Standard Process, guia do Vega seção 8).

**Why:** o nome/descrição aparece na lista de sessões e subagentes dele e o Vega lê isso para saber o que cada coisa faz. Reabrir um subagente com `SendMessage` mantém o nome antigo ("Drive para o agente e checagem de conexão" aparecendo de novo enquanto ele fazia Colab e regra de aceite) e o enganou.

**How to apply:**
- Trabalho novo = **novo `Agent` com `description` certa** (3-5 palavras que descrevem aquele trabalho). Não retomo agente antigo com `SendMessage` para tarefa de outro assunto; só para continuar o mesmo trabalho.
- Ao criar sessão, tarefa, packet ou comando, nome `<Frente>: <o que faz>` (até 60 caracteres) e descrição de uma frase.
- No fechamento, conferir se o nome ainda bate com o que foi feito.

Relacionado: [[feedback-autonomia-uso-interno]], [[subagentes-sempre-perguntar]].

---
name: conexoes-atlas-plataforma-ouvinte
description: "03/11 - conexões atlas e claude-platform na tela, grok-bot honesto, skills por hash (timer VPS), Spider fecha bug resolvido, peek_commands cego consertado; MD em docs/memorias"
metadata:
  node_type: memory
  type: project
  originSessionId: e34ad4f1-391a-4169-bbc0-4fc92a260cee
  modified: 2026-11-03T04:25:14.171Z
---

Feito em 03/11/2026 no chat `conexoes-atlas-plataforma` (commits na main 0c799190 e 50874aed). Detalhe e como foi testado: `docs/memorias/2026-11-03--claude-code--conexoes-atlas-plataforma.md`.

- Conexões `atlas` e `claude-platform` na tabela e na tela /conexoes (checagem real no Rust, `services/painel-api/src/conexoes.rs`); `grok-bot` olha ack e comandos parados do grupo ativo; seções no MAPA_DAS_CONEXOES.
- `scripts/camadas/atualizar-skills.mjs` + `skills-das-camadas.timer` (VPS, 10 min); agentes gerenciados usam skill `latest`.
- Spider: `reconferirCaca` fecha caso de teste que já passa. Deploy do Spider = `sudo SPIDER_USER=sintetica bash deploy/instalar-vps.sh` em services/spider.
- Achado grave: `peek_commands` aplicava limit 50 antes do filtro e o ouvinte do Grok não via comando novo (57 parados do grupo principal); conserto na `_peek_commands_base` (migration 20261103130200).

**Why:** o Gabriel pediu "teste tudo e garanta que REALMENTE funciona" para o programa que recebe e envia ao Supabase (VPS e Grok). Teste ponta a ponta com bot descartável achou o bug que teste unitário não pegou.
**How to apply:** ao mexer em função de fila/ouvinte, testar com comando novo e fila cheia de parados; nunca ligar o `a2a ouvinte` real na VPS (bate o ponto no agente do Grok Machine e acorda bots reais por webhook).

---
name: galaxia-rastro-das-secoes
description: "Galáxia mostra quem trabalha/trabalhou em cada seção pelos commits (metadata.rastro, timer de 5 min na VPS); Distilla = commit de chat em tela de front-end"
metadata:
  node_type: memory
  type: project
  originSessionId: c940ef06-72e4-462a-93c2-f250756506b6
  modified: 2026-10-31T21:25:59.673Z
---

Em 31/10/2026 (chat agentes-visiveis, main 674654d2) a galáxia de `/` passou a mostrar o trabalho real feito direto no Git: `scripts/galaxia/rastros_das_secoes.py` liga cada commit das últimas 48 h à seção pelas pastas e grava em `project_sections.metadata.rastro`; commit há menos de 20 min = nave agindo; depois rastro por 12 h com quem, quando, telas, arquivos e branch no foco. Commit de chat do Claude Code em tela de seção admin/app/site/portal conta como Distilla.

**Why:** o Gabriel não via workers nem as naves da Distilla depois das mudanças de front-end do dia; os chats commitam direto e nunca passavam pela frota ("Precisa fazer sentido de verdade").
**How to apply:** projeto novo só precisa entrar em `scripts/galaxia/secoes.json`. O timer `rastros-das-secoes` (scripts/galaxia/deploy/instalar-vps.sh) foi barrado pelo classificador ao instalar; se não estiver ativo na VPS, o rastro só atualiza quando alguém roda o script. Retomar por `docs/diario/execucoes/GVI-agentes-visiveis--MD_EXECUCAO.md`. Ligado a [[galaxia-viva-cinco-frentes]] e [[distilla-subagente-frontend]].

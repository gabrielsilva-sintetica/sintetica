---
name: nomes-de-agentes-com-logo
description: "Na visualização de agentes, cada um aparece com a logo da ferramenta e o nome exato do chat ou da tarefa, nunca \"Agente GPT\" ou \"Claude Code ·\""
metadata:
  node_type: memory
  type: feedback
  originSessionId: 0665d357-766f-43b5-9786-e927d41855cf
  modified: 2026-10-29T22:33:34.464Z
---

Em 2026-10-29 o Gabriel pediu, e depois repetiu para a visão por projeto: cada agente aparece com a **logo real da ferramenta** (ChatGPT, Claude, Gemini, Grok, Cursor, Colab, Antigravity) e com o **nome exato do chat, da tarefa ou da sessão**, como está na ferramenta ou como faz sentido no contexto. Nunca o nome da ferramenta dentro do nome.

**Why:** a logo já diz a ferramenta. Repetir no nome polui, e o nome real é o que ele procura.

**How to apply:**
- Use `components/vega/LogoDoAgente.tsx` (logos em `apps/painel/public/painel/logos/`) em toda lista, constelação, órbita, cartão ou cabeçalho de agente.
- Nos registros da frota, `--nome` = nome real e `--tipo` = ferramenta.
- O mesmo vale para VMs e chats de navegador.
- Ligação: [[frota-do-grok]], [[feedback-nomes-de-agentes]].

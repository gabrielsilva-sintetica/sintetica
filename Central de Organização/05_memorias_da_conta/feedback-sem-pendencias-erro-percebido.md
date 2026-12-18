---
name: feedback-sem-pendencias-erro-percebido
description: "Proibido fechar com lista de pendências ou ignorar erro percebido, mesmo anterior à tarefa; resolver na hora"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 36aab70e-8388-4c18-bec8-fb75f937d0ed
  modified: 2026-10-28T20:33:41.962Z
---

O Gabriel proíbe deixar pendências e proíbe perceber um erro e ignorá-lo, "sempre". Vale também para erro que já existia antes da tarefa (teste vermelho na base, aviso de auditoria, formatação, ativo com defeito, banco de teste desatualizado).

**Why:** em 2026-10-28, no merge da B8/B11/B12, ele interrompeu duas vezes ("PROIBIDO DEIXAR PENDÊNCIAS, tudo tem que ser resolvido"; "É PROIBIDO PERCEBER UM ERRO E IGNORAR ELE. Sempre!") quando o relatório ia listar achados como pendências.

**Mas pragmatismo primeiro (mesmo dia, mais bravo ainda):** "testando um milhão de vezes e nunca publica nada". Suíte verde uma vez = commit, push e **publicar na hora**; depois testar no ar e corrigir em cima. Não rodar a suíte inteira de novo a cada ajuste pequeno; não esperar outra sessão para publicar quando o Gabriel pediu publicação. A lista de tarefas precisa andar a cada passo concluído.

**How to apply:** ao achar um erro, corrija na mesma sessão e prove com teste. "Pendência" só para o que depende de ação física dele (login, criar token no site, OK de apagar) — e aí peça na hora, com o passo exato. Se corrigir agora causar dano concreto (ex.: conflito com branch ativa de outro agente), resolva de um jeito que não cause o dano, não adie. Liga com [[feedback-autonomia-uso-interno]] e [[regras-de-execucao-e-push]].

**Regra extra (2026-10-28):** sempre que eu atualizar um arquivo que o Gabriel vai usar (kit do Grok: prompt, manual, .env.grok, MDs de acessos), envio na mesma hora com SendUserFile, sem esperar ele cobrar. Ele cobrou duas vezes.

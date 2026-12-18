---
name: feedback-conferir-local-e-salvar-no-spider-distilla
description: Telas se conferem localmente (Gabriel vê o publicado depois); o que funcionar vai para o Spider e a Distilla; melhorias máximas pela VPS e pelo Antigravity
metadata:
  node_type: memory
  type: feedback
  originSessionId: a7313128-fb6c-4720-8c85-b6511f8df27a
  modified: 2026-10-31T04:43:59.398Z
---

Gabriel (31/10/2026, ~1h45): "pode ir executando as telas localmente e ir testando, eu vou vendo tudo publicado com o tempo". Foco em melhorar tudo o que der pela execução da VPS: o máximo de elementos pelo Antigravity, transformações de código, melhorias de plataforma. "Tudo que funcionar, salva no Spider e no Distilla (o que fizer sentido pra cada um)."

**Why:** o painel no ar pede login, que só ele faz; esperar por isso parava os chats. A VPS (Claude da conta gabriel@hermesia.ia.br e o Antigravity) tem limite próprio e deve ser usada ao máximo.

**How to apply:** conferir a tela no dev server local (preview_start, 1440 e 375) e publicar por push sem esperar a conferência no ar; enviar trabalho perfeccionista e de melhoria como pedidos da fila `painel.vps_pedidos` (código/plano no Claude, front no agy); registrar o que funcionou como método e receita no Spider (`agentes/spider/TREINAMENTO.md`) e como componente e conhecimento de front-end na Distilla (`agentes/distilla`). Ver [[feedback-compilar-fora-do-pc]], [[distilla-subagente-frontend]], [[spider-na-vps]].

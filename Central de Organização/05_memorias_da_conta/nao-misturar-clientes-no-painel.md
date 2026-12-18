---
name: nao-misturar-clientes-no-painel
description: Gabriel exige que o desenvolvimento do painel A2A não se misture com trabalho/infra de clientes; falar sem códigos internos
metadata:
  node_type: memory
  type: feedback
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-28T01:10:55.827Z
---

O painel A2A (repo `sintetica`) é só da Sintetica: não trazer infraestrutura, decisões nem perguntas de clientes (K2CON, Áurea, IOCUS etc.) para dentro dele. Repositórios de cliente são só leitura; se algo ali precisar mudar, escrever um prompt para o Gabriel colar no chat do projeto do cliente.

Também: ao falar com ele, **não usar os IDs internos das regras** (R8, B1, E3…) sem dizer o que são; falar a regra por extenso.

**Why:** em 2026-10-27 ele reagiu com força a eu perguntar sobre o Fly da K2CON e a "R8" sem explicar (a K2CON sairá do Fly da Sintetica; cada cliente terá contas próprias).

**How to apply:** painel usa a conta Fly da Sintetica; merge só no fim das tarefas; infra viva sobe antes na branch da tarefa. Ver [[efficiency-e-branches]], [[sintetica-contexto-mapa]].

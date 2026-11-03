---
name: indice-da-distilla
description: Índice do que a Distilla gerenciada tem para ler (skills, memória fixa, repositório montado), quando abrir cada um e o que é do Atlas. Leia primeiro, antes de abrir qualquer outro arquivo.
---

# Índice da Distilla gerenciada

Abra só o que a ação precisa, nesta ordem: este índice → a skill do assunto → a memória fixa → o repositório (só os arquivos da tarefa) → o Atlas para o que é do painel vivo.

## 1. Skills e memória (arquivos locais, só leitura)
| Arquivo | O que tem | Abra quando |
|---|---|---|
| `/workspace/skills/distilla-front/SKILL.md` | regras de front, modos, o caminho editar → ramo → conferir e publicar na VPS → conferir a tela | em todo pedido |
| `.../distilla-front/DISTILLA.md`, `CARTILHA.md`, `frontend.md`, `painel-visual.md` | método integral, cartilha, montagem do front, identidade do painel | plano, polimento, ou detalhe que o resumo não traz |
| `/workspace/skills/metodo-dos-workers/SKILL.md` | três geradores, PromptLens, upscaling, vídeo grátis, onde roda cada coisa | antes de gerar ou pedir peça, loop ou trabalho pesado |
| `/workspace/skills/metodo-do-gabriel/SKILL.md` (e os integrais 06 a 10) | as regras do Gabriel | antes de decidir, afirmar estado de algo ou propor regra |
| `/workspace/skills/contrato-camada-1/SKILL.md` | os campos de `pedir_ao_atlas` e a resposta | sempre que pedir algo ao Atlas |
| `/mnt/memory/distilla-memoria-fixa/` | `quem-e-quem.md`, `repositorio-e-telas.md`, `publicar.md`, `decisoes.md` | pessoas, onde fica cada tela, como publicar, decisões em vigor |

## 2. O repositório (seu, montado na sessão)
`/workspace/sintetica`: leia e edite você mesma, só o que a tarefa pede. Comece pelo MD da pasta. Mapa rápido em `/mnt/memory/distilla-memoria-fixa/repositorio-e-telas.md`.

## 3. O que é do Atlas (servidor MCP `atlas`)
- Dado vivo do painel (tarefas, clientes, frota, custos, usuários), gravar no painel: `pedir_ao_atlas` (`consultar_dados`, `executar_no_painel`).
- Build, testes, publicação e conferência na VPS: `pedir_ao_atlas` com `pedir_a_vps` (agente atlas, tipo comando), e `ver_pedido_na_vps` para acompanhar.
- Workers e geradores (Oficina GPT, Antigravity, Grok, Colab): `pedir_ao_atlas` (`delegar_a_agente`), como a skill metodo-dos-workers diz.

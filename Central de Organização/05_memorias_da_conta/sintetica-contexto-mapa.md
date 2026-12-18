---
name: sintetica-contexto-mapa
description: "Onde estão o mapa da Sintetica, as respostas oficiais do Gabriel e o plano do painel A2A em C:\\dev\\Sintetica"
metadata:
  node_type: memory
  type: project
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-28T04:02:07.922Z
---

Repositório local `C:\dev\Sintetica` (git init feito em 2026-10-27, sem commit, sem remote): `contexto/` (mapa dos projetos; `06_respostas_do_gabriel_2026-10-27.md` é a fonte oficial e vale mais que os demais), `a2a/` (`00_LEIA_PRIMEIRO.md` + `referencia/` com os 6 docs A2A), `continuidade/multi_agent_continuity/` (regras e memórias da conta, copiadas do VELUNA).

Sócios: Gabriel e Bruno Sabino; colaboradores Guilherme e Anderson. Clientes ativos: FENSOR, IOCUS (único formal com a Sintetica), Via Permuta, K2CON, Áurea (Gabriel tem 16%).

Remoto privado: github.com/gabrielsilva-sintetica/sintetica (primeiro commit enviado em 2026-10-27; usar `GH_TOKEN` da conta Sintetica por comando, sem trocar a conta ativa do `gh`, hoje `gabrielsilva-aureacustodia`). Decisões do painel: Next.js + backend Rust; Supabase = banco principal; Drive = mídia pesada; login e senha únicos; conta Fly nova só da Sintetica. Adriano (Laks) é parceiro, não sócio; Track n Field não é mais cliente; AEON é prospect; K2CON recém-iniciada (`contexto/projetos/k2con.md`).

Ponto de entrada de contexto: `contexto/MESTRE_CONTEXTO_SINTETICA.md` (com `contexto/historico/` e `contexto/site/` lidos na íntegra em 2026-10-27). `C:\dev\K2CON` (Rust + Next 16, 39 commits) é o molde de stack e de contas Sintetica para o painel: `a2a/02_referencia_stack_k2con_para_o_painel.md`. Só leitura em repositórios de cliente.

API do Claude configurada em 2026-10-28: workspace "Painel A2A" (limite US$ 20/mês) na org individual do Gabriel (crédito US$ 100/mês); chave `painel-dev` em `C:\dev\Sintetica\.env.local` (ignorado pelo Git; foi colada no chat, trocar até 2026-11-20); chave `painel-prod` a criar quando o app do Fly existir. Camadas: Haiku 5.5 batedor (saída estruturada), Sonnet 5.5 operário, Opus 5.5 gerente; protótipo e registro em `a2a/api-claude/`. Uma chave por ambiente, não por modelo.

**Why:** prioridade declarada em 2026-10-27 é o painel funcionando como estrutura A2A (Fly + Task Packets) e transformado em agente o quanto antes.

**How to apply:** ler `a2a/00_LEIA_PRIMEIRO.md` e `contexto/06_*` antes de propor ou construir; decisões do painel pendentes (stack, armazenamento de packets, auth, conta Fly) estão em `contexto/05_perguntas_ao_gabriel.md`. Não criar remote nem fazer commit sem o OK dele. Ver [[subagentes-sempre-perguntar]], [[conteudo-reutilizavel-no-repo]], [[leia-mds-primeiro]].

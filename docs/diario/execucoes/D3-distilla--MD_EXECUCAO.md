# D3 — Distilla, o subagente de front-end do Vega — MD de execução

- **Branch:** `feat/distilla` (worktree `C:\dev\Sintetica-wt\distilla`), aberta de `feat/frota-galaxia` em `aa849d5`.
- **Pedido do Gabriel (2026-10-29, ~23h30–23h55):** fundir o repositório de front-end (`C:\dev\aprendizado_frontend`) no painel e criar o Distilla, já, em paralelo à fila do D1 (T14 de `D1-frota-grok--MD_EXECUCAO.md`): "é uma execução à parte que você vai somar só quando terminar".
- **Decisões dele (fechadas):** pasta com o nome do agente (`agentes/distilla/`); agente próprio na mesma API do Claude do Vega, invocado pelo Vega; o Vega passa o contexto (tokens enxutos) e o Distilla busca no próprio repositório e absorve o contexto do projeto; o útil da BASE do Vega vai para a dele; `toolkits/` vira pacote; o Vega atribui o Distilla aos projetos e ele entra sozinho onde fizer sentido; **polimento 5x** ao fim de cada execução; logo no GPT dentro da identidade; chat do Vega com a **máscara do Vega nas execuções** e o **Distilla aparecendo como subagente**.
- **Regras do fluxo:** três geradores ao mesmo tempo (GPT altíssimo nível, Antigravity médio e código, Grok volume), sempre o mini prompt-lens, ordem pensada, download por link compartilhado e script, Antigravity adiantando por prompt, componente aplicado e utilizável, nenhuma trava de segurança.

## Tópicos
| # | Tópico | Estado |
|---|---|---|
| T1 | Fusão: `git subtree add --prefix=agentes/distilla` do `aprendizado_frontend` (`main` em `150579d`), com histórico | feito (`bb986be`) |
| T2 | Logo: GPT em dois chats paralelos (A funil, B gota), folha da marca em canvas, escolha da A; download pelo link compartilhado (`scripts/pecas/baixar_link_compartilhado.py`, novo); `fonte_quadrada.py --pasta distilla`; vetor `DistillaMarca` | feito |
| T3 | Memórias de aplicação: pedido ao Cobaia (`grok-bot-1`, comando `a8efcf74`, coleção `memorias-distilla`); leitura local dos MDs da K2CON e do site da Sintetica | em andamento |
| T4 | Agente Distilla em `services/agente/src/distilla/`: BASE própria, índice de busca do repositório, laço próprio na API do Claude, polimento 5x, ferramenta `invocar_distilla` do Vega, evento SSE `subagent` | em andamento |
| T5 | `toolkits/` como pacote do monorepo | pendente |
| T6 | Chat do Vega: máscara do Vega nas execuções, cartão do subagente com o emblema e as rodadas | pendente |
| T7 | Antigravity em paralelo (D3b): `DistillaDestilando` animado em código | prompt pronto |
| T8 | Grok Imagine: loop do emblema (depende da fonte publicada) | pendente |
| T9 | Testes, publicação (push na `main`, Fly e Vercel) e conferência no ar | pendente |
| T10 | Registros: MDs, memórias, `D1` (T14 feita) | pendente |

## Histórico
- 2026-10-29 ~23h55: T1 e T2 feitos; pedido ao Cobaia enviado; prompt D3b do Antigravity escrito.

# `features/agentes/frota/` — frota do Grok na tela Agentes (D1)

| Arquivo | Para quê |
|---|---|
| `frota-api.ts` | `GET fleet` (bots e o que cada um opera), `GET agent-messages`, `GET agents/{slug}/messages`; nomes e rótulos em português (papel, tipo, onde roda, estado), ícone de cada tipo, `agruparPorProjeto` (centrais no topo, depois um grupo por projeto com cada bot e os agentes dele) |
| `useFrota.ts` | a frota ao vivo: busca de novo com os eventos `agent`, `agent_message` e `run` e a cada 20 s |
| `FrotaPorProjeto.tsx` | visão por projeto: bot por bot, com os agentes que ele opera (nome real, tipo, onde roda, conta, o que está fazendo, última mensagem, estado e há quanto tempo); clicar abre o Vega focado no agente (`paraFoco`, `abrirConversaCom`); a seta abre onde ele roda (link do chat, do agente do Cursor…) |
| `galaxia.ts` | a disposição da galáxia (testada): sol no centro, bots centrais e o Cobaia (bot de testes, papel `legacy`) como estações de batalha, duas estações do Vega com rotas para os planetas com agentes, um planeta por projeto (os sem agente menores), bots de tarefa como estações e agentes como luas; até 10 planetas por sistema solar |
| `GalaxiaDaFrota.tsx` + `galaxia.module.css` | a galáxia na tela: peças do catálogo `components/pecas` (GPT com a marca do Vega, loops do Grok com alfa por `PecaNoSvg`; lua e estação só tocam o loop com o agente trabalhando ou o planeta focado), zoom e arraste, mapa de sistemas (`MapaDeSistemas.tsx`), painel do projeto focado (`PainelLateralDoProjeto.tsx`) e cartão ao passar o mouse (`CartaoFlutuante.tsx`), logo do Grok no prato das estações de batalha, monograma do Vega nas estações e no sol, luas girando com a logo da ferramenta, naves nas rotas, clique abre o Vega focado (o sol abre o Vega), clique no planeta foca o projeto; movimento reduzido para tudo |
| `frota.module.css` | visual das duas visões (identidade do contrato 09; movimento reduzido respeitado; celular) |

## Conexões
- Usada por `../AgentManager.tsx` (abas "Por projeto", "Galáxia", "Cartões").
- Abre o Vega pelo evento `falarComAgente` de `lib/foco-do-vega.ts`, que o `components/vega/VegaFlutuante.tsx` escuta.
- API: `services/painel-api/src/rotas/frota.rs`. Banco: migration `20261029230000_painel_frota_grok.sql`.

# `features/agentes/frota/` — frota do Grok na tela Agentes (D1)

| Arquivo | Para quê |
|---|---|
| `frota-api.ts` | `GET fleet` (bots e o que cada um opera), `GET agent-messages`, `GET agents/{slug}/messages`; nomes e rótulos em português (papel, tipo, onde roda, estado), ícone de cada tipo, `agruparPorProjeto` (centrais no topo, depois um grupo por projeto com cada bot e os agentes dele) |
| `useFrota.ts` | a frota ao vivo: busca de novo com os eventos `agent`, `agent_message` e `run` e a cada 20 s |
| `FrotaPorProjeto.tsx` | visão por projeto: bot por bot, com os agentes que ele opera (nome real, tipo, onde roda, conta, o que está fazendo, última mensagem, estado e há quanto tempo); clicar abre o Vega focado no agente (`paraFoco`, `abrirConversaCom`); a seta abre onde ele roda (link do chat, do agente do Cursor…) |
| `ConstelacaoDaFrota.tsx` | constelação: Vega no centro, os centrais no primeiro anel, os bots de tarefa no segundo e os agentes em leque em volta do bot; filtro de projeto (Seletor); cada estrela é um botão que abre o Vega focado nela (`posicionar` é testada) |
| `frota.module.css` | visual das duas visões (identidade do contrato 09; movimento reduzido respeitado; celular) |

## Conexões
- Usada por `../AgentManager.tsx` (abas "Por projeto", "Constelação", "Cartões").
- Abre o Vega pelo evento `falarComAgente` de `lib/foco-do-vega.ts`, que o `components/vega/VegaFlutuante.tsx` escuta.
- API: `services/painel-api/src/rotas/frota.rs`. Banco: migration `20261029230000_painel_frota_grok.sql`.

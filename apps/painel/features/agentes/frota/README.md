# `features/agentes/frota/` — frota do Grok na tela Agentes (D1)

| Arquivo | Para quê |
|---|---|
| `frota-api.ts` | `GET fleet` (bots e o que cada um opera), `GET agent-messages`, `GET agents/{slug}/messages`; nomes e rótulos em português (papel, tipo, onde roda, estado), ícone de cada tipo, `agruparPorProjeto` (centrais no topo, depois um grupo por projeto com cada bot e os agentes dele) |
| `useFrota.ts` | a frota ao vivo: busca de novo com os eventos `agent`, `agent_message` e `run` e a cada 20 s |
| `FrotaPorProjeto.tsx` | visão por projeto: bot por bot, com os agentes que ele opera (nome real, tipo, onde roda, conta, o que está fazendo, última mensagem, estado e há quanto tempo); clicar abre o Vega focado no agente (`paraFoco`, `abrirConversaCom`); a seta abre onde ele roda (link do chat, do agente do Cursor…) |
| `galaxia.ts` | a disposição da galáxia (testada), em paisagem e em retrato (celular): sol no centro; os bots centrais e o Cobaia como estações de batalha, com a linha de comando até os planetas dos bots deles; duas estações do Vega nos maiores vãos, com naves só onde há tráfego e no sentido dos dados (pedido indo, resultado voltando); planetas com agentes espalhados na órbita e os vazios no cinturão de fora; cada bot de tarefa é uma estação com os agentes dele orbitando nela (a estação orbita o planeta); agentes de navegador são workers (drones), com a carga voando até quem os comanda quando entregam |
| `RadioDaGalaxia.tsx` | o rádio da galáxia: o canal de um corpo (de 3x de zoom, mouse em cima ou corpo escolhido no toque) ou de uma nave (mouse em cima ou clique: a conversa da rota), pelo `CanalDoRadio` que a galáxia monta; toca o boletim uma vez e mostra cada fala num balão em cima de quem fala (o corpo achado pelo `data-corpo`, seguindo a órbita e a nave); o cartão mostra o boletim e, de longe, a dica do zoom. Só o corpo ou a nave sob o mouse para (órbitas por `:has(.alvo:hover)`, naves pelo laço próprio do `NaveNaRota`) |
| `GalaxiaDaFrota.tsx` + `galaxia.module.css` | a galáxia na tela: peças do catálogo `components/pecas` (GPT com a marca do Vega, loops do Grok com alfa por `PecaNoSvg`; lua e estação só tocam o loop com o agente trabalhando ou o planeta focado), zoom e arraste, mapa de sistemas (`MapaDeSistemas.tsx`), painel do projeto focado (`PainelLateralDoProjeto.tsx`) e cartão ao passar o mouse (`CartaoFlutuante.tsx`), logo do Grok no prato das estações de batalha, monograma do Vega nas estações e no sol, luas girando com a logo da ferramenta, naves nas rotas, clique abre o Vega focado (o sol abre o Vega), clique no planeta foca o projeto; movimento reduzido para tudo |
| `frota.module.css` | visual das duas visões (identidade do contrato 09; movimento reduzido respeitado; celular) |

## Conexões
- A galáxia é a página inicial (`app/(painel)/page.tsx`); `../AgentManager.tsx` usa a visão por projeto (abas "Por projeto" e "Cartões").
- Abre o Vega pelo evento `falarComAgente` de `lib/foco-do-vega.ts`, que o `components/vega/VegaFlutuante.tsx` escuta.
- API: `services/painel-api/src/rotas/frota.rs`. Banco: migration `20261029230000_painel_frota_grok.sql`.

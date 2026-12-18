---
name: camadas-vega-atlas-piloto
description: "Arquitetura em camadas do Gabriel e o piloto de 02/11 (VEGA gerenciado na Claude Platform + Atlas, camada 1 nossa em Haiku alto)"
metadata:
  node_type: memory
  type: project
  originSessionId: a7313128-fb6c-4720-8c85-b6511f8df27a
  modified: 2026-11-03T02:14:01.246Z
---

Gabriel (02/11/2026) definiu duas camadas: **camada 1** = o "pseudo agente" que já usamos (tudo hospedado por nós no Fly/VPS, só a conversa vai à API): executa as ferramentas do painel, cascatas (como o Edwin), edições do painel com o Vega Retro, Distilla reduzido para componentes na VPS, escolha do agente certo, ponte com Supabase/CLI recebendo pedidos estruturados. **Camada 2** = agentes gerenciados da Claude Platform (skills, memória, treinamento travado).

Piloto montado na conta do Fernando: VEGA gerenciado (`agent_015AKJPaYcXSVeANUCPDFxoC`, versão 3: Haiku 5.5 médio como o processo/09 §D, conselheiro Opus 5.5; skill do método com processo 06 a 10) e a camada 1 chamada **Atlas** (Haiku 5.5 esforço alto, sempre). Código e resultados em `agentes/camadas-piloto/README.md` na main (5e4d92ef).

**Why:** a preocupação dele é que os agentes não seguem regras e método quando o treinamento é só o repositório/BASE; fatos funcionam, comportamento não.

Ainda em 02/11: Atlas servido por MCP no Fly `sintetica-atlas`. Esclarecimento do Gabriel: o Atlas É o agente do painel ("como era nosso VEGA antes... tudo conectado nativamente"), então desde f5e37332 ele é o `services/agente` (mesmo laço, BASE e ferramentas, Haiku 5.5 alto, conta do Fernando) em `services/agente/src/atlas/` + `infra/atlas/`; o protótipo de 3 ferramentas saiu. VEGA gerenciado v4 usa o MCP e tem o Edwin no time; Edwin gerenciado `agent_019L6wSkvfvH79dvtJ2psdHL` (Haiku médio). Custo nativo US$0,02-0,06 por pedido (prefixo de 136 mil tokens passa de 100 mil: faixa longa do Haiku). O texto do pedido nomeia a ferramenta do painel para cada coisa, senão ele cai no terminal. Ids em `agentes/camadas-piloto/estado.json`; `budget.amount` da sessão é em centavos. Depois (d843b820, c4f20264): BASE enxuta do Atlas (64 mil tokens, US$0,003-0,015 por pedido), skill `indice-da-camada-2` (VEGA v5, Edwin v2), identidade do Atlas (azul do céu, emblema em public/painel/atlas, `AtlasMarca`), cadastro `atlas` camada diretor pai vega-gerenciado, e `AtlasCard` no chat conferido na tela publicada. Fonte: `docs/integracoes/atlas.md`.

**How to apply:** nunca sair da conta do Fernando logada no navegador; não desconectar a conta dele. Para mexer no Atlas: `agentes/camadas-piloto/atlas-mcp/README.md` e deploy com `flyctl deploy -a sintetica-atlas --remote-only`. Faltam testar `pedir_a_frota` e `edwin_etapa`; webhooks e agendamento só com pedido do Gabriel. Ligado a [[duas-contas-de-api]], [[feedback-nunca-afirmar-sem-testar]].

---
name: feedback-terceirizar-com-a-frota
description: Redigir, montar, pesquisar e gerar vai pela frota (Task Giver, Diretor, Workers gratuitos), nunca por conversa do Vega (US$ 2-3 cada); método L6 em processo/05
metadata:
  type: feedback
---

O Gabriel ficou bravo quando gerei uma proposta pelo Vega (30/10/2026): "Por que caralhos iria gastar 3 dólares só pra isso ??? Tem que terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre".

**Why:** a API do Claude é paga por token (conversa do Vega medida em US$ 2 a 3); a frota (Grok, DeepSeek e outros Workers, Cursor, Colab) roda na cota das assinaturas. O `processo/05` já tinha a escada de decisão (código, Worker gratuito, Haiku, Sonnet, Opus) e eu pulei os degraus baratos.

**How to apply:** antes de montar qualquer fluxo que produza conteúdo, desenhe como pedido à frota (`talk_to_agent` ao Task Giver, até 12.000 caracteres) + entrega por `a2a`/RPC + passo por código no agendador, como o Edwin e a proposta do CRM. Teste sem modelo (`teste_no_ar.py`). Vale para todo agente; está em `CLAUDE.md` e `processo/05` (L6 e L7). Ver [[propostas-e-contratos]], [[feedback-nenhuma-compra-de-api]], [[vega-modelos-e-cache]].

**Reforço (30/10/2026, sobre pesquisa de CNPJ e fontes):** "VEGA, EDWIN, DISTILLA, SPIDER, eles DELEGAM! Eles planejam, criam estratégia, delegam com inteligência." A API do Claude executa algo no painel ou delega, SEMPRE; nunca pesquisa, lê fontes com `curl` nem redige sozinha. Corrigido: passo 4 da rotina `clientes-diario` (migration 20261030310000) agora pede ao Task Giver. Pesquisa de CNPJ (FAENOL, Grupo Colabor) também vai pela frota.

---
name: painel-usuarios-e-auditoria
description: Usuários do painel A2A — gabriel é admin (só ele vê Auditoria); Bruno Sabino tem foco CRM e teto no Vega
metadata:
  type: project
---

Desde 2026-10-29 o painel distingue usuários. Os campos ficam em `panel_users`:
- `role`: `gabriel` = admin. Só o admin vê a tela `/auditoria`, com usuários ativos, o que cada um fez e o gasto do Vega.
- `focus`: `Bruno Sabino` = `crm`. O menu dele mostra só CRM, Carteira e Conversa, e o painel abre no CRM.
- `vega_limit_day_usd` e `vega_limit_month_usd`: o Bruno tem US$ 5 por dia e US$ 20 por mês (o mensal era 40 e baixou para 20 em 2026-10-29, a pedido do Gabriel). A API devolve 429 ao passar do limite, e o Gabriel ajusta na Auditoria.

**Why:** o Gabriel quer ver tudo o que cada pessoa faz, evitar custo alto do Vega com o sócio, e quer o uso do Bruno focado no CRM.
**How to apply:** qualquer tela ou ação nova precisa respeitar `itemVisivel` (em `packages/ui/src/lib/nav.ts`), e todo novo jeito de disparar o Vega precisa chamar `usuarios::checar_limite_do_vega` e `atribuir_conversa`. O agente nunca entra com a senha do Bruno; a visão dele se confere por teste ou pelo próprio Gabriel. Ver [[painel-clientes-crm-c2]] e [[feedback-entregar-de-verdade]].

---
name: receita-brasilapi-no-painel
description: BrasilAPI (Receita por CNPJ, grátis) roda dentro de Clientes e CRM por código; agente recebe dado pronto; sem página nova
metadata:
  type: project
---

Em 30/10/2026 o Gabriel mandou colocar a BrasilAPI no sistema: dado público por código no painel, agente usa o dado pronto e só pesquisa a fundo o resto. **Sem página ou módulo próprio**, só rodando natural em Clientes e CRM.

**Why:** ele já tinha dito "tudo que for possível no painel é código"; eu havia deixado o Vega reler fontes com `curl` e ia mandar achar CNPJ pela frota quando a Receita se consulta de graça por código.

**How to apply:** `services/painel-api/src/receita.rs` (gancho ao gravar cliente com `cnpj`, rodada de hora em hora, `metadata.receita`), ficha mostra. Doc: `docs/integracoes/brasilapi.md`. BrasilAPI só vai de CNPJ para dados; achar o número pelo nome é busca (frota). Nunca trocar o CNPJ digitado. Ver [[feedback-terceirizar-com-a-frota]], [[painel-clientes-crm-c2]].

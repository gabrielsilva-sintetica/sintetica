---
name: propostas-e-contratos
description: "Método de propostas facilitadas e contratos da SINTETICA, modelos novos no Drive e gerador docx no repo (C4, 30/10/2026)"
metadata:
  node_type: memory
  type: project
  originSessionId: 5ddbecb4-563b-45be-a24a-fd907f7df0e5
  modified: 2026-10-30T20:43:27.849Z
---

Método em `docs/comercial/propostas-e-contratos.md` (inventário ao lado); modelos novos na pasta Drive `SINTETICA SOLUTIONS › Modelos comerciais (propostas e contratos)`; gerador em `docs/comercial/modelos/` (`node gerar.js saida`). Rascunhos DOIZ, FAENOL, Piemonte e All Hands nas pastas `02` (nada enviado). Itens [novo] do método (reajuste IPCA, multa/juros, teto de responsabilidade, numeração SIN-P/C) esperam OK do Gabriel.

**Why:** pedido do Gabriel de 30/10 para documentar o método e refazer o modelo com a marca.
**How to apply:** nova proposta = objeto novo em `rascunhos.js`, salvar `RASCUNHO —` na pasta 02 da empresa e atividade `proposal` no painel. Ver [[painel-clientes-crm-c2]] e [[drive-pastas-com-copias-locais]].

**Atualização 30/10 (fase 2, no ar e corrigida):** área Proposta no CRM publicada. **A geração vai pela frota, não pelo Vega** (pedido do Gabriel: "terceirizar tudo isso com as Grok Machines", ver [[feedback-terceirizar-com-a-frota]]): gerar → Task Giver → Diretor/DeepSeek → `a2a proposta entregar` (CLI 1.12.0) → o painel monta o .docx por código. Custo de API zero (conversa do Vega = US$ 2 a 3). Teste no ar sem modelo: `python docs/comercial/modelos/ferramentas/teste_no_ar.py --pasta-drive 1Ph9KD2KQlzKy7yBfYtDjLHqjPQulLTXL`. Publicar: `bash scripts/painel/publicar.sh --fly`. Armadilha: Python em modo texto parte o CR literal do `sed` do `infra/Dockerfile` (hoje é `sed -i 's/$//'` escrito como texto); rode `docker build --check -f infra/Dockerfile .` antes do deploy.

# src/tools — catálogo de ferramentas do contrato 07

| Arquivo | Para quê |
|---|---|
| `catalog.ts` | as 21 ferramentas (12 leitura, 2 escrita interna, 7 confirmação) com esquema estrito (zod), descrição em PT-BR e execução via `/v1/interno/*`; `ferramentasParaApi()` gera a lista determinística enviada à API |
| `delegar.ts` | `delegar_leitura`: busca o material, entrega ao scout (saída estruturada) ou ao worker (resposta curta) |
| `packet.ts` | espelho em zod do contrato 04 (um teste compara com o JSON Schema real) (aceite, `read`, `touch` e `do_not_touch` opcionais; `acceptance` é texto livre ou lista) |
| `tipos.ts` | tipos `ToolDef`, `ToolCtx`, `ToolOutput` e `ErroDeFerramenta` |

Regra: ferramenta `confirm` **não** tem `executar`; o laço só cria a `pending_action`. Como adicionar: `docs/integracoes/agente.md` (seção 10).

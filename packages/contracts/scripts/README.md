# scripts/

| Arquivo | O que faz |
|---|---|
| `sync-schemas.mjs` | copia `painel/contratos/*.schema.json` para `schemas/` (e remove da cópia o que saiu da fonte) |
| `gen-types.mjs` | gera `src/generated/*.ts` a partir de `schemas/`; exporta `gerarTudo()`, usado pelo teste que confere se os tipos estão em dia |

Rodam pelos scripts do `package.json` do pacote (`sync-schemas`, `gen-types`). Sem segredos, sem rede.

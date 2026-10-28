# scripts — build e medição

| Arquivo | Comando | Para quê |
|---|---|---|
| `montar-base.ts` | `npm run base:build` | lê os MDs da raiz e grava `base/BASE.txt` (+ `BASE.meta.json` com hashes) em ordem fixa |
| `contar-tokens.ts` | `npm run base:contar -- --env <arquivo>` | mede BASE + PAPEL + ferramentas em tokens e valida o pedido da API; **não é cobrado** |

Conexões: usam `src/base-build.ts`, `src/camadas.ts` e `src/tools/catalog.ts`.

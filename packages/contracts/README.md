# @painel/contracts

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Contratos do painel A2A em código: **schemas JSON**, **tipos TypeScript gerados**, **validadores (Ajv 2020 + formats)** e **fixtures** de teste. Quem fala o formato dos agentes (a API em Rust, o agente do chat, a interface, o CLI `a2a`) usa estes arquivos.

## A fonte da verdade
Os schemas canônicos moram em `painel/contratos/` (na raiz do repositório). A pasta `schemas/` daqui é **cópia conferida por teste**: nunca se edita à mão. Para mudar um formato, o Gabriel decide, o schema canônico muda, e depois:

```bash
npm run sync-schemas -w packages/contracts   # copia painel/contratos/*.schema.json para schemas/
npm run gen-types -w packages/contracts      # regera src/generated/
npm test -w packages/contracts               # confere cópia, tipos, fixtures
```

## Pastas
| Pasta | O que tem | Conecta com |
|---|---|---|
| `schemas/` | cópia dos 4 schemas (evento, comando, packet, continuidade) | `painel/contratos/` (fonte), `scripts/sync-schemas.mjs` |
| `scripts/` | `sync-schemas.mjs`, `gen-types.mjs` | `schemas/`, `src/generated/` |
| `src/` | `index.ts` (o que o pacote exporta), `validators.ts` (Ajv) | `schemas/`, `src/generated/` |
| `src/generated/` | tipos TypeScript gerados (não editar) | `scripts/gen-types.mjs` |
| `fixtures/` | exemplos válidos e inválidos + `erros_esperados.json` | testes; também servem a quem implementa o formato em outra linguagem (Rust, CLI) |
| `test/` | testes de ponta a ponta do pacote (`node --test`) | tudo acima |

## Como usar
```ts
import { validateEvent, type EventV1 } from "@painel/contracts";

if (!validateEvent(corpo)) {
  // validateEvent.errors diz o que falhou; devolva ao usuário uma mensagem em PT-BR sem detalhe interno
}
```
O pacote é exportado **como código TypeScript** (sem etapa de build): funciona no Node 24 (que remove os tipos sozinho) e no Next.js com `transpilePackages: ["@painel/contracts"]`. As funções `validate*` são type guards. `createValidators({ allErrors: true })` devolve um conjunto novo que reporta todos os erros de uma vez (use em teste, não em entrada pública).

## Atenção
- O Ajv compila os schemas com `new Function`. Isso roda bem no servidor (Node), mas **não** em página com CSP sem `unsafe-eval`; valide no servidor (BFF), não no navegador.
- Conteúdo que chega de agentes é dado não confiável: valide na borda, renderize como texto, limite tamanho (contrato de segurança).
- As fixtures usam apenas dados da Sintetica; nada de cliente, e nenhum valor de segredo.
- Dependências fixas (justificativa no MD de execução da A1): `ajv`, `ajv-formats`; de desenvolvimento, `json-schema-to-typescript`, `typescript`, `@types/node`.

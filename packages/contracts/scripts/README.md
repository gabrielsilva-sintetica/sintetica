# scripts/

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | O que faz |
|---|---|
| `sync-schemas.mjs` | copia `painel/contratos/*.schema.json` para `schemas/` (e remove da cópia o que saiu da fonte) |
| `gen-types.mjs` | gera `src/generated/*.ts` a partir de `schemas/`; exporta `gerarTudo()`, usado pelo teste que confere se os tipos estão em dia |

Rodam pelos scripts do `package.json` do pacote (`sync-schemas`, `gen-types`). Sem segredos, sem rede.

# src/distilla — o Distilla, subagente de front-end do Vega (D3)

| Arquivo | Para quê | Conecta com |
|---|---|---|
| `base.ts` | BASE do Distilla (ordem fixa, cacheável: `DISTILLA.md`, memórias de aplicação, mapa, modelos de prompt, contratos 09 e 11, fluxo de peças) e o índice do repositório `agentes/distilla` (319 MDs cortados por seção) | `scripts/montar-base.ts` grava `base/DISTILLA_BASE.txt` e `base/DISTILLA_CONHECIMENTO.json` |
| `conhecimento.ts` | busca BM25 sem dependência (título 2x, caminho 3x, no máximo 2 trechos por arquivo) e leitura de arquivo ou seção | `laco.ts` (`buscar_conhecimento`, `ler_conhecimento`) |
| `laco.ts` | o laço: 1 rodada (plano, consulta) ou N de polimento (padrão 5, uma lente por rodada), cada uma limpa (pedido + contexto do Vega + resumo das anteriores), até 10 voltas de ferramenta, fim em `entregar_rodada` (esquema zod); grava a execução em `distilla-execucoes`; emite o evento `subagent` | `loop.ts` (pelo `ctx.invocarDistilla`), `tools/catalog.ts` (ferramentas emprestadas, só leitura) |
| `nomes.ts` | nomes fixos (Distilla, coleções) sem dependência, para não criar ciclo de import | `laco.ts`, `tools/distilla.ts`, `loop.ts` |

- Modelo: o do manager (Opus 5.5), esforço `medium`, até 16 mil tokens por chamada. Custo conta no mesmo teto da conversa, com `purpose = "distilla"` no `llm_usage`.
- Ferramentas dele: `buscar_conhecimento`, `ler_conhecimento`, `entregar_rodada` e, emprestadas do Vega, `listar_projetos`, `listar_arvore_repo`, `ler_arquivo_repo`, `buscar_no_repo`, `ver_commits_repo`, `listar_colecoes`, `consultar_colecao`, `ver_frota`. Ele não despacha: devolve `despachos` e o Vega manda.
- Método: `agentes/distilla/DISTILLA.md`. Integração: `docs/integracoes/distilla.md`. Testes: `test/distilla.test.ts`.

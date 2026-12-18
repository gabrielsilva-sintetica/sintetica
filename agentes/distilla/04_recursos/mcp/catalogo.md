# Catálogo de MCPs testados

> Servidores MCP (Model Context Protocol) que a base testou por **aperto de mão** (`04_recursos/ferramentas/mcp-aperto-de-mao.mjs`:
> `initialize` + `tools/list` por stdio) ou leu no código. Versão fixada com ≥ 2 semanas de publicação na data do teste
> (METODO §10). A configuração pronta está em [mcp.json.exemplo](mcp.json.exemplo). Atualizado em 2026-10-23 a partir
> dos docs 16, 19, 22 e 23; rodadas 5 e 6 (docs 25 e 27) em 2026-10-23.
>
> **Antes de configurar:** confira de novo a versão (`npm view <pacote> time --json`), refaça o aperto de mão e leia as
> flags de coleta de dados. MCP é código de terceiros rodando com as permissões do agente.

## Testados por aperto de mão [MEDIDO]
| Servidor | Versão (publicação) | Data do teste | Licença | Ferramentas medidas | Privacidade (flags) | Para quê | Doc |
|---|---|---|---|---|---|---|---|
| `chrome-devtools-mcp` | 1.10.1 (2026-09-23) | 2026-10-23 | Apache-2.0 | **30**: navegação, clique, formulário, `take_snapshot`, `take_screenshot`, `evaluate_script`, console, rede, `performance_start_trace`/`stop_trace`/`analyze_insight`, **`lighthouse_audit`**, `take_heapsnapshot` | `--no-usage-statistics --performance-crux=false` + env `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1` (não tiram ferramentas); `--slim` deixa 3 | traces LCP/INP, console, rede e Lighthouse pelo agente; só contra localhost/preview | 22 §0.3, §2.1 |
| `@playwright/mcp` | 0.0.83 (2026-09-28) | 2026-10-23 | Apache-2.0 | **25**: `browser_navigate`, `browser_snapshot`, `browser_resize`, `browser_take_screenshot`, `browser_fill_form`… | `--headless --isolated` (perfil descartável); baixa o navegador na 1ª vez | abrir o app a 375 px e no desktop e ler a árvore de acessibilidade | 19 §0-§1 |
| `next-devtools-mcp` | 0.4.0 (2026-06-24) | 2026-10-23 | MIT | **4**: `nextjs_index`, `nextjs_call`, `nextjs_docs`, `browser_eval` | — | erros de build/runtime, rotas e logs do `next dev` (Next 16, `/_next/mcp`) e docs oficiais | 19 §0 |
| `@upstash/context7-mcp` | 4.3.0 (2026-10-09) | 2026-10-23 | MIT | **2**: `resolve-library-id`, `query-docs` | envia à Upstash o nome da biblioteca e a pergunta — **não pôr código nem dado do projeto** | documentação atual de bibliotecas | 19 §0-§1 |
| `@sentry/mcp-server` | 0.42.0 (2026-09-25) | 2026-10-23 | **FSL-1.1-ALv2** | **9**: `find_organizations`, `find_projects`, `search_issues`, `search_events`, `get_sentry_resource`, `update_issue`, `analyze_issue_with_seer`, `search_sentry_tools`, `execute_sentry_tool` | buscas "com IA" mandam a consulta a um provedor de LLM: **sem chave de LLM no env**; `--disable-skills=seer`; `--host` para self-hosted | erros do front, se o Sentry for adotado | 23 §0.3 |
| `@umami/mcp` | 0.2.0 (2026-09-10) | 2026-10-23 | MIT | **23**, só leitura: `list_websites`, `get_website_stats`, `get_website_metrics`, `get_realtime`, `get_events`, `get_sessions`, `list_funnels`, `run_funnel`, `run_journey`, `run_retention`, `get_performance`… (anuncia "0.1.0") | precisa de `UMAMI_URL` + `UMAMI_API_TOKEN` (self-hosted) ou `UMAMI_API_KEY` (cloud) | métricas de uso sem cookie, se o Umami for adotado | 23 §0.3 |
| `@openfeature/mcp` | 0.0.22 (2026-05-12) | 2026-10-23 | `package.json` sem licença; repositório Apache-2.0 | **2**: `install_openfeature_sdk`, `ofrep_flag_eval` | — | guia de instalação do SDK; pouco a acrescentar | 23 §0.3 |
| `@shopify/dev-mcp` | 1.16.0 (2026-09-25) | 2026-10-23 | ISC | **5**: `feedback`, `learn_shopify_api`, `search_docs_chunks`, `validate`, `validate_theme` | `OPT_OUT_INSTRUMENTATION=true` desliga a telemetria | só para quem desenvolve para Shopify | 25 §0.5 |
| `@growthbook/mcp` | 2.2.0 (2026-10-06) | 2026-10-23 | MIT | **4** genéricas: `growthbook_api_read`, `growthbook_api_write` (**escrita**), `growthbook_list_skills`, `growthbook_read_skill` (anuncia "GrowthBook MCP Thin 2.2.0") | `GB_API_KEY` (use chave só de leitura) + `GB_EMAIL` | testes A/B e flags, se o GrowthBook for adotado | 25 §0.5 |
| `@supabase/mcp-server-supabase` | 0.13.0 (2026-09-17) | 2026-10-23 | Apache-2.0 | **13** com `--read-only --project-ref`: `search_docs`, `list_tables`, `list_extensions`, `list_migrations`, `execute_sql`, `query_logs`, `get_advisors`, `get_project_url`, `get_publishable_keys`, `generate_typescript_types`, `list_edge_functions`, `get_edge_function`, `list_branches` | sempre `--read-only` e `--project-ref`; `execute_sql` continua, em transação só de leitura [LIDO]; token por env | projetos em Supabase | 27 §0.5 |
| `a11y-mcp` | 1.1.0 (2026-09-13) | 2026-10-23 | MPL-2.0 | **2**: `audit_webpage`, `get_summary` (axe) | — | dispensável se o axe já roda por script | 22 §0.3 |
| `lighthouse-mcp` | 0.1.17 (2026-09-13) | 2026-10-23 | MIT | **2**: `run_audit`, `get_performance_score` | — | dispensável: `lighthouse_audit` do chrome-devtools-mcp | 22 §0.3 |
| `figma-developer-mcp` | 0.13.2 (2026-06-18) | 2026-10-23 | MIT | **2**: `get_figma_data`, `download_figma_images` (subiu com chave fictícia) | pede token pessoal do Figma | só se o design viver no Figma | 22 §0.3 |

## Lidos no código ou na documentação (sem aperto de mão)
| Servidor | Tipo | Licença | Ferramentas | Observação | Doc |
|---|---|---|---|---|---|
| `shadcn` MCP (CLI 4.22.1) | stdio local (`npx shadcn@<versão> mcp`) | MIT | **7**: `get_project_registries`, `list_items_in_registries`, `search_items_in_registries`, `view_items_in_registries`, `get_item_examples_from_registries`, `get_add_command_for_items`, `get_audit_checklist` [LIDO `packages/shadcn/src/mcp/index.ts`] | não grava arquivos: devolve o comando `shadcn add`; sem `registries` na busca, exclui o `@shadcn` embutido | 16 §1.5 |
| Storybook MCP (`@storybook/addon-mcp` 10.6.1) | HTTP em `/mcp`, servido pelo Storybook | MIT | escrever story, prévia, documentação de componentes, rodar testes (com `addon-vitest`) [LIDO] | exige Storybook rodando | 22 §0.3, §2.2 |
| MCP oficial do Figma | servidor local do app ou remoto, com login | proprietário | [NÃO CONFIRMADO] | — | 22 §0.3 |
| MCPs hospedados de catálogo (21st.dev, Untitled UI, ReUI, Lovable, v0, shadcn/studio, Layers) | HTTP remoto com conta/chave | variadas | — | também são catálogo e cobrança; não acrescentam ao MCP do shadcn para um DS próprio | 16 §3.2, 17 §3 |
| Landingfolio MCP | HTTP remoto com token | — | 10 anunciadas | **não usar**: a resposta traz `next_steps` dirigidos ao agente (instrução embutida) | 25 §0.5 |
| `@stripe/mcp` 0.3.3 (2026-03) | stdio | MIT | — | pede chave de API real; não testado | 25 §0.5 |
| `@posthog/mcp` 0.23.0 | — | MIT | — | **não é servidor MCP**: SDK de analytics para quem escreve servidores | 25 §0.5 |
| MCPs de design system (Atlassian, Carbon, Primer, Linear, Refero) | HTTP remoto | variadas | — | endpoints em [04_recursos/links/agentes-mcp-e-ferramentas.md](../links/agentes-mcp-e-ferramentas.md) | 20 |
| `nuxt-ui` (oficial) | **HTTP remoto** `https://ui.nuxt.com/mcp` (sem instalar; `X-MCP-Tools` limita ferramentas) | MIT | **12** + recursos e prompts: `search-components`, `search-composables`, `search-icons`, `get-component`, `get-component-metadata`, `search-documentation`, `get-documentation-page`, `list-templates`, `get-template`, `list-examples`, `get-example`, `get-migration-guide` [LIDO: doc + `docs/server/mcp/`] | só para projetos Vue/Nuxt; `GET` responde 405 (aceita só `POST`, o esperado) [MEDIDO] | 33 §1.8 |
| `@chakra-ui/react-mcp` 2.1.1 (2025-11-03) | stdio (`npx`) | MIT | 9: `list_components`, `get_component_props`, `get_component_example`, `get_theme`, `theme_customization`, `v2_to_v3_code_review` + 2 Pro (`CHAKRA_PRO_API_KEY`) [LIDO: `apps/mcp/src`] | só React + Chakra v3 | 33 §1.10 |
| `flowbite-mcp` 1.1.5 (2026-01-04) | stdio ou HTTP (`--mode http --port 3000`) | MIT | 2: Figma → código (exige `FIGMA_ACCESS_TOKEN`) e tema a partir de uma cor [LIDO] | o token do Figma dá acesso aos arquivos da conta: só com conta de teste | 33 §1.7 |
| `@karthikmudunuri/mcp` (Eldora UI) | stdio (`npx …@latest`) | MIT | [NÃO CONFIRMADO] | doc oficial em rascunho (`published: false`); `@latest` sem versão fixa: **não usar** até haver versão publicada estável | 33 §1.3 |
| `daisyui-blueprint` (daisyUI) | stdio, **pago** (US$ 22/mês…) | comercial | 6: configuração, regras, direção criativa, 211 arquiteturas de página, sintaxe, inspeção de qualidade [LIDO] | chave de licença + e-mail + Figma por variável; a skill gratuita da daisyUI cobre o essencial | 33 §1.6 |

## Escolha rápida
- **Ver e medir a tela** (desempenho, console, rede, Lighthouse, árvore de acessibilidade): `chrome-devtools-mcp` (com as
  flags de privacidade) ou `@playwright/mcp` — um dos dois basta.
- **Next.js em desenvolvimento**: `next-devtools-mcp`.
- **Componentes de registry**: MCP do `shadcn` + registries declarados no `components.json`.
- **Documentação de biblioteca**: `context7` (sem dado do projeto na pergunta).
- **Monitoramento/métricas**: Sentry e Umami só se a ferramenta for adotada.

## Como acrescentar um MCP (sessão de pesquisa ou orquestrador)
1. `npm view <pacote> time --json` → escolha a versão mais nova com ≥ 2 semanas.
2. `node 04_recursos/ferramentas/mcp-aperto-de-mao.mjs "npx -y <pacote>@<versão> [flags]"` → anote servidor, versão anunciada e
   ferramentas.
3. Leia o README: flags de telemetria, o que é enviado para fora, licença (`package.json` × repositório).
4. Acrescente a linha aqui (com o doc de origem) e a entrada em `mcp.json.exemplo`.

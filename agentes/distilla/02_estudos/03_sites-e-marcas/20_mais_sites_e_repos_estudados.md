# 20 — Mais sites e repositórios estudados: back-office, formulários, tabelas, filtros e painéis

> Estudo de 2026-10-23, segunda rodada do doc 17. Nada aqui repete os docs 15 §1.8, 16 e 17. O foco é a área logada: formulários robustos, tabelas, filtros, painéis, navegação e o que funciona **sem JavaScript ou com melhoria progressiva**. São **10 repositórios**, clonados raso (sparse) em `05_terceiros/repos_ref/` e medidos com o mesmo script de grep do doc 17 (`medir.mjs`, no scratchpad), e **10 sites** de design system, galerias e pesquisa, estudados pelo site, pela doc em markdown, pelo `llms.txt` e por WebFetch. O suporte de navegador vem do pacote `web-features` 3.44.0 (dados do Baseline). A seção 6, **"Lições gerais para back-office sem JS obrigatório"**, traz as recomendações (estudo de caso num produto real, identidade omitida)
>
> Marcas: **[LIDO]** = lido no código ou na doc oficial (com arquivo); **[MEDIDO]** = rodado/contado por mim nesta data; **[ESTIMADO]** = ordem de grandeza; **[NÃO CONFIRMADO]** = não verifiquei; **[INFERÊNCIA]** = conclusão minha.

| Clone | Commit | Data do commit | Licença | Versão |
|---|---|---|---|---|
| `05_terceiros/repos_ref/govuk-frontend` (sparse: `packages/govuk-frontend/src`) | `69b59f5` | 2026-10-23 | MIT | 6.6.0 |
| `05_terceiros/repos_ref/moj-frontend` (sparse: `src/moj`) | `c35075a` | 2026-10-09 | MIT | — |
| `05_terceiros/repos_ref/uswds` (sparse: `packages`) | `029d6d7` | 2026-10-09 | domínio público (CC0), com partes Apache-2.0/OFL | 3.14.0 |
| `05_terceiros/repos_ref/conform` (sparse: `packages`, `docs`) | `363289a` | 2026-10-20 | MIT | 1.21.2 |
| `05_terceiros/repos_ref/tanstack-form` (sparse: core, react, nextjs) | `2216fde` | 2026-10-01 | MIT | 1.33.5 |
| `05_terceiros/repos_ref/tanstack-table` (sparse: core, react) | `c14e022` | 2026-10-21 | MIT | 9.3.1 |
| `05_terceiros/repos_ref/nuqs` (sparse: `packages/nuqs`) | `3d19541` | 2026-10-19 | MIT | npm 2.10.2 |
| `05_terceiros/repos_ref/primer-react` (sparse: `packages/react`, `packages/mcp`) | `190fafd` | 2026-10-23 | MIT | 38.43.0; `@primer/mcp` 1.1.2 |
| `05_terceiros/repos_ref/carbon` (sparse: componentes React e SCSS) | `a16813e` | 2026-10-23 | Apache-2.0 | `@carbon/react` 1.119.0 |
| `05_terceiros/repos_ref/visx` (sparse: shape, xychart, chart, a11y, registry, responsive, tooltip) | `485c035` | 2026-06-22 | MIT | 4.0.0 |

## 0. Resumo

### 0.1 Repositórios (10)
| # | Item | O que é | Canal | Next 16 · React 19.3 · Tailwind 4 | Sem JS / `style` [MEDIDO] | Para um produto com área logada |
|---|---|---|---|---|---|---|
| 2.1 | GOV.UK Frontend | componentes do governo britânico (HTML + Sass + JS opcional) | npm; macros Nunjucks | não é React; padrões copiáveis | 26/39 sem JS; **0** `style=` | **resumo de erros, erro entre dica e campo** |
| 2.2 | MOJ Frontend | extensão do GOV.UK para sistemas internos (back-office) | npm; Nunjucks | idem | 23/36 sem JS; 0 `style=` nos templates | **filtros selecionados como links, progress bar, timeline** |
| 2.3 | USWDS | design system do governo dos EUA | npm; Twig/HTML + JS | idem | 53/74 pacotes sem JS; combo box melhora um `<select>` | step indicator; combo box progressivo |
| 2.4 | Conform | validação de formulário "progressive enhancement first" | npm `@conform-to/*` | peer React ≥ 18 | funciona sem JS com Server Actions [LIDO] | contrato de erro do servidor |
| 2.5 | TanStack Form | estado de formulário tipado + validação no servidor | npm | peer React 17–19 | não promete funcionar sem JS [LIDO: ausência] | não |
| 2.6 | TanStack Table | motor headless de tabela, v9 por *features* | npm | peer React ≥ 18; adaptador `'use client'` | depende de JS no cliente | só se houver tabela com JS |
| 2.7 | nuqs | estado na URL tipado | npm; `nuqs/server` | Next ≥ 14.2, React ≥ 18.2 | **parsers e serializer rodam no servidor** | **contrato de URL e chips sem JS** |
| 2.8 | Primer React | design system do GitHub + MCP | npm; MCP `@primer/mcp` | React 18/19; CSS Modules | 46 arquivos com `style={` | contrato de a11y da DataTable |
| 2.9 | Carbon | design system da IBM | npm; Sass obrigatório | React 16.8–19; **0 `'use client'`** | 9 com `style={` | regras de status e de painel |
| 2.10 | visx 4 | primitivas SVG para gráficos + registry + a11y | npm; registry GitHub | React 18/19 | `@visx/shape`: 0 `style={`; registry: 17/23 `style={` | **painel em SVG renderizado no servidor** |

### 0.2 Sites (10)
| # | Item | O que é | Licença · preço | Agentes: MCP · `llms.txt` | Para um produto com área logada |
|---|---|---|---|---|---|
| 1.1 | Atlassian Design System | DS do Jira/Confluence | pacotes `@atlaskit/*` Apache-2.0 | MCP hospedado + `npx -y @atlaskit/ads-mcp` · 5,8 KB + `llms-full` 576 KB | Lozenge para status não numérico |
| 1.2 | Shopify Polaris | DS do admin da Shopify, agora em web components | Polaris React **descontinuado** | — · o site devolve HTML | não |
| 1.3 | Material 3 | DS do Google | Material Web Apache-2.0, **em manutenção** | — · 404 | não |
| 1.4 | Apple HIG | diretrizes da Apple | — | — · 404 (doc em JSON) | regras de gráfico |
| 1.5 | Linear | produto de referência de back-office | SaaS | MCP `mcp.linear.app` · 8,8 KB | filtros na URL, compartilháveis |
| 1.6 | Stripe | padrões dos Stripe Apps (dentro do Dashboard) | SDK MIT | skills/CLI · 98 KB | chip "sugerido × ativo"; toast × banner |
| 1.7 | Vercel Geist | DS da Vercel | pacotes não públicos no npm | doc `.md` · 5,4 KB | modelos de estado vazio; StatusDot |
| 1.8 | Mobbin, Refero, Page Flows | galerias de telas e fluxos reais | pagos (Mobbin US$ 10–15/mês) | MCP pagos (Mobbin, Refero) · 2,9 KB / 5,2 KB / 404 | pesquisa visual |
| 1.9 | Baymard Institute | pesquisa de usabilidade de formulários | artigos grátis; base paga | — · 90 KB | mensagens adaptativas; obrigatório × opcional |
| 1.10 | Nielsen Norman Group | pesquisa de UX | artigos grátis | — · 404 | 4 tarefas de tabela; regras de erro |

### 0.3 Baseline das peças HTML declarativas (`web-features` 3.44.0, 2026-10-23) [MEDIDO]
| Recurso | Baseline | Desde | Navegadores |
|---|---|---|---|
| `<dialog>` | **amplo** | 2022-03-14 (amplo em 2024-09-14) | Chrome 37, Firefox 98, Safari 15.4 |
| `<details name>` (sanfona exclusiva) | recente | 2024-09-03 | Chrome 120, Firefox 130, Safari 17.2 |
| atributo `popover` | recente | 2025-01-27 | Chrome 116, Firefox 125, Safari 17 (iOS 18.3) |
| `::details-content` | recente | 2025-09-16 | Chrome 131, Firefox 143, Safari 18.4 |
| *invoker commands* (`commandfor` / `command="show-modal"`) | recente | **2025-12-12** | Chrome 135, Firefox 144, Safari 26.2 |
| `field-sizing` | recente | 2026-06-16 | Chrome 123, Firefox 152, Safari 26.2 |
| `<select>` personalizável (`appearance: base-select`) | **não** | — | Chrome 135, Safari 27; Firefox não |
| *anchor positioning* | **não** | — | — |
| *interest invokers* (`interestfor`) | **não** | — | só Chrome 142 |

Pela definição do Baseline, "amplo" chega 30 meses depois do "recente"; para os *invoker commands*, isso dá ~2028-06 [INFERÊNCIA].

---

## 1. Sites

### 1.1 Atlassian Design System (atlassian.design)
- **O que é:** o design system do Jira, Confluence e Trello: tokens (`@atlaskit/tokens` 20.7.0), primitivas de layout (`Box`, `Stack`, `Inline`, `Flex`, `Grid`) e componentes React; o CSS-in-JS migrou de Emotion para **Compiled**, que extrai o CSS no build (`@atlaskit/primitives/compiled`), e há codemod `primitives-emotion-to-compiled` [LIDO `llms.txt`/`llms-full.txt`].
- **Licença:** os pacotes npm são Apache-2.0 (`@atlaskit/button` 25.6.0, `@atlaskit/ads-mcp` 1.11.5) [MEDIDO no npm].
- **Agentes:** MCP oficial, hospedado (`https://mcp.atlassian.com/v1/ads/public/mcp`, HTTP) ou local (`npx -y @atlaskit/ads-mcp`), com tokens, ícones, componentes e ferramentas de acessibilidade; `llms.txt` (5,8 KB), `llms-full.txt` (576 KB) e arquivos por área (`llms-tokens.txt`, `llms-components.txt`) [LIDO].
- **Padrões úteis:** **Lozenge** para status não numérico e **Tag** para rótulos; *badge* forte só para contagens importantes [LIDO `llms-full.txt`:798–802]. Para avisos, o Flag (toast) é separado da mensagem de seção.
- **Use:** como referência de vocabulário de status e de tokens bem nomeados. **Não use:** o código num app Tailwind + Base UI (outro sistema de estilo e de primitivas).

### 1.2 Shopify Polaris (polaris.shopify.com → shopify.dev/docs/api/polaris)
- **O que é:** o design system do admin da Shopify, hoje "framework unificado de UI sobre web components", usado em App Home (iframe ou extensão Preact) e nas extensões de admin [LIDO].
- **Estado:** `@shopify/polaris` (React) 13.9.5 está marcado no npm como **"deprecated and no longer maintained"** e o repositório virou `Shopify/polaris-react-archive` (arquivado) [MEDIDO npm + API do GitHub]. Licença do pacote React: "SEE LICENSE IN LICENSE.md" (licença própria) [MEDIDO].
- **Agentes:** `polaris.shopify.com/llms.txt` devolve HTML e `shopify.dev/llms.txt` dá 404 [MEDIDO].
- **Use:** os padrões documentados de *index table* e filtros como referência histórica. **Não use:** Polaris React em nada novo; os web components são para apps dentro da Shopify.

### 1.3 Material Design 3 (m3.material.io)
- **O que é:** o design system do Google (Android, Flutter, web). A implementação web, **Material Web** (`@material/web` 2.5.0, Apache-2.0, último release em 2026-07-15), declara no README: "MWC is in maintenance mode pending new maintainers" [LIDO README; MEDIDO npm].
- **Agentes:** sem `llms.txt` (404); o site é SPA e o WebFetch não recebeu conteúdo [MEDIDO].
- **Use:** princípios de cor e de movimento como leitura. **Não use:** como base de back-office web em 2026 (implementação web parada) [INFERÊNCIA].

### 1.4 Apple Human Interface Guidelines — "Charting data"
- **O que diz** [LIDO no JSON da doc, `developer.apple.com/tutorials/data/design/human-interface-guidelines/charting-data.json`]:
  - use gráfico só quando quiser **destacar** algo do conjunto de dados; se a pessoa só precisa consultar valores, use lista ou tabela que dá para buscar e ordenar;
  - mantenha o gráfico simples e deixe a pessoa pedir mais detalhe;
  - **todo gráfico acessível**, com rótulos que descrevem valores e componentes;
  - prefira tipos comuns (barra, linha);
  - leia os dados em três níveis: totais e médias no macro, subconjuntos no meio, pontos no detalhe;
  - um **título-resumo** em texto ("o que importa agora") ajuda, mas não substitui os rótulos acessíveis.
- **Agentes:** sem `llms.txt` (404); a página HTML veio vazia no WebFetch e o conteúdo veio do JSON [MEDIDO].
- **Use:** como checklist de gráfico de painel. **Não use:** as diretrizes de plataforma (iOS) como regra de web.

### 1.5 Linear (linear.app)
- **O que é:** ferramenta de gestão de trabalho que virou referência de back-office "moderno" (densidade, teclado, filtros) [INFERÊNCIA].
- **Filtros** [LIDO `docs/filters.md`]: menu de filtro (atalho `F`); vários filtros ao mesmo tempo; **filtros principais vão para a URL**, então copiar o endereço compartilha a vista; filtros avançados com grupos E/OU aninhados; filtro por linguagem natural (IA); busca rápida pelo nome do valor.
- **Agentes:** `llms.txt` (8,8 KB) com todas as páginas em `.md`; MCP `https://mcp.linear.app/mcp` (OAuth 2.1, leitura e escrita) e `/mcp/readonly` [LIDO `docs/mcp.md`].
- **Use:** como referência de filtro compartilhável e de densidade. **Não use:** como modelo de "tudo por teclado e JS" num portal que precisa funcionar sem script.

### 1.6 Stripe (padrões dos Stripe Apps)
- **O que é:** os padrões e o kit de UI dos apps que rodam **dentro** do Dashboard da Stripe (`@stripe/ui-extension-sdk` 9.4.0, MIT) [LIDO; MEDIDO npm].
- **Filtros** [LIDO `stripe-apps/patterns/filter-controls.md`]: cada filtro de tabela é um **Chip** com dois estados: **sugerido** (sem valor, mostra "+" e abre um menu) e **ativo** (mostra o valor e um "×" que limpa). Os dois estados são renderizados separadamente, para o "limpar" não reabrir o menu.
- **Toast × banner** [LIDO `communicating-state.md`]: o toast é temporário, sempre disparado por ação do usuário, com no máximo **30 caracteres**; o banner é persistente, para algo que exige ação, e fica sob o cabeçalho.
- **Agentes:** `docs.stripe.com/llms.txt` (98 KB, markdown); "skills" e CLI (`stripe agent setup`) [LIDO].
- **Use:** o chip sugerido/ativo e a regra toast × banner. **Não use:** o SDK fora do Dashboard da Stripe.

### 1.7 Vercel Geist (vercel.com/geist)
- **O que é:** o design system dos produtos da Vercel: cores, tipografia (fonte Geist, OFL, npm `geist` 1.8.2), "materials" (raio, preenchimento, borda, sombra), grade e componentes. A doc importa `@vercel/geistcn`, que **não está no npm público** (a consulta não devolve versão) [LIDO; MEDIDO].
- **Doc para agentes:** cada página tem versão `.md` (ou `Accept: text/markdown`) [LIDO]; não há página `filter` (404) [MEDIDO].
- **Padrões úteis** [LIDO `.md`]: **Empty State** em quatro tipos — *blank slate* (primeiro uso), *informational* (com CTA e links de doc), *educational* (abre um passo a passo) e *guide* (conteúdo inicial para experimentar); **StatusDot** com estados (QUEUED, BUILDING, ERROR, READY, CANCELED) e opção `label` (o texto aparece ao lado); componente **Error** com rótulo.
- **Use:** como modelo para os textos de estado vazio e de status. **Não use:** o código (não é instalável).

### 1.8 Galerias: Mobbin, Refero e Page Flows
- **Mobbin:** biblioteca de telas, fluxos e seções de produtos reais. Free, **Pro US$ 15/mês (trimestral) ou 10 (anual)**, Team US$ 16–24 por membro; **MCP** (HTTP + OAuth) com `search_screens`, `search_flows`, `search_sections`, só nos planos pagos, limite de 60 requisições/min [LIDO `llms.txt`, `pricing.md`]. O próprio `llms.txt` avisa: um exemplo mostra que um produto usou o padrão, não que o padrão funciona; e não se deve copiar design protegido [LIDO].
- **Refero:** estilos, telas web/iOS, fluxos e padrões com metadados; MCP `https://api.refero.design/mcp` só em plano pago; plugin para ChatGPT/Codex [LIDO `llms.txt`, atualizado em 2026-09-05].
- **Page Flows:** galeria de fluxos gravados em vídeo; sem `llms.txt` (404) [MEDIDO]; preço e termos [NÃO CONFIRMADO].
- **Use:** pesquisa antes de desenhar uma tela ("como outros fazem a fila de aprovação"). **Não use:** como prova de que algo funciona; teste com pessoas.

### 1.9 Baymard Institute (baymard.com)
- **O que é:** instituto de pesquisa de usabilidade (150 mil+ horas de teste, foco em e-commerce); artigos grátis, base completa paga [LIDO `llms.txt`].
- **Achados para formulário** [LIDO artigos]:
  - **Mensagens adaptativas** (2023-12-14): 98% dos sites usam mensagem genérica; escreva de 4 a 7 mensagens específicas para campos complexos (e-mail, telefone, cartão, senha). Exemplo: "falta o final do domínio (como '.com')" em vez de "e-mail inválido". **Exceção:** login e redefinição de senha, onde a mensagem específica revela se a conta existe.
  - **Validação inline** (2024-01-09): valide ao sair do campo; nos campos de tamanho fixo (CEP, telefone, cartão), valide quando o tamanho fecha; depois de um erro, revalide a cada tecla para o erro sumir assim que corrigido; nunca marque campo vazio ou incompleto antes da hora; 31% dos sites não têm validação inline.
  - Pelo índice do `llms.txt`: só 14% marcam **obrigatório e opcional** explicitamente; 28% dos sites móveis não preenchem cidade e estado pelo código postal.
- **Use:** para decidir texto e momento de validação. **Não use:** os números de e-commerce como verdade para back-office sem testar [INFERÊNCIA].

### 1.10 Nielsen Norman Group (nngroup.com)
- **Tabelas** ("Data Tables: Four Major User Tasks", 2022-04-03) [LIDO]:
  - as quatro tarefas: achar registros, comparar, ver/editar uma linha, agir sobre um ou mais registros;
  - **a primeira coluna é um identificador legível**; congele cabeçalhos;
  - ordem de colunas por importância, com colunas afins lado a lado;
  - indicador claro de filtro ativo;
  - ações por linha só em linha se forem 1–2, o resto num menu; ações em lote com checkbox e "selecionar todos";
  - para edição profunda, painel lateral não modal é melhor que modal.
- **Erros** ("Error-Message Guidelines", 2023-05-14) [LIDO]:
  - mensagem perto da origem, alto contraste, sem depender só de cor;
  - nada de erro prematuro;
  - linguagem humana, problema específico e remédio concreto, sem culpar;
  - **preservar o que a pessoa digitou**; avisar antes do erro provável.
- **Agentes:** sem `llms.txt` (404) [MEDIDO].
- **Use:** como fundamento citável das regras de tabela e de erro.

---

## 2. Repositórios

### 2.1 GOV.UK Frontend (`alphagov/govuk-frontend`) e as diretrizes do GOV.UK Design System
- **O que é:** HTML (macros Nunjucks) + Sass + JS opcional para serviços do governo britânico; versão 6.6.0; MIT [MEDIDO]. O JS só liga quando o `<body>` tem a classe `govuk-frontend-supported` (`common/index.mjs:105`) [LIDO].
- **Sem JS e CSP** [MEDIDO]: 39 componentes, **13 com JS** (accordion, button, character-count, checkboxes, error-summary, exit-this-page, file-upload, notification-banner, password-input, radios, service-navigation, skip-link, tabs) e 26 só HTML/CSS (summary-list, task-list, table, pagination, date-input, details, tag, panel…). **0** atributo `style=` nos templates e **0** `.style.` no JS.
- **Ordem do campo com erro** [LIDO `input/template.njk`]: rótulo → dica → **mensagem de erro** → campo. O erro fica **acima** do campo, em qualquer largura, e o `aria-describedby` junta dica e erro.
- **Resumo de erros** [LIDO `error-summary/template.njk` e `.mjs`]: título + lista de links `href="#id-do-campo"`, dentro de um `role="alert"` separado (evita perder o anúncio quando o foco chega). Com JS, o resumo recebe foco ao carregar; o clique num link rola até o **rótulo ou a legenda** antes de focar o campo, para o campo não aparecer sem contexto. Sem JS, os links ainda funcionam como âncoras.
- **Diretrizes de validação** [LIDO `design-system.service.gov.uk/patterns/validation`]:
  - prefixo **"Error: "** no `<title>`; resumo no topo, com foco;
  - mensagem ao lado de cada campo com erro;
  - **valide no envio, não ao sair do campo**; inline só com pesquisa que justifique (como o contador de caracteres);
  - **reapresente a página com o que a pessoa digitou**;
  - ignore espaços e pontuação em números e códigos;
  - validação no servidor sempre, no cliente só com necessidade comprovada;
  - **`novalidate` no form e nada de `required`** (as mensagens nativas do navegador são inconsistentes).
- **Agentes:** sem `llms.txt` no site (404) [MEDIDO].
- **Use:** como **padrão de referência para erros de formulário sem JS**. **Não use:** os macros Nunjucks num app React (copie o HTML e as regras).

### 2.2 MOJ Frontend (`ministryofjustice/moj-frontend`)
- **O que é:** extensão do GOV.UK para **sistemas internos** do Ministério da Justiça britânico (casos, filas, back-office); MIT; Nunjucks + Sass + JS opcional [LIDO].
- **Sem JS e CSP** [MEDIDO]: 36 componentes, 13 com JS (add-another, alert, button-menu, date-picker, filter-toggle-button, form-validator, multi-file-upload, multi-select, password-reveal, rich-text-editor, search-toggle, sortable-table) e 23 só HTML/CSS (filter, timeline, progress-bar, sub-navigation, page-header-actions, identity-bar, badge, ticket-panel, pagination…). 0 `style=` nos templates; 1 `.style.` (date-picker).
- **Filter** [LIDO `filter/template.njk`]: cabeçalho, bloco **"filtros selecionados"** agrupado por categoria (título por categoria) com cada filtro como `<a href>` que remove só ele (texto escondido "Remove this filter") e um link "Clear filters"; depois as opções e o botão "Apply filters". Tudo HTML.
- **Progress bar** [LIDO]: `<ol>` de etapas, `aria-current` na atual, ícone de concluída e rótulo. **Timeline** [LIDO]: título por evento, autor ("by …") e data em `<time datetime>`, seguidos da descrição.
- **Sortable table** [LIDO]: com JS, troca o texto de cada `<th aria-sort>` por um `<button>`; sem JS, a tabela fica estática.
- **Use:** como o **catálogo mais próximo de um back-office sem JS** que existe em código aberto [INFERÊNCIA]. **Não use:** o pacote em React (copie o HTML).

### 2.3 USWDS (`uswds/uswds`)
- **O que é:** design system federal dos EUA; 3.14.0; domínio público (CC0) para o código do governo, com fontes e ícones sob OFL/Apache [LIDO `LICENSE.md`].
- **Sem JS e CSP** [MEDIDO]: 74 pacotes `usa-*`, **21 com JS**; 5 templates com `style=` e 6 arquivos JS que mexem em `.style` (date-picker, header, modal, skipnav, tooltip, cálculo de barra de rolagem).
- **Melhoria progressiva de verdade:** o **combo box** parte de um `<select>` nativo; o JS cria o campo de busca e esconde o select com `usa-sr-only` + `aria-hidden` + `tabindex=-1`, mantendo-o no formulário (`usa-combo-box/src/index.js:160–210`) [LIDO]. O **step indicator** escreve "completed"/"not completed" e "Step" para leitor de tela (`usa-step-indicator.twig`) [LIDO]. Há também `usa-process-list`, `usa-summary-box`, `usa-input-prefix-suffix`, `usa-memorable-date`, `usa-validation`.
- **Agentes:** `designsystem.digital.gov/llms.txt` (17 KB) [MEDIDO].
- **Use:** quando uma lista longa precisa de busca **sem perder o `<select>` sem JS**, e para indicador de etapas. **Não use:** o CSS inteiro junto com Tailwind (dois sistemas).

### 2.4 Conform (`edmundhung/conform`)
- **O que é:** validação de formulário "type-safe" que **melhora progressivamente** formulários HTML, com integração a Remix e Next.js; `@conform-to/react` 1.21.2, MIT, peer React ≥ 18; adaptadores Zod (3 e 4), Yup, Valibot e `validitystate` [LIDO `docs/overview.md`; MEDIDO].
- **Como funciona:** a mesma função de validação roda no cliente e numa Server Action; o resultado (`submission.reply()`) volta por `useActionState` e o formulário mostra erros e valores; sem JS, o POST nativo vai para a Server Action e a página volta renderizada com o resultado [LIDO `docs/overview.md`, `docs/integration/nextjs.md`]. `getZodConstraint(schema)` gera `required`/`minLength`/`maxLength`/`pattern` a partir do schema; o hook gera os ids de descrição e de erro para `aria-describedby` [LIDO `docs/accessibility.md`]. O guia de Next ainda usa `useFormState` (nome antigo de `useActionState`) [LIDO].
- **Use:** quando o schema de validação mora em TypeScript e o formulário envia para uma Server Action. **Não use:** quando a validação mora em outra linguagem (o ganho cai para o contrato de erro e a ligação de ids) [INFERÊNCIA].

### 2.5 TanStack Form (`TanStack/form`)
- **O que é:** estado de formulário tipado e por campo; `@tanstack/react-form` 1.33.5, MIT, peer React 17–19; pacote `react-form-nextjs` com `createServerValidate`, `ServerValidateError`, `initialFormState` e `useTransform` + `mergeForm` para juntar o estado devolvido pelo servidor (via `useActionState`) ao formulário [LIDO `src/*.ts`, guia SSR].
- **Sem JS:** o guia de SSR não fala em melhoria progressiva nem em funcionar sem JS [LIDO: ausência]; os campos são controlados pelo estado do cliente [LIDO].
- **Use:** formulários muito dinâmicos em telas que já dependem de JS. **Não use:** onde o formulário precisa funcionar sem script.

### 2.6 TanStack Table (`TanStack/table`)
- **O que é:** motor de tabela sem UI, agora **9.3.1** estável, com **17 features** importáveis uma a uma (row-pagination, row-sorting, column-filtering, global-filtering, column-visibility, column-pinning, row-selection, row-expanding, column-grouping, cell-selection, cell-spanning, column-resizing…) e um plugin experimental em *web worker*; MIT [MEDIDO `table-core/src/features`].
- **Servidor:** 13 ocorrências de `manualPagination`/`manualSorting`/`manualFiltering` no core, para o servidor ser dono do estado [MEDIDO]; o adaptador React é `'use client'` (5 arquivos) [MEDIDO].
- **Use:** uma futura tabela com JS (seleção, colunas móveis) lendo o mesmo contrato de URL. **Não use:** para listas paginadas no servidor que já funcionam com links.

### 2.7 nuqs (`47ng/nuqs`)
- **O que é:** estado de URL tipado para React; npm **2.10.2**; MIT; peer Next ≥ 14.2, React ≥ 18.2 e adaptadores para React Router, Remix e TanStack Router [MEDIDO].
- **Parte que não precisa de JS no cliente** [LIDO `src/index.server.ts`]: `nuqs/server` exporta os **parsers** (`parseAsInteger`, `parseAsStringLiteral`, `parseAsArrayOf`…), `createLoader`, `createSearchParamsCache` e **`createSerializer`**, que monta a URL a partir de valores, com `clearOnDefault` (padrão: tira da URL o parâmetro que está no valor padrão) e `urlKeys` (nomes curtos ou em português na URL) [LIDO `serializer.ts`]. Tudo isso roda num Server Component.
- **Use:** como **contrato de URL** das listas (ler `searchParams` com tipos e gerar links de página, ordenação e "remover este filtro"). **Não use:** os hooks `useQueryState` em telas que precisam funcionar sem JS.

### 2.8 Primer React (`primer/react`) e `@primer/mcp`
- **O que é:** o design system do GitHub em React: 38.43.0, MIT, peer React 18/19; estilos migrados para **CSS Modules** (204 arquivos `.module.css`, 0 import de styled-components em `src`) [MEDIDO].
- **Medido:** 441 arquivos; **só 4 com `'use client'`** (usar em RSC exige cuidado); 46 com `style={`; 1 com reduced-motion [MEDIDO].
- **DataTable** [LIDO `DataTable.accessibility.md`]: contrato de a11y explícito: coluna marcada como `rowHeader` vira `<th scope="row">`; grupos de linhas com `<th scope="colgroup">`; células referenciam cabeçalhos de grupo, linha e coluna; ids estáveis para SSR.
- **MCP** (`@primer/mcp` 1.1.2) [LIDO `packages/mcp/src/server.ts`]: 20 ferramentas — `list_components`, `get_component`, `get_component_usage_guidelines`, `get_component_accessibility_guidelines`, `list_patterns`/`get_pattern` (Empty States, Forms, Loading, Saving, Navigation, Notification message, Progressive disclosure, Degraded Experiences, Data Visualization…), tokens, `lint_css`, `review_alt_text` etc.
- **Use:** o contrato de a11y da tabela e os padrões (pelo MCP ou pelo site) como consulta. **Não use:** o pacote num DS Tailwind + Base UI.

### 2.9 Carbon (`carbon-design-system/carbon`)
- **O que é:** o design system da IBM; `@carbon/react` 1.119.0, Apache-2.0, peer React 16.8–19 e **`sass` obrigatório** [MEDIDO]. Também há `@carbon/web-components` 2.66.0 [MEDIDO npm].
- **Medido:** 147 componentes, incluindo os que vieram do antigo "IBM Products": **Tearsheet, SidePanel, ConditionBuilder (filtro avançado), BigNumber (KPI), EditInPlace, NotificationsPanel**; **0 arquivos com `'use client'`** (no App Router, cada uso pede um *wrapper* cliente); 9 com `style={`; DataTable: 31 arquivos, 0 `style={`; 20 de 91 SCSS de componentes tratam reduced-motion [MEDIDO].
- **Regras de status** [LIDO `patterns/status-indicators`]:
  - três níveis de atenção (alta, média, baixa);
  - **nunca só cor**: cor + forma ou símbolo + texto (a página fala ora em "pelo menos dois", ora em "três" elementos);
  - contraste 3:1 entre as cores de status e contra o fundo; distinguíveis em escala de cinza;
  - no máximo 5–6 indicadores; num grupo, mostra-se a cor do mais grave;
  - indicadores alinhados à esquerda em tabelas, com forma antes do rótulo;
  - **indicador diferencial** (painéis financeiros): sinal +/− ou seta obrigatório; cor opcional (verde sobe, vermelho desce).
- **Painéis** [LIDO `data-visualization/dashboards`]: ordenar por importância (mais importante no topo, leitura em F); limitar métricas; mesma cor por série em todo o painel; legenda sempre no mesmo lugar; anotações (média, pico) sem cobrir os dados.
- **Agentes:** `llms.txt` (31 KB) e **Carbon MCP** hospedado (`https://mcp.carbondesignsystem.com/mcp`, com guia de onboarding e de "economia de tokens") [LIDO].
- **Use:** as regras de status e de painel. **Não use:** o pacote (Sass + sem `'use client'` + outro sistema visual).

### 2.10 visx 4 (`airbnb/visx`)
- **O que é:** primitivas React de baixo nível sobre SVG e d3 (escalas, formas, eixos); **4.0.0**, MIT, peer React 18/19 [MEDIDO].
- **Novidades da v4** [LIDO READMEs]:
  - **`@visx/registry`**: um registry **GitHub do shadcn** (`npx shadcn@latest add airbnb/visx/line-chart`) com **16 gráficos** como blocos (linha, barra, área, dispersão, empilhados, histograma, pizza, radar, heatmap, treemap, **threshold**…), cada um com tamanho responsivo, tokens de tema, rótulos acessíveis e **tabela escondida de fallback**;
  - **`@visx/a11y`**, dividido em entrada **`server`** — `getChartAriaProps`, `generateChartDescription`, `generateDataTableHTML` — e entrada `react` (hooks, navegação por teclado, live region).
- **Sem JS e CSP** [MEDIDO]: `@visx/shape` tem 51 arquivos, **0 `style={`** e 1 `'use client'`. Já os gráficos do registry têm 17 de 23 arquivos com `'use client'` e 17 com `style={`; os 16 medem o contêiner (`ParentSize`/ResizeObserver) e os 16 trazem a tabela de fallback.
- **Agentes:** o registry é instalável pelo MCP do shadcn [INFERÊNCIA a partir do registry GitHub].
- **Use:** as primitivas (`@visx/shape`, `@visx/scale`) num **Server Component com `viewBox` fixo**, mais a entrada `server` do `@visx/a11y`, para gráficos que saem prontos no HTML. **Não use:** os gráficos do registry tal como vêm numa página sob CSP sem `'unsafe-inline'`.

---

## 3. Padrões transversais [INFERÊNCIA, salvo marca]
1. **Só os design systems de governo são "HTML primeiro":** GOV.UK (26/39 componentes sem JS, 0 `style`), MOJ (23/36, 0 `style` nos templates) e USWDS (53/74) [MEDIDO]. Os de empresa (Primer, Carbon, Atlassian, Polaris) partem do React; o Carbon nem marca `'use client'`.
2. **Momento de validar — três escolas:**
   - GOV.UK: só no envio, `novalidate`, sem `required` [LIDO];
   - Baymard: inline ao sair do campo, e ao completar o tamanho nos campos fixos [LIDO];
   - NN/g: nada prematuro [LIDO].
   A síntese que serve para um portal sem JS: servidor sempre, no envio; inline só como melhoria, nos campos de tamanho fixo e só depois da primeira saída do campo (o doc 18 chega à mesma regra pelos vídeos).
3. **Erro bom é específico, perto do campo e não apaga nada:**
   - mensagem adaptativa por regra (Baymard: 98% genéricas);
   - resumo no topo com links e "Erro:" no título (GOV.UK);
   - valores preservados (GOV.UK, NN/g).
4. **Status nunca só por cor:** Carbon (cor + forma/símbolo + texto, contraste 3:1 entre status), Geist (StatusDot com `label`), Atlassian (Lozenge), USWDS (texto escondido "concluída"), MOJ (`aria-current` na etapa) [LIDO].
5. **Filtro ativo visível e removível um a um:** links "remover este filtro" agrupados por categoria (MOJ), chip sugerido × ativo (Stripe), filtro na URL compartilhável (Linear), indicador claro (NN/g) [LIDO].
6. **Tabela:**
   - primeira coluna = identificador legível, marcado como cabeçalho de linha (NN/g; Primer `scope="row"`);
   - 1–2 ações visíveis por linha, o resto num menu;
   - lote com checkbox;
   - edição profunda fora de modal [LIDO].
7. **Painel:** o mais importante em cima, poucas métricas, mesma cor por série (Carbon); um título-resumo em texto e rótulos acessíveis (Apple); diferença com sinal ou seta, não só cor (Carbon) [LIDO].
8. **MCP de design system virou padrão:** Primer (20 ferramentas), Carbon e Atlassian (hospedados), Linear (produto) e, pagos, Mobbin e Refero. Sem `llms.txt`: GOV.UK, Primer (site), Material, Apple, NN/g, Page Flows [MEDIDO].
9. **Bibliotecas que pararam ou mudaram de rumo:** Polaris React descontinuado (web components), Material Web em manutenção, cmdk movido para `dip/cmdk` sem push desde 2025-10-29, vaul sem push desde 2025-10-03 [MEDIDO API do GitHub/npm]. Por isso ficaram fora da lista.

## 4. Erratas, nuances e confirmações (2026-10-23)
- **Doc 14 §1.5 ("Validação com Zod"): "valide só no servidor e use validação nativa HTML (`required`, `type=email`, `minlength`) no cliente".** A regra continua válida para formulário pequeno, mas o GOV.UK, com pesquisa em escala de governo, recomenda o contrário: `novalidate` e nada de `required`, porque as mensagens nativas são inconsistentes, e erro sempre vindo do servidor com resumo [LIDO]. Escolha conforme haja ou não erro por campo vindo do servidor: sem ele, a validação nativa é a única ajuda por campo; com ele, prefira o padrão GOV.UK.
- **Doc 17 §6 P2 ("no desktop, o formulário fica sempre visível … testar no WebKit"):** o seletor `::details-content`, que permite mostrar o conteúdo de um `<details>` fechado por CSS, é Baseline desde 2025-09-16, inclusive no Safari 18.4 [MEDIDO `web-features`]. O caminho só com CSS está confirmado.
- **Doc 17 §2.11 (Dice UI guarda o estado na URL com `nuqs`):** acréscimo — os parsers e o serializer do nuqs também rodam no servidor (`nuqs/server`, §2.7), sem os hooks.
- Nenhuma contradição encontrada com os docs 15 §1.8 e 16.

## 5. Fontes (acessadas em 2026-10-23)
- **Repositórios** (commits na tabela do topo):
  - `govuk-frontend/packages/govuk-frontend/src/govuk/{components/*/template.njk, components/error-summary/error-summary.mjs, components/input/template.njk, common/index.mjs}`;
  - `moj-frontend/src/moj/components/{filter,progress-bar,timeline,sortable-table}`;
  - `uswds/{LICENSE.md, packages/usa-combo-box/src/index.js, packages/usa-step-indicator/src/usa-step-indicator.twig}`;
  - `conform/{docs/overview.md, docs/accessibility.md, docs/integration/nextjs.md, packages/*/package.json}`;
  - `tanstack-form/packages/react-form-nextjs/src/*`;
  - `tanstack-table/packages/table-core/src/features`;
  - `nuqs/packages/nuqs/{package.json, src/index.server.ts, src/serializer.ts}`;
  - `primer-react/packages/{react/src/DataTable/DataTable.accessibility.md, 04_recursos/mcp/src/server.ts}`;
  - `carbon/packages/react/{package.json, src/components}`, `carbon/packages/styles/scss/components`;
  - `visx/packages/{visx-registry/{Readme.md,registry.json,registry/charts}, visx-a11y/{Readme.md,src/server.ts}, visx-shape/src}`.
- **Docs e sites:**
  - `design-system.service.gov.uk/patterns/validation/`;
  - `atlassian.design/{llms.txt,llms-full.txt}`;
  - `shopify.dev/docs/api/polaris`;
  - `github.com/material-components/material-web` (README);
  - `developer.apple.com/tutorials/data/design/human-interface-guidelines/charting-data.json`;
  - `linear.app/{llms.txt, docs/filters.md, docs/mcp.md}`;
  - `docs.stripe.com/{llms.txt, stripe-apps/patterns, …/filter-controls.md, …/communicating-state.md}`;
  - `vercel.com/geist/{introduction,empty-state,status-dot,error}.md`;
  - `mobbin.com/{llms.txt,pricing.md}`;
  - `refero.design/llms.txt`;
  - `baymard.com/{llms.txt, blog/adaptive-validation-error-messages, blog/inline-form-validation}`;
  - `nngroup.com/articles/{data-tables, error-message-guidelines}`;
  - `carbondesignsystem.com/{llms.txt, …/patterns/status-indicators, …/data-visualization/dashboards}`;
  - `designsystem.digital.gov/llms.txt`;
  - `nextjs.org/docs/app/guides/forms.md`.
- **Dados:** pacote npm `web-features` 3.44.0 (`data.json`, status Baseline); registro npm (`@atlaskit/*`, `@material/web`, `@shopify/polaris`, `@primer/mcp`, `@carbon/web-components`, `@stripe/ui-extension-sdk`, `geist`, `@vercel/geistcn`, `nuqs`); API do GitHub (licença, último push, arquivado/movido).
- **Estudo de caso num produto real** (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3).

---

## 6. Lições gerais para back-office sem JS obrigatório (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico; saíram o commit, os itens do backlog dele (B1…B18), os nomes de componentes, arquivos e linhas internos. Ficam as recomendações e a evidência citada. Tudo é [INFERÊNCIA] apoiada na evidência indicada. Antes/depois no MD de execução da frente F.

### R1 — Erro por campo vindo do servidor, sem JS — por uma Server Action intermediária
- **Problema comum:** o formulário faz POST direto para a API (rewrite `/api/*`), que responde com redirecionamento e mensagem no cookie de uso único; o erro só aparece num aviso no topo, e o cookie (~4 KB) não comporta campos + valores.
- **Proposta:** o `<form action={acao}>` aponta para uma **Server Action** do Next. Ela chama a API do lado do servidor e devolve `{ campos: {nome: mensagem}, valores }` por `useActionState`; a página renderiza de novo com erros e valores. A doc do Next diz que Server Functions com `bind` "suportam melhoria progressiva", e os guias do Conform e do TanStack Form usam exatamente esse caminho [LIDO]. **Funcionar sem JS precisa ser provado** num e2e sem JS antes de migrar tudo [NÃO TESTADO]. Atenção: a proteção CSRF existente precisa ser repassada pela action, e a Server Action tem a própria checagem de origem [NÃO CONFIRMADO para a configuração de cada produto].
- **Contrato de erro (API):** `{"campos": {"cnpj": {"codigo": "digito_verificador", "mensagem": "…"}}}`, com uma mensagem **por regra** (Baymard: 4–7 por campo complexo). No login e na redefinição de senha, mensagem genérica, para não revelar se a conta existe [LIDO Baymard].
- **Na página (padrão GOV.UK)** [LIDO]:
  - `<title>` começando por "Erro: ";
  - resumo no topo dentro de `role="alert"`, com links `#id-do-campo`;
  - valores repostos, nunca a senha.
  Com JS (~30 linhas no modelo do `error-summary.mjs`): foco no resumo ao carregar e, no clique, rolar até o **rótulo** antes de focar o campo.
- **Biblioteca:** o Conform só vale se a validação passar a existir em TypeScript; com a regra em outra linguagem (ex.: Rust), adote **o formato** (`reply` com `error` por campo + valores), não o pacote. O TanStack Form não serve aqui (não promete funcionar sem JS).

### R2 — Erro **entre a dica e o campo**, em todas as larguras
- O GOV.UK põe a mensagem de erro **acima** do campo, entre a dica e o input (`input/template.njk`), para todos os tamanhos de tela, e o `aria-describedby` junta dica e erro [LIDO]. Isso resolve o "teclado e autofill cobrem o erro abaixo" sem regra especial para celular.
- A mudança fica num único lugar: o componente de campo que hoje renderiza descrição e erro **depois** do controle. O teste com pessoas a 375 px continua sendo bom, mas já há evidência de um design system testado em escala para começar.

### R3 — Contrato de URL com `nuqs/server` e chips por filtro, sem JS no cliente
- Um módulo de URL de lista define, por lista, os parsers (`pagina` inteiro ≥ 1, `ordem` em lista fechada, `direcao` `asc|desc`, filtros) e um `createSerializer` com **`urlKeys` em português** e `clearOnDefault` (tira da URL o que está no padrão) [LIDO `nuqs/server`].
  - tabela e paginação por links passam a gerar os links por ele.
  - **"Remover este filtro"** vira `serializar(atual, { situacao: null })`: o chip por filtro sai quase de graça.
  - O mesmo arquivo serve depois para `useQueryStates` numa tela com JS, sem quebrar links salvos.
- **Visual dos chips** [LIDO MOJ, Stripe]:
  - filtros selecionados agrupados por categoria, cada um como `<a>` com texto escondido "Remover filtro: …";
  - o "Limpar filtros (N)" fica ao lado;
  - opcional: chip **sugerido** ("+ Situação") como `<details>` com links das opções (padrão Stripe, sem JS).
- Custo: o nuqs entra como dependência só do servidor nessas telas [INFERÊNCIA; medir o bundle depois do build].

### R4 — Rastreador de status (indicação → venda → comissão → pagamento) e histórico
- **Etapas fixas:** `<ol>` no modelo do **MOJ progress-bar**, com `aria-current="step"` na etapa atual, ícone de concluída e rótulo; texto escondido "concluída"/"não concluída" no modelo do **USWDS step indicator** [LIDO].
- **Histórico** (quem mudou o quê): o **MOJ timeline**, com título do evento, "por …" e `<time datetime>` [LIDO].
- **Regras de cor** (Carbon) [LIDO]: cor + ícone ou forma + texto; contraste 3:1 entre os status e contra o fundo; distinguível em cinza; no máximo 5–6 status. Um selo com texto ainda precisa de ícone ou forma e de conferência do 3:1 entre os tons.
- Tudo sem JS e sem `style`; depende das datas por etapa na API.

### R5 — Painel em SVG renderizado no servidor, com limiares legíveis
- **Desenho** (Carbon + Apple) [LIDO]:
  - o que pede ação no topo;
  - poucas métricas e mesma cor por série;
  - **título-resumo em texto** por bloco ("3 comissões vencem esta semana");
  - comparação com o mês anterior como **indicador diferencial**: sinal +/− e seta, cor opcional.
- **Código:**
  - `@visx/shape` + `@visx/scale` num Server Component, com `viewBox` fixo; barras e faixas por **atributos SVG** (`width`, `x`, `height` — não são `style`; o `@visx/shape` tem 0 `style={`) [MEDIDO];
  - `generateChartDescription`/`getChartAriaProps` da entrada `@visx/a11y/server` para o texto alternativo, e uma `<table>` real (com `sr-only` ou dentro de `<details>` "Ver dados") como fallback — padrão dos 16 gráficos do registry visx [LIDO];
  - não instalar os gráficos do registry: medem o contêiner com JS e escrevem `style` [MEDIDO].
- **Limiares** (crise/ruim/neutro/bom) seguem sendo decisão de negócio; quando vierem, o `threshold-chart` do registry visx é a referência de desenho.

### R6 — Tabela com cabeçalho de linha, ações enxutas e celular por tarefa
- **Primeira coluna** = identificador legível (nome, nº da venda) marcado como `<th scope="row">` (NN/g; contrato da DataTable do Primer) [LIDO]: o leitor de tela anuncia a linha pelo nome. Um componente de tabela que marca só `scope="col"` perde isso [padrão comum; verificar em cada produto].
- **Ações por linha:** 1–2 visíveis; as demais num `<details>` "Ações" (NN/g) [LIDO]. O `button-menu` do MOJ precisa de JS, por isso fica o `<details>`.
- **Ações em lote, se o negócio pedir, sem JS:** checkboxes na tabela com o atributo **`form="acoes-lote"`** apontando para um formulário fora da tabela. Assim não há formulário aninhado com os formulários de cada linha [INFERÊNCIA; HTML padrão].
- **Cartão no celular** com 3–4 colunas-chave + `<details>` "Mais dados": as quatro tarefas da NN/g ajudam a escolher as colunas com quem usa — achar, comparar, ver uma linha e agir.

### R7 — `popover` e `<dialog>` declarativos — o suporte agora está medido
- O `<dialog>` é Baseline amplo; o `popover` é recente (2025-01-27); os *invoker commands* (`<button commandfor="d" command="show-modal">`, abrir modal **sem script**) são Baseline recente desde **2025-12-12** (Chrome 135, Firefox 144, Safari 26.2); `<select>` personalizável e *anchor positioning* **não** são Baseline [MEDIDO `web-features` 3.44.0].
- **Regra proposta:** usar `commandfor`/`popover` só onde existe caminho alternativo (link para página ou `<details>`) até virar Baseline amplo (~2028-06), porque quem usa iOS anterior ao 26.2 não abriria o diálogo. Para sanfonas exclusivas, `<details name="…">` já é seguro (desde 2024-09).

### R8 — Estado vazio por motivo e toast × banner
- **Vazio:** os três motivos (sem dados, filtro sem resultado, sem permissão) se combinam com os tipos do Geist [LIDO]: primeiro uso = *blank slate* com a ação de criar; *informational* com link para o manual; filtro sem resultado = "Limpar filtros (N)".
- **Mensagens** (Stripe) [LIDO]:
  - **toast** só confirma ação feita pela pessoa, em até 30 caracteres ("Indicação enviada");
  - **banner** persistente para o que exige ação, como pendência de documento ou termos novos;
  - erro de formulário nunca em toast (agora com fonte externa).

### R9 — Formulário: detalhes que custam pouco
- **Obrigatório e opcional:** marcar os dois explicitamente (Baymard: só 14% fazem) — confira se o aviso de obrigatórios também escreve "(opcional)" nos opcionais [LIDO Baymard].
- **CNPJ alfanumérico:** a regra do GOV.UK "ignore espaços e pontuação em números e códigos" é a mesma que a API precisa seguir **sem apagar letras**: normalizar pontuação, nunca descartar `[A-Z]` [LIDO GOV.UK].
- **Validação inline** (só com JS, depois de R1): nos campos de tamanho fixo (CPF, CNPJ, CEP, telefone), validar quando o tamanho fecha; nos outros, ao sair do campo; erro some ao corrigir (Baymard) [LIDO].
- **Lista longa em `<select>`** (administradoras, parceiros), se um dia incomodar: o **combo box do USWDS** mostra como melhorar o `<select>` nativo sem perder o funcionamento sem JS e sem escrever `style` [LIDO/MEDIDO].
- **CEP → cidade/UF:** só se houver formulário de endereço, e no servidor, numa segunda etapa, para não depender de JS nem de serviço externo no navegador [INFERÊNCIA].

### R10 — Agentes e pesquisa
- Manter **um** MCP no repositório (o do shadcn). Os MCPs de Primer, Carbon e Atlassian servem como **consulta de padrões** fora do repositório (`list_patterns`/`get_pattern` do Primer cobrem estados vazios, carregamento, salvamento, formulários) [LIDO].
- Mobbin e Refero (MCP pago) só se houver frente de redesenho; os achados são referência, não prova.

**Ordem sugerida:**
1. R2 (um arquivo, sem API).
2. R3 (contrato de URL + chips).
3. R1 (spike com uma tela e o e2e sem JS; depois a API devolve `campos`).
4. R6 (`scope="row"` e ações).
5. R4 e R5, quando a API trouxer as datas e o negócio decidir os limiares.
6. R7, R8 e R9 entram como regras do sistema de design.

Conceitos que generalizam estas lições: [28 — formulários](../../03_conhecimento/design/conceitos/28-formularios.md), [30 — erro e recuperação](../../03_conhecimento/design/conceitos/30-erro-e-recuperacao.md), [23 — dados densos](../../03_conhecimento/design/conceitos/23-dados-densos.md), [32 — busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md), [29 — estados e retorno](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md).

---

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Dados densos: tabelas, gráficos e painéis](../../03_conhecimento/design/conceitos/23-dados-densos.md) — Layout e composição de página
- [Formulários (como pedir: campo, rótulo, ordem, validação)](../../03_conhecimento/design/conceitos/28-formularios.md) — UX design
<!-- indice:fim -->

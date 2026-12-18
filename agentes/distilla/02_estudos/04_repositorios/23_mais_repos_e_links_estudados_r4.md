# 23 — Mais repositórios e links (4ª rodada): testes, segurança, observabilidade, busca, flags e formulários

> Estudo de 2026-10-23, quarta rodada (depois dos docs 17, 20 e 22). Nada aqui repete os docs 10–22. O foco é o que um back-office moderno (Next 16, React 19.3, Tailwind 4, sem JS obrigatório, CSP estrita) precisa quando **cresce com dados e IA**: testes de front, segurança da página, monitoramento e métricas com privacidade, busca, *feature flags*, PWA e formulários.
>
> O estudo tem três partes:
> - **10 repositórios**, clonados raso (sparse) em `05_terceiros/repos_ref/` e medidos com grep ou rodados no scratchpad;
> - **10 links** de referência;
> - aperto de mão nos **MCPs oficiais** de três dos itens.
>
> A seção 6, **"Lições gerais para testes, segurança e observabilidade em back-office"**, traz as três listas de sempre e não repete o doc 22.
>
> Marcas: **[LIDO]** = lido no código, na especificação ou na doc oficial; **[MEDIDO]** = rodado/contado por mim nesta data; **[ESTIMADO]** = ordem de grandeza; **[NÃO CONFIRMADO]** = não verifiquei; **[INFERÊNCIA]** = conclusão minha.

| Clone | Commit | Data do commit | Licença | Versão (npm) |
|---|---|---|---|---|
| `05_terceiros/repos_ref/vitest` (sparse: `browser`, `browser-playwright`, `docs/guide`) | `1094748` | 2026-10-23 | MIT | 5.0.5 (main 5.1.0-beta.1) |
| `05_terceiros/repos_ref/msw` (sparse: `src`) | `28c74aa` | 2026-10-17 | MIT | 3.0.3 |
| `05_terceiros/repos_ref/simplewebauthn` (sparse: `packages`) | `787ca82` | 2026-09-25 | MIT | browser 14.0.0 · server 14.0.3 |
| `05_terceiros/repos_ref/csp-evaluator` (sparse: `checks`) | `ad530f3` | 2026-05-26 | Apache-2.0 | `csp_evaluator` 1.1.8 |
| `05_terceiros/repos_ref/sentry-javascript` (sparse: `nextjs`, `browser`, `replay-internal`) | `5b2de99` | 2026-10-23 | MIT | `@sentry/nextjs` 11.9.0 (publicada hoje) |
| `05_terceiros/repos_ref/umami` (sparse: `src/tracker`) | `559e3c6` | 2026-10-23 | MIT | — |
| `05_terceiros/repos_ref/observable-plot` (sparse: `src`) | `535723d` | 2026-09-01 | ISC | 0.6.17 (release de 2025-02-14) |
| `05_terceiros/repos_ref/serwist` (sparse: `next`, `core`) | `1b2ea2b` | 2026-10-04 | MIT | 9.5.13 |
| `05_terceiros/repos_ref/vercel-flags` (sparse: `flags`, `adapter-openfeature`) | `86df062` | 2026-10-23 | MIT | `flags` 4.3.1 |
| `05_terceiros/repos_ref/pagefind` (sparse: `pagefind_web_js`, `pagefind_ui`, `docs`) | `0be9ecc` | 2026-10-21 | MIT | 1.5.2 |

## 0. Resumo

### 0.1 Repositórios (10)
| # | Item | Para quê | Sem JS / CSP [MEDIDO] | Para um produto com área logada |
|---|---|---|---|---|
| 2.1 | Vitest 5 (browser mode) | testar componentes num navegador real, com snapshot de acessibilidade | ferramenta de teste | **testes do pacote de UI**; RSC `async` continua no e2e |
| 2.2 | MSW 3 | simular a API em testes (Node e navegador) | só em teste | integração de telas sem subir a API Rust |
| 2.3 | SimpleWebAuthn 14 (+ `webauthn-rs`) | passkeys | WebAuthn exige JS | passkey **opcional**, com senha + 2FA sem JS |
| 2.4 | csp-evaluator (+ Trusted Types) | avaliar a CSP | — | CSP atual: **só 3 avisos informativos**; falta relatório de violação |
| 2.5 | Sentry (Next.js) | monitorar erros do front | script e conexão ao Sentry | só erros, sem replay, sem PII; versão 10.x |
| 2.6 | Umami | métricas sem cookie | script; ou envio pelo servidor | métrica de uso sem dado pessoal |
| 2.7 | Observable Plot | gráficos SVG declarativos | **sempre um `<style>` dentro do SVG** | não (visx, doc 20) |
| 2.8 | Serwist | service worker/PWA no Next | só com JS | não agora |
| 2.9 | Flags SDK (Vercel) + OpenFeature | *feature flags* avaliadas no servidor | **zero JS no cliente** | lançar mudança grande atrás de flag |
| 2.10 | Pagefind | busca estática pré-indexada | interface exige JS | só para o conteúdo público estático |

### 0.2 Links (10)
| # | Link | O que leva | Atualização | `llms.txt` |
|---|---|---|---|---|
| 1.1 | Laws of UX | leis de psicologia aplicada (Hick, Fitts, Doherty…) | ativo | 7 KB |
| 1.2 | Refactoring UI | design para devs (Wathan e Schoger) | livro pago; 2 capítulos grátis | — |
| 1.3 | NHS Design System | 39 componentes, 13 padrões; "a página está atualizada?" | v10; OGL; `nhsuk-frontend` 10.6.1 MIT | 404 |
| 1.4 | GOV.AU → GOLD | alerta: o DS oficial australiano saiu do ar | GOLD parado desde 2021-09-22 | — |
| 1.5 | Microsoft Inclusive Design | princípios e atividades de design inclusivo | © 2025 | — |
| 1.6 | web.dev Learn Forms | curso em 24 artigos | sem data | — |
| 1.7 | web.dev Learn Accessibility | curso em 22 módulos | sem data | — |
| 1.8 | WHATWG HTML (formulários) | o algoritmo de envio e a validação | *living standard* | — |
| 1.9 | Josh Comeau | `px` × `rem` × zoom | 2022, atualizado em 2025-05-15 | 404 |
| 1.10 | W3C WAI Forms Tutorial | rótulos, grupos, instruções, validação, avisos, várias etapas | índice de 2026-03-27 | — |

### 0.3 MCPs oficiais — aperto de mão [MEDIDO]
| Servidor (versão fixada, data) | Licença | Resposta | Ferramentas | Observação |
|---|---|---|---|---|
| `@sentry/mcp-server@0.42.0` (2026-09-25), `--access-token` fictício só para subir | **FSL-1.1-ALv2** (vira Apache-2.0 depois de 2 anos) | `Sentry MCP 0.42.0` | 9: `find_organizations`, `find_projects`, `search_issues`, `search_events`, `get_sentry_resource`, `update_issue`, `analyze_issue_with_seer`, `search_sentry_tools`, `execute_sentry_tool` | as buscas "com IA" exigem chave de OpenAI/Anthropic/Azure/OpenRouter, ou seja, **mandam a consulta para um provedor de LLM**; `--disable-skills` e `--host` para self-hosted [LIDO README do `getsentry/toolkit`] |
| `@umami/mcp@0.2.0` (2026-09-10), env fictícia | MIT | **`umami 0.1.0`** (o servidor anuncia versão diferente do pacote) | 23, só leitura: `list_websites`, `get_website_stats`, `get_website_metrics`, `get_realtime`, `get_events`, `get_sessions`, `list_funnels`, `run_funnel`, `run_journey`, `run_retention`, `get_performance`… | precisa de `UMAMI_URL` + `UMAMI_API_TOKEN` (self-hosted) ou `UMAMI_API_KEY` (cloud) |
| `@openfeature/mcp@0.0.22` (2026-05-12) | `package.json` sem licença; repo Apache-2.0 | `OpenFeature MCP Server 0.0.22` | 2: `install_openfeature_sdk`, `ofrep_flag_eval` | guia de instalação do SDK; pouco a acrescentar |

---

## 1. Links

### 1.1 Laws of UX (lawsofux.com)
- **O que é:** referência aberta de Jon Yablonski com leis de psicologia aplicadas a interface. Cada uma tem definição, *takeaways*, origem e leituras. O `llms.txt` diz para que serve (justificar decisões com uma lei nomeada) e para que **não** serve (processo de UX, tendências visuais) [LIDO].
- **Leis mais úteis em back-office:** Hick (menos escolhas por vez), Jakob (padrões familiares), **Doherty** (resposta em < 400 ms mantém o ritmo), Fitts (alvo grande e perto), *chunking* e carga cognitiva [LIDO].
- **Use:** para argumentar uma decisão de UX com nome e fonte. **Não use:** como substituto de teste com pessoas.

### 1.2 Refactoring UI (refactoringui.com)
- **O que é:** livro de 218 páginas (50 capítulos curtos) + 3 vídeos (formulário complexo, painel de dados, landing) de Adam Wathan e Steve Schoger; US$ 99 (essencial) ou 149 (completo). **Grátis:** dois capítulos por cadastro, artigos no Medium (`medium.com/@refactoringui`) e dicas no canal de Steve Schoger [LIDO].
- **Use:** para os vídeos do formulário e do painel, a referência mais próxima de back-office. O doc 18 já trouxe a palestra da Laracon; o livro aprofunda.

### 1.3 NHS Design System (service-manual.nhs.uk/design-system)
- **O que é:** o design system do serviço de saúde inglês, irmão do GOV.UK (doc 20); versão 10; conteúdo sob OGL v3; código `nhsuk-frontend` 10.6.1 (MIT) [LIDO + MEDIDO].
- **Componentes (39):** além dos de formulário, `review-date`, `do-and-dont-lists`, `warning-callout`, `action-link`, `contents-list`, `expander`, `task-list`, `summary-list`.
- **Padrões (13):** `check-answers`, `complete-multiple-tasks`, `confirmation-page`, `interruption-page`, `hub-page`, `mini-hub`, `question-pages`, `start-page` e **`know-that-a-page-is-up-to-date`** [MEDIDO nos links das páginas de índice].
- **Use:** o padrão de "página atualizada" (data de revisão visível) em material de apoio, treinamento e termos; o `warning-callout` para aviso que não é erro.

### 1.4 GOV.AU → GOLD Design System (designsystemau.org)
- **O que é:** o design system do governo australiano foi **descontinuado em 2021**; a comunidade o renomeou GOLD. O domínio `designsystem.gov.au` não resolve mais e o repositório `designsystemau/gold-design-system` não recebe push desde **2021-09-22** [MEDIDO].
- **Use:** como alerta. Design system de governo sem financiamento morre, e a base deve preferir GOV.UK, MOJ, NHS e USWDS, que estão vivos [INFERÊNCIA]. **Não use:** o código.

### 1.5 Microsoft Inclusive Design (inclusive.microsoft.design)
- **O que é:** três princípios — **reconhecer a exclusão**, **aprender com a diversidade**, **resolver para um e estender para muitos** — mais atividades (sprint de design inclusivo, saúde mental e neurodiversidade) e vídeos; © 2025 [LIDO]. A página inicial não mostra o "espectro de personas" (permanente, temporário, situacional) do toolkit antigo [LIDO: ausência].
- **Use:** para orientar uma sessão de descoberta com parceiros, por exemplo quem usa o celular no carro ou na rua (exclusão situacional).

### 1.6 web.dev Learn Forms (web.dev/learn/forms)
- **O que é:** curso do Chrome em 24 artigos + quiz [LIDO], cobrindo:
  - o elemento `form`, campos e atributos em detalhe;
  - preenchimento automático (`autocomplete`), validação e acessibilidade;
  - i18n de formatos e segurança e privacidade;
  - testes de usabilidade e entre aparelhos, coleta de dados;
  - estilo de controles e JS como melhoria;
  - identidade, pagamento e endereço.
- **Use:** como leitura de base para quem entra na equipe; os artigos de endereço e de identidade servem a cadastro de parceiro.

### 1.7 web.dev Learn Accessibility (web.dev/learn/accessibility)
- **O que é:** 22 módulos [LIDO]: ARIA e HTML, estrutura, documento, foco por teclado, JS, imagens, cor e contraste, animação, tipografia, mídia, **formulários**, design systems, UX e três de teste (**automático, manual e com tecnologia assistiva**).
- **Use:** os três módulos de teste para montar o roteiro com NVDA do backlog B11 (com os guias de leitor de tela da Deque, doc 22).

### 1.8 WHATWG HTML — formulários (html.spec.whatwg.org)
- **Algoritmo de envio** [LIDO `form-control-infrastructure.html`]: ao enviar, o navegador marca a *user validity* de **todos** os campos do formulário como verdadeira **antes** de checar o estado *no-validate*; só então, se não houver `novalidate`/`formnovalidate`, faz a validação interativa (o balão).
  - Por isso `:user-invalid` passa a valer depois de uma tentativa de envio **mesmo com `novalidate`**, como medido no Chrome 155 (doc 22 §3). É o comportamento da especificação, não do Chrome.
- **`formnovalidate`:** no botão de envio, pula a validação só para ele. A especificação cita o caso de botões de "salvar" [LIDO].
- **Use:** como fonte final quando docs, MDN e blogs divergirem.

### 1.9 Josh Comeau — "The Surprising Truth About Pixels and Accessibility" (2022, atualizado em 2025-05-15)
- **Regras** [LIDO]:
  - `rem` em tamanho de fonte e em *breakpoints* (quem aumenta a fonte padrão ganha o layout mais folgado antes);
  - `px` em borda;
  - evitar `rem` em padding horizontal (rouba largura de linha quando a fonte cresce);
  - `rem` nas margens verticais de texto;
  - `min-height` em vez de `height`; `max-width: 100%` em largura fixa.
- **Teste:** pergunte "isto deve crescer quando a pessoa aumenta a fonte padrão?" — se sim, `rem`. Confira com fonte padrão de **32 px**. Zoom (por site) e fonte padrão (global) são coisas diferentes; nunca bloquear nenhum dos dois.
- **Use:** para revisar um layout com fonte padrão grande, que nem o axe nem o zoom pegam [INFERÊNCIA].

### 1.10 W3C WAI Forms Tutorial (w3.org/WAI/tutorials/forms)
- **O que é:** tutorial em 7 partes (rótulos, agrupamento, instruções, validação, avisos ao usuário, formulário em várias etapas, controles personalizados); índice atualizado em 2026-03-27; a página de validação é de 2019 [LIDO].
- **Pontos práticos** [LIDO]:
  - "(obrigatório)" também no rótulo, não só `required`;
  - ser tolerante com separadores e agrupamentos;
  - **não usar `type="number"` para códigos que podem ter letras** (vale para o CNPJ alfanumérico, B2);
  - revisar antes de ação crítica ou irreversível;
  - **desfazer** em ação reversível (lixeira, janela para cancelar).
- **Use:** como checklist de formulário com origem W3C.

---

## 2. Repositórios

### 2.1 Vitest 5 — browser mode (`vitest-dev/vitest`)
- **O que é:** o runner de testes do ecossistema Vite, agora 5.0.5 (a main já tem 5.1.0-beta.1); MIT [MEDIDO].
- **Browser mode** (`@vitest/browser` + `@vitest/browser-playwright`): roda o teste num navegador real via Playwright. A doc tem páginas de **component testing**, **aria snapshots** (árvore de acessibilidade como snapshot), **regressão visual** e traces do Playwright [LIDO `docs/guide/browser/`].
- **Limite oficial do Next:** "Vitest currently does not support async Server Components" — teste unitário só de Server Components síncronos e de Client Components; o resto vai para o e2e [LIDO `nextjs.org/docs/app/guides/testing/vitest.md`].
- **Regressão visual sem SaaS:** o Lost Pixel (OSS) foi **arquivado** em 2026-04 [MEDIDO API do GitHub]. Sobram o snapshot visual do próprio Vitest/Playwright e serviços pagos (Argos).
- **Use:** testes dos componentes do pacote (estados, teclado, árvore de acessibilidade) sem subir o app. **Não use:** para páginas inteiras com RSC `async` e dados da API (ficam no e2e).

### 2.2 MSW 3 (`mswjs/msw`)
- **O que é:** simula APIs interceptando requisições: no navegador por **service worker** (`mockServiceWorker.js`) e no Node por interceptadores; HTTP, GraphQL, WebSocket e SSE; 3.0.3; **Node ≥ 22.12**; MIT [MEDIDO `package.json`, `src/`].
- **Use:** em testes que precisam de respostas da API em formatos e erros específicos (422 com `campos`, 403, 500) sem subir Postgres e API Rust. **Não use:** em produção ou no `next dev` do dia a dia (esconde mudanças reais da API).

### 2.3 SimpleWebAuthn 14 (`MasterKale/SimpleWebAuthn`) e `webauthn-rs`
- **O que é:** WebAuthn/passkeys em duas partes — `@simplewebauthn/browser` 14.0.0 (chama `navigator.credentials`) e `@simplewebauthn/server` 14.0.3 (gera opções e verifica respostas); MIT [MEDIDO].
- **UI condicional:** `startAuthentication({ useBrowserAutofill: true })` com o campo `autocomplete="username webauthn"` faz a passkey aparecer no preenchimento automático do campo de usuário (`mediation: 'conditional'`) [LIDO nos testes de `startAuthentication`].
- **`webauthn-rs`:** a implementação equivalente em **Rust**; crate 0.5.5 (2026-04-30), MPL-2.0, ~8 milhões de downloads [MEDIDO crates.io]. Serve quando a sessão é emitida por uma API Rust.
- **Sem JS:** WebAuthn não existe sem JS. A passkey entra como **alternativa** e o caminho senha + 2FA continua funcionando sem script [INFERÊNCIA].
- **Use:** para oferecer "Entrar com chave de acesso" a quem quiser. **Não use:** como único jeito de entrar.

### 2.4 csp-evaluator (`google/csp-evaluator`) e Trusted Types
- **O que é:** a biblioteca do Google por trás do "CSP Evaluator" e da auditoria de CSP do Lighthouse; checa *bypasses* conhecidos, `unsafe-inline`, ausência de `object-src`/`base-uri`, *allowlists* fracas etc.; `csp_evaluator` 1.1.8, Apache-2.0 [LIDO `checks/`; MEDIDO npm].
- **Rodado na CSP de um produto real** (lida no middleware/proxy dele, só leitura; identidade omitida) [MEDIDO, script `scratchpad/scripts22/csp.mjs`]: `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me; frame-ancestors 'none'` → **3 achados, todos de severidade NONE**: `'self'` em `script-src` é ignorado em navegadores CSP3 por causa do `strict-dynamic` (e serve de reserva nos antigos). Nenhum HIGH ou MEDIUM. Igual com `require-trusted-types-for 'script'` acrescentado.
- **O que o avaliador não cobra e falta:** relatório de violação (`report-to` + `Reporting-Endpoints`) e **Trusted Types**. Com Trusted Types, toda escrita em `innerHTML` e afins precisa passar por uma política. O `dangerouslySetInnerHTML` do logo é renderizado no servidor e pode passar; numa navegação no cliente, poderia violar [INFERÊNCIA; testar em Report-Only].
- **Use:** como check de QA sempre que a CSP mudar. **Não use:** a nota "sem achados" como prova de segurança (o avaliador só olha o texto da política).

### 2.5 Sentry para Next.js (`getsentry/sentry-javascript`)
- **O que é:** SDK de erros e desempenho; `@sentry/nextjs` aceita Next 14–16; MIT [MEDIDO `package.json`]. A **11.9.0 saiu hoje**; a versão com ≥ 2 semanas é a **10.76.2** (troca de versão maior recente: fixe a 10.x até a 11 amadurecer) [MEDIDO npm].
- **Privacidade e CSP** [LIDO no código]:
  - Session Replay mascara todo texto e todo input por padrão (`maskAllText = true`, `maskAllInputs = true`);
  - há `tunnelRoute`, que manda os eventos por uma rota do próprio domínio — menos bloqueio e `connect-src 'self'`;
  - `sendDefaultPii` é opcional (desligado por padrão) [NÃO CONFIRMADO o padrão exato na 10.76].
- **MCP:** §0.3 (licença FSL; buscas com IA vão a um provedor de LLM).
- **Use:** monitoramento de **erros** do front, sem replay na área logada. **Não use:** com replay gravando telas que mostram dados de parceiros e comissões.

### 2.6 Umami (`umami-software/umami`)
- **O que é:** métricas de uso de código aberto, self-hosted ou na nuvem; MIT [LIDO].
- **O script `src/tracker/index.ts`** (~19 KB de fonte) [MEDIDO]:
  - não usa cookie;
  - manda o evento por `fetch` com `keepalive`;
  - só respeita o "Do Not Track" se o site ligar `data-do-not-track`;
  - usa `localStorage` só para a chave de exclusão `umami.disabled`.
- **Alternativas:** Plausible é **AGPL-3.0** [MEDIDO API do GitHub]; o `@umami/node` (envio pelo servidor) não publica desde 2024-08-19 [MEDIDO npm]. A API HTTP de envio continua sendo o caminho para registrar visita pelo servidor [INFERÊNCIA].
- **Use:** para saber quais telas e filtros são usados sem coletar dado pessoal. **Não use:** com identificação de pessoa em evento.

### 2.7 Observable Plot (`observablehq/plot`)
- **O que é:** gráficos declarativos sobre d3, que geram SVG; 0.6.17, ISC; **último release em 2025-02-14** (20 meses) [MEDIDO npm].
- **Renderizado no servidor** (jsdom 26.1.0, gráfico de barras) [MEDIDO, script `scratchpad/scripts22/plot.mjs`]:
  - **0 atributos `style`** no padrão, mas **sempre um elemento `<style>`** dentro do SVG (`:where(.plot-…)` com as regras do gráfico), que a CSP `style-src 'self' 'nonce-…'` bloqueia se não receber o nonce;
  - com a opção `title`, aparece 1 atributo `style`;
  - 7 atributos `aria-*`/`role` no padrão.
- **Use:** em notebook e análise exploratória. **Não use:** sob CSP sem nonce no `<style>`; o visx (doc 20) gera SVG sem `<style>`.

### 2.8 Serwist (`serwist/serwist`)
- **O que é:** sucessor do `next-pwa`/Workbox para gerar service worker; `@serwist/next` 9.5.13 e **`@serwist/turbopack`** (para o Next 16 com Turbopack); MIT [MEDIDO].
- **Use:** quando houver necessidade real de offline (formulário preenchido sem sinal, material baixado para consulta). **Não use:** só para "virar PWA": um `manifest.webmanifest` com nome, ícones e `theme_color` já permite "adicionar à tela inicial", e um service worker mal configurado serve tela velha com dado de comissão desatualizado [INFERÊNCIA].

### 2.9 Flags SDK (`vercel/flags`) e OpenFeature
- **O que é:** pacote `flags` 4.3.1 (MIT), em que cada *flag* é uma função **avaliada no servidor** (`flags/next`), com suporte a *precompute* (variações pré-renderizadas). Adaptadores para OpenFeature, LaunchDarkly, GrowthBook, PostHog, Statsig, Flagsmith, Edge Config e outros [MEDIDO `packages/`, `package.json`]. OpenFeature é a especificação neutra (`@openfeature/server-sdk` 1.23.0, Apache-2.0) [MEDIDO].
- **Sem JS:** a decisão acontece no servidor e o HTML já sai com a variação; nada vai para o cliente [LIDO `flags/next`].
- **Use:** para lançar mudança grande para parte dos usuários, ou desligar sem novo deploy (redesenho, nova jornada, integração). **Não use:** para regra de permissão (essa é da API).

### 2.10 Pagefind (`Pagefind/pagefind`)
- **O que é:** busca para sites estáticos. Um binário indexa o HTML gerado no build, e a interface carrega só os pedaços do índice necessários. 1.5.2 (2026-04-12), MIT [MEDIDO]. A interface padrão (Svelte) tem `role="search"` com rótulo traduzível e nenhum `style=` nos templates [MEDIDO]; há `llms.txt` [MEDIDO].
- **Use:** busca em conteúdo **público e estático** (manual, novidades, materiais públicos). **Não use:** para buscar dados da área logada (isso é consulta à API, ou busca textual do Postgres).

---

## 3. Padrões transversais [INFERÊNCIA, salvo marca]
1. **A especificação resolve debates de comportamento:** o `:user-invalid` com `novalidate` sai do algoritmo de envio do WHATWG [LIDO], não de um navegador. Quando um blog e um teste divergirem, leia a especificação.
2. **Ferramenta de terceiros entra com três perguntas:** a versão tem ≥ 2 semanas? (Sentry 11 tem 0 dia; Plot está parado há 20 meses.) O que coleta? (Sentry MCP manda consulta a um LLM; Umami só respeita DNT se pedir.) Que licença? (Sentry MCP FSL, Plausible AGPL, OpenFeature MCP sem licença no `package.json`) [MEDIDO].
3. **Testes em camadas:**
   - componente (Vitest browser, aria snapshot);
   - integração com API simulada (MSW);
   - fluxo de ponta a ponta sem JS (Playwright);
   - CSP (avaliador + checagem de `style=` já existente).
   O RSC `async` só se testa ponta a ponta [LIDO Next].
4. **Privacidade como padrão:** métricas sem cookie, erro sem PII, replay desligado em área com dado pessoal, flags no servidor. Tudo isso reduz o que precisa de consentimento.
5. **Projetos que morrem:** Lost Pixel (arquivado em 2026-04), GOLD (parado desde 2021), `@umami/node` (2024), Observable Plot (sem release desde 2025-02) [MEDIDO]. Cheque o último release antes de adotar.

## 4. Erratas, nuances e confirmações (2026-10-23)
- **Doc 22 §3 item 5 e (c)1 ("com `novalidate`, `:user-invalid` continua … testado no Chrome 155"):** confirmado pela especificação WHATWG (algoritmo de envio) [LIDO]. O comportamento vale para qualquer navegador que siga a especificação, não só o Chrome (Firefox e Safari [NÃO TESTADO]).
- **Doc 20 §2.10 (visx para gráfico no servidor):** reforçado. O Observable Plot, alternativa óbvia, sempre emite um `<style>` dentro do SVG [MEDIDO].
- **Doc 22 §2.2 (Storybook) e doc 19:** sem mudança. Para teste de componente sem Storybook, o browser mode do Vitest é o caminho (§2.1).
- Nenhuma contradição encontrada com os docs 10–22.

## 5. Fontes (acessadas em 2026-10-23)
- **Repositórios** (commits na tabela do topo):
  - `vitest/{packages/browser,packages/browser-playwright}/package.json`, `docs/guide/browser/*.md`;
  - `msw/{package.json,src}`;
  - `simplewebauthn/packages/browser/src/methods/startAuthentication.test.ts`;
  - `csp-evaluator/checks`;
  - `sentry-javascript/packages/{nextjs/package.json, replay-internal/src/integration.ts, nextjs/src/client/tunnelRoute.ts}`;
  - `umami/src/tracker/index.ts`;
  - `observable-plot/src/style.js`;
  - `serwist/packages/next/package.json`;
  - `vercel-flags/packages/{flags,adapter-openfeature}`;
  - `pagefind/pagefind_ui/default/svelte/ui.svelte`.
- **Rodados no scratchpad** (`teste-ui/`, nada global): `csp_evaluator` 1.1.8; `@observablehq/plot` 0.6.17 + `jsdom` 26.1.0; aperto de mão com `04_recursos/ferramentas/mcp-aperto-de-mao.mjs`.
- **Dados:** registro npm (versões, datas, licenças); crates.io (`webauthn-rs`); API do GitHub (arquivados, último push).
- **Especificação e docs:**
  - `html.spec.whatwg.org/multipage/form-control-infrastructure.html`;
  - `nextjs.org/docs/app/guides/testing/vitest.md`;
  - README de `getsentry/toolkit` (Sentry MCP);
  - READMEs de `@umami/mcp` e `@openfeature/mcp` (unpkg).
- **Links:**
  - `lawsofux.com/llms.txt`;
  - `refactoringui.com`;
  - `service-manual.nhs.uk/design-system/{components,patterns}`;
  - `designsystemau.org` (e `designsystem.gov.au`, que não resolve);
  - `inclusive.microsoft.design`;
  - `web.dev/learn/{forms,accessibility}`;
  - `joshwcomeau.com/css/surprising-truth-about-pixels-and-accessibility/`;
  - `w3.org/WAI/tutorials/forms/` e `/validation/`.
- **Estudo de caso num produto real** (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3).

---

## 6. Lições gerais para testes, segurança e observabilidade em back-office (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico; saíram o commit e o ramo do produto, o inventário "já existe", os itens do backlog (B1…B5), os caminhos de script e nomes de componentes internos. Ficam as recomendações, as versões e a evidência. Antes/depois no MD de execução da frente F.

### (a) MCPs e CLIs
1. **Nenhum MCP novo por padrão.** Os três testados só servem se a ferramenta correspondente for adotada. Se for, fixar a versão e ligar só o necessário:
   ```json
   "sentry": {
     "command": "npx",
     "args": ["-y", "@sentry/mcp-server@0.42.0", "--disable-skills=seer"],
     "env": { "SENTRY_ACCESS_TOKEN": "${SENTRY_ACCESS_TOKEN}" }
   },
   "umami": {
     "command": "npx",
     "args": ["-y", "@umami/mcp@0.2.0"],
     "env": { "UMAMI_URL": "${UMAMI_URL}", "UMAMI_API_TOKEN": "${UMAMI_API_TOKEN}" }
   }
   ```
   - Sentry: licença FSL; as buscas "com IA" mandam a pergunta para um provedor de LLM, por isso não pôr chave de LLM no ambiente do MCP.
   - Umami: só leitura, 23 ferramentas.
   - O OpenFeature MCP (2 ferramentas de instalação) não acrescenta nada.
2. **Script de QA da CSP** (~25 linhas): lê o cabeçalho `Content-Security-Policy` da resposta do build de produção e roda `csp_evaluator@1.1.8`; falha em achado HIGH ou MEDIUM. Numa CSP real de um produto, o resultado foram 3 avisos informativos [MEDIDO num produto real, 2026-10-23; dado do produto omitido].

### (b) Pacotes
1. **Vitest 5.0.3 + `@vitest/browser-playwright` 5.0.3** (versões com ≥ 2 semanas) para testar os componentes do pacote de UI num Chromium real, com *aria snapshot* dos estados (vazio, erro, carregando) e teclado. Páginas com RSC `async` continuam no e2e [LIDO Next].
2. **MSW 3.0.3** nesses testes (e em testes de integração de tela) para simular as respostas da API: o 422 com `campos` (doc 20 §6 R1), o 403 e o 500. Nunca no app.
3. **Passkeys (quando o login for revisto):**
   - `@simplewebauthn/browser` 14.0.0 no front, com `autocomplete="username webauthn"` no campo de usuário e UI condicional;
   - `webauthn-rs` 0.5.5 na API Rust;
   - a passkey é **opcional**, oferecida depois do login ("Criar chave de acesso"), e senha + 2FA continuam funcionando sem JS.
4. **Erros do front:** `@sentry/nextjs` **10.76.2** (não a 11.9.0 de hoje), só erros, sem Session Replay na área logada, com `tunnelRoute` (CSP continua `connect-src 'self'`) e sem PII. Avaliar antes se a API já não registra o suficiente.
5. **Métricas de uso:** Umami self-hosted, de preferência registrando a visita **no servidor** (o middleware/proxy chama a API do Umami, sem script nem cookie no navegador) e sem identificar a pessoa. Se for por script: `data-do-not-track="true"`, nonce no `<script>` e o domínio do Umami em `connect-src`.
6. **Flags:** `flags` 4.3.1 (Flags SDK) avaliado no servidor para a próxima mudança grande (ex.: um redesenho, ou uma nova jornada de acompanhamento), com desligamento sem deploy. Adaptador OpenFeature só se surgir um provedor externo.
7. **Busca no conteúdo público** (manual, novidades, materiais): Pagefind 1.5.2 no build, com a busca do servidor como alternativa sem JS. Dado da área logada continua buscado pela API.
8. **Não adotar por padrão:** Serwist (offline não é requisito; um `manifest.webmanifest` basta para "adicionar à tela inicial"); Observable Plot (`<style>` dentro do SVG + parado desde 2025-02 — ficar com o visx do doc 20).

### (c) Regras para o sistema de design
1. **`formnovalidate` em "Salvar rascunho"**: em formulário longo (cadastro), o botão de salvar parcial pula a validação, e só o "Enviar" valida. Previsto pela especificação para botões de salvar [LIDO WHATWG].
2. **`:user-invalid` + `novalidate` é comportamento da especificação** [LIDO WHATWG]: a regra do doc 22 (c)1 vale para todo navegador que siga o padrão, não só o Chrome.
3. **Relatório de CSP:** acrescentar `report-to` (com `Reporting-Endpoints`) apontando para uma rota da API que grava a violação **sem dado pessoal** (só diretiva, URL sem query, origem do recurso). Depois, testar `require-trusted-types-for 'script'` primeiro em `Content-Security-Policy-Report-Only`, para ver se o `dangerouslySetInnerHTML` do logo ou o próprio Next violam numa navegação no cliente, e só então decidir.
4. **Fonte padrão grande no QA:** além de zoom 200%, revisar o layout com **fonte padrão do navegador em 32 px**.
   - Fonte e *breakpoints* em `rem`, borda em `px`, sem `rem` em padding horizontal, `min-height` em vez de `height` (Josh Comeau).
   - Faixas de abertura e barras laterais fixas são os pontos de risco [INFERÊNCIA].
   - Complementa o guia `respect-os-text-scale` (meta `text-scale`, escala de texto do sistema no celular) da skill `modern-web-guidance` [LIDO, só leitura]. Aquele trata do celular; este, da fonte padrão do navegador.
5. **Data de revisão visível** em material de apoio, treinamento e termos: "Revisado em DD/MM/AAAA" (padrão NHS "know that a page is up to date").
6. **Desfazer em vez de confirmar**, quando a ação for reversível (arquivar, ocultar): ação imediata + "Desfazer" (link ou botão POST), deixando a confirmação em duas etapas para o que é irreversível (WAI Forms) [LIDO; INFERÊNCIA para um produto específico].
7. **Código com letras nunca em `type="number"`** (WAI): vale para o CNPJ alfanumérico e para qualquer código de cota, protocolo ou contrato.
8. **Ferramenta nova, três perguntas:** idade da versão (≥ 2 semanas), o que coleta e para onde vai, e licença (FSL, AGPL e "sem licença" pedem aprovação) — e conferir o último release, porque projeto arquivado não entra.
9. **Privacidade por padrão em monitoramento e métricas:** sem cookie, sem PII, sem gravação de sessão em tela com dado de terceiros, flags e métricas resolvidas no servidor sempre que possível.

**Ordem sugerida:**
1. (c)1, (c)4 e (c)5 — pequenos, só front.
2. (a)2 + (c)3 — QA e relatório de CSP.
3. (b)1 + (b)2 — testes do pacote de UI.
4. (b)6 na próxima mudança grande.
5. O resto quando houver decisão (login, monitoramento, métricas).

Conceitos que generalizam estas lições: [42 — segurança e terceiros](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md), [64 — decisão registrada e medição](../../03_conhecimento/design/conceitos/64-decisao-registrada-e-medicao.md), [28 — formulários](../../03_conhecimento/design/conceitos/28-formularios.md), [38 — melhoria progressiva](../../03_conhecimento/design/conceitos/38-melhoria-progressiva.md), [41 — preferências do usuário](../../03_conhecimento/design/conceitos/41-preferencias-do-usuario.md).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Formulários (como pedir: campo, rótulo, ordem, validação)](../../03_conhecimento/design/conceitos/28-formularios.md) — UX design
- [Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md) — Qualidade e performance de front-end
<!-- indice:fim -->

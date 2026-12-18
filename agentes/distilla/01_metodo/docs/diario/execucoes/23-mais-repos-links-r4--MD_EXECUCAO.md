# MD de execução — `23-mais-repos-links-r4`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      23-mais-repos-links-r4 (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão filha de local_0a661db4-3973-4b69-b121-b1469d79ed3b; mesma sessão dos docs 17, 20 e 22)
Packet:      pedido da sessão-mãe, 4ª rodada ("mais uma rodada de pesquisas" + "salvar tudo de útil no aprendizado")
Ref_commit:  n/a (sem Git); clones em 05_terceiros/repos_ref/ trazem o próprio commit
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); sem Git, nada a mesclar
```

## Aceite

- [ ] `23_mais_repos_e_links_estudados_r4.md` na raiz, formato dos docs 17/20/22: 10 repositórios + 10 links sem repetir docs 10–22; foco em testes, segurança, observabilidade/privacidade, busca, gráficos sem `style`, PWA, flags.
- [ ] Régua: licença, canal, compatibilidade, sem JS e `style=` por grep, a11y, MCP/`llms.txt`; aperto de mão em todo MCP candidato (versão ≥ 2 semanas, flags de telemetria lidas).
- [ ] "Aplicações para a K2CON" com (a) MCPs/CLIs + JSON, (b) pacotes, (c) regras; sem repetir o doc 22 nem o que já está no main `00627f7` (redesenho "Cume") e na `feat/ux-parceiros-3`.
- [ ] Nada em `C:\dev\K2CON` (só leitura); nenhum arquivo existente da base editado; nada global; sem subagentes; temporários no scratchpad.
- [ ] Relatório final ≤ 250 palavras.

## Ler (e só isto)

- K2CON (só leitura): `docs/arquitetura/DESIGN_SYSTEM.md` §1.1 (Cume), `git log` do main; trechos de `apps/parceiros/proxy.ts` (CSP) e `next.config.ts` se precisar medir.
- Grep dos candidatos nos docs 10–22 e tópicos.
- Sites, docs, `llms.txt`, npm, crates.io e API do GitHub.

## Touch

- `23_mais_repos_e_links_estudados_r4.md` (novo)
- `docs/diario/execucoes/23-mais-repos-links-r4--MD_EXECUCAO.md` (este, novo)
- `05_terceiros/repos_ref/<nome>/` (clones rasos novos)

## Do not touch

- `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md`, docs 01–22, `04_recursos/ferramentas/` (só executar) e qualquer arquivo existente.
- `C:\dev\K2CON\**`.

## Tópicos

### T1 — Contexto e escolha
Estado: feito
Log:
- 2026-10-23 — K2CON main `00627f7` ("Cume": barra lateral grafite, tela dividida, faixa de abertura, `@container` nos KPIs, tabelas com contêiner de rolagem focável, axe 0 em 13 telas × 2). Base: nenhum dos candidatos estudado antes (Vitest só citado no doc 15; passkey só como ideia de vídeo no doc 21; Refactoring UI só como vídeo no doc 18; WHATWG só para `autocomplete` no tópico 35).
- 2026-10-23 — Medido pela API do GitHub: **Lost Pixel arquivado** (último push 2026-04-22); `getsentry/sentry-mcp` virou `getsentry/toolkit`. Escolha: repositórios = vitest, msw, SimpleWebAuthn (+ webauthn-rs), csp-evaluator (+ Trusted Types), sentry-javascript, umami, Observable Plot, serwist, vercel/flags (+ OpenFeature), pagefind. MCPs oficiais para aperto de mão: `@sentry/mcp-server`, `@umami/mcp`, `@openfeature/mcp`.

### T2 — Clonar e medir
Estado: feito
Log:
- 2026-10-23 — Clones sparse: `vitest` 1094748 (main 5.1.0-beta.1; npm 5.0.5), `msw` 28c74aa (3.0.3, Node ≥ 22.12), `simplewebauthn` 787ca82 (browser 14.0.0, server 14.0.3), `csp-evaluator` ad530f3 (1.1.8), `sentry-javascript` 5b2de99 (`@sentry/nextjs` 11.9.0 publicada hoje; ≥ 2 semanas = 10.76.2), `umami` 559e3c6, `observable-plot` 535723d (0.6.17, último release 2025-02-14), `serwist` 1b2ea2b (9.5.13; há `@serwist/turbopack`), `vercel-flags` 86df062 (`flags` 4.3.1), `pagefind` 0be9ecc (1.5.2).
- 2026-10-23 — Medido [scratchpad/teste-ui]:
  - `csp_evaluator` 1.1.8 sobre a CSP da K2CON (lida em `apps/parceiros/proxy.ts`, só leitura): 3 achados, todos de severidade NONE (`'self'` ignorado por causa de `strict-dynamic`); nenhum HIGH/MEDIUM; o mesmo com `require-trusted-types-for 'script'`;
  - Observable Plot renderizado no servidor (jsdom 26.1.0): 0 atributos `style` no padrão, mas **sempre 1 elemento `<style>`** dentro do SVG; com `title`, 1 atributo `style`;
  - Sentry Replay: `maskAllText` e `maskAllInputs` = true por padrão;
  - Umami tracker: sem cookie, `fetch` com `keepalive`, respeita DNT só com `data-do-not-track`;
  - SimpleWebAuthn: UI condicional com `autocomplete="username webauthn"`;
  - Next (doc oficial): Vitest não suporta Server Components `async` → E2E.
- 2026-10-23 — Especificação WHATWG (form submission algorithm): "user validity" de todos os campos vira true **antes** de checar o `novalidate` → o resultado do doc 22 (`:user-invalid` com `novalidate`) é padrão, não comportamento do Chrome.

### T3 — Aperto de mão dos MCPs
Estado: feito
Log:
- 2026-10-23 — `@sentry/mcp-server@0.42.0` (FSL-1.1-ALv2; token fictício só para subir) → `Sentry MCP 0.42.0`, 9 ferramentas; as buscas com IA exigem chave de provedor de LLM. `@umami/mcp@0.2.0` (MIT; env fictícia) → servidor se anuncia `umami 0.1.0`, 23 ferramentas (só leitura). `@openfeature/mcp@0.0.22` → `OpenFeature MCP Server 0.0.22`, 2 ferramentas.

### T4 — Links
Estado: feito
Log:
- 2026-10-23 — Status: todos 200, exceto `designsystem.gov.au` (não resolve) → o sucessor comunitário GOLD (`designsystemau.org`) tem o repositório parado desde 2021-09-22. `llms.txt`: Laws of UX (7 KB) e Pagefind; 404 em NHS e Josh Comeau. Lidos: Laws of UX; Refactoring UI (US$ 99/149; 2 capítulos grátis; Medium); NHS (v10, OGL; 39 componentes, 13 padrões, `nhsuk-frontend` 10.6.1 MIT); Microsoft Inclusive Design (princípios; © 2025); web.dev Learn Forms (24 artigos) e Learn Accessibility (22 módulos); WHATWG; Josh Comeau (px × rem, 2022/2025-05-15); WAI Forms (índice atualizado em 2026-03-27; página de validação de 2019).

### T5 — Escrever doc 23
Estado: feito
Log:
- 2026-10-23 — `23_mais_repos_e_links_estudados_r4.md` criado (~310 linhas): clones; §0 resumo (repositórios, links, MCPs); §1 links; §2 repositórios; §3 padrões; §4 confirmações (doc 22 `:user-invalid` + `novalidate` agora pela especificação; doc 20 visx reforçado contra o Plot); §5 fontes; §6 aplicações:
  - (a) nenhum MCP novo agora, com JSON condicional para Sentry e Umami + script de QA da CSP com `csp_evaluator`;
  - (b) Vitest browser 5.0.3, MSW 3.0.3, passkeys opcionais (SimpleWebAuthn + `webauthn-rs`), Sentry 10.76.2 só erros, Umami pelo servidor, Flags SDK, Pagefind no público; não adotar Serwist nem Plot;
  - (c) 9 regras (`formnovalidate` em rascunho, `report-to` + Trusted Types em Report-Only, fonte padrão 32 px no QA, data de revisão, desfazer × confirmar, código com letras nunca `number`, três perguntas para ferramenta nova, privacidade por padrão).
- 2026-10-23 — K2CON: no fim, o checkout do main estava com um merge da `feat/ux-parceiros-3` em andamento, feito por outra sessão (197 arquivos adicionados no índice, inclusive a skill `modern-web-guidance`). Aqui só houve leitura (`git log`, `git status`, DESIGN_SYSTEM §1.1, linhas da CSP no `proxy.ts`, cabeçalho do guia `respect-os-text-scale`).

## Sessões

### Sessão 2026-10-23 (4ª rodada)
Tipo: E
Feito: T1–T5. Doc 23 criado; 10 clones rasos novos em `05_terceiros/repos_ref/` (vitest, msw, simplewebauthn, csp-evaluator, sentry-javascript, umami, observable-plot, serwist, vercel-flags, pagefind); aperto de mão de 3 MCPs oficiais; `csp_evaluator` rodado na CSP da K2CON; Observable Plot renderizado no servidor.
Não feito: nada do aceite. Para a sessão-mãe: integrar o doc 23 no `README.md`, no tópico 30 e no README de `docs/diario/execucoes/`; repassar as listas (a)/(b)/(c) do §6.
Bloqueios para o humano: nenhum.
Teste rodado? sim, só no scratchpad (`csp_evaluator` 1.1.8, `@observablehq/plot` 0.6.17 + `jsdom` 26.1.0, apertos de mão). Nada global; nada escrito na K2CON.
Próximo ato (um): na K2CON, (c)1 `formnovalidate` no "Salvar rascunho" do cadastro, se existir, e (a)2 script de QA da CSP.

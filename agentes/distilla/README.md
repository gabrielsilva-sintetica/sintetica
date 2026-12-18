# Aprendizado de Front-End de Sites

> **Agora é o Distilla (2026-10-29).** Este repositório foi fundido no painel A2A em `agentes/distilla/` (com o histórico) e virou
> o conhecimento do **Distilla**, o subagente de front-end do Vega. Porta de entrada: [DISTILLA.md](DISTILLA.md) (quem é, polimento 5x,
> três geradores, mini prompt-lens). Como já foi aplicado: [03_conhecimento/memorias/APLICACOES.md](03_conhecimento/memorias/APLICACOES.md). Kits como pacote:
> [04_recursos/toolkits/](04_recursos/toolkits/README.md). O agente (API do Claude): `services/agente/src/distilla/` do painel.

> **Índice mestre:** [INDICE_MESTRE.md](INDICE_MESTRE.md), leia primeiro (o que existe em cada pasta, para que serve e casos de uso). **Cartilha:** [CARTILHA.md](CARTILHA.md).

## Como este repositório funciona
> **Objetivo do repositório (leia antes):** [MANIFESTO.md](MANIFESTO.md) — índice de conceitos de design, layout, UX,
> performance, branding e copywriting; tudo o que serve para construir ligado a ele; e a base de um agente que absorve
> brandbook e contexto, faz benchmarking e pole qualquer criação. Método geral, nunca para um produto.

- **Antes de tudo:** [RITUAIS.md](RITUAIS.md) (obrigatório para todo agente) e [continuidade/](01_metodo/continuidade/README.md)
  (o método inteiro explicado, estado atual e como retomar de outra máquina).
- **O que é:** super-repositório de conhecimento de front-end, UX e funcionalidade — estudos com evidência, guias,
  método de pesquisa, catálogos de MCPs/CLIs/APIs, massas de links e toolkits — para alimentar um futuro **agente de
  otimização de front-end/UX**. Agentes começam pelo [AGENTS.md](AGENTS.md).
- **GitHub (privado):** https://github.com/gabrielsilva-sintetica/aprendizado-frontend (branch `main`; cada rodada de
  pesquisa entra por uma branch `rodada-0R` mesclada com `--no-ff`).
- **Git × Drive:** o Git guarda texto (MDs, tópicos, scripts, kits, manifesto). O Drive guarda peso — capturas de tela,
  mídia nossa, componentes grandes, arquivos > 5 MB ou binários — na pasta
  [SINTETICA SOLUTIONS › aprendizado-frontend](https://drive.google.com/drive/folders/1FFylgoETPZpYy5HVm_yUYsW9zlQd8U-V)
  (subpastas, regras e inventário em [DRIVE.md](01_metodo/DRIVE.md)). Transcrições de vídeo, vídeos baixados, código de site de
  terceiros (`05_terceiros/webstar_raw/`, só local) e segredos não vão para nenhum dos dois.
- **`05_terceiros/repos_ref/` fora do Git:** os clones de referência ficam só na máquina; o Git guarda o
  [05_terceiros/repos_ref/MANIFESTO.md](05_terceiros/repos_ref/MANIFESTO.md) (URL, commit, sparse, licença, docs que citam). Reconstrua com
  `node 04_recursos/ferramentas/clonar-repos-ref.mjs` (ou `--fixar` para o commit exato) e regenere o manifesto com
  `node 04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs`.
- **Onde está cada peça do método:** [METODO_DE_PESQUISA.md](01_metodo/METODO_DE_PESQUISA.md) (como pesquisar e salvar),
  [PLANO_DE_RODADAS.md](01_metodo/PLANO_DE_RODADAS.md) (rodadas programadas), [DRIVE.md](01_metodo/DRIVE.md) (Drive),
  [PROMPT_ORQUESTRADOR.md](01_metodo/PROMPT_ORQUESTRADOR.md) (prompt do chat orquestrador, dono dos arquivos gerais),
  [docs/diario/execucoes/](01_metodo/docs/diario/execucoes/) (um MD de execução por frente).

Base de conhecimento **genérica** (serve para qualquer site/landing page), fora do repositório do site da Sintetica.
Resultado de analisar, lendo código e medindo em navegador, dois sites reais (Web Star Studio = "site estudado A" e Sintetica = "site estudado B" nos guias de `03_conhecimento/topicos/`, onde a marca só aparece nas seções "Estudos de caso"), mais ~35
repositórios de design responsivo, CSS-first e front-end leve, e dois kits de partida testados.

> **Erratas de 2026-10-23** (React Bits reescrito: DotGrid sem GSAP, reduced-motion em 201/218 componentes; formato atual de tokens do shadcn = oklch + `@theme inline`; Base UI como padrão): seção 6 do doc 16, com uma linha "Corrigido em 2026-10-23" nos guias 07, 10 e 27.
>
> **Erratas aplicadas em 2026-10-01** nos guias `03_conhecimento/topicos/` (cada um traz uma linha "Corrigido em 2026-10-01: ..."), no doc 10 (seção "Erratas" no fim) e nos kits. Fontes: seção "Erratas aos guias" do doc 13, `04_recursos/starter_kit/TESTADO.md` e `04_recursos/starter_kit/nextjs/TESTADO.md`. Os docs 01-09 e 11-12 são registro histórico e **não** foram reescritos (a errata de `04_receitas_e_snippets.md` §1/§5 está só no doc 13).

## Mapa do repositório
| Pasta / arquivo | O que tem | Formato |
|---|---|---|
| [RITUAIS.md](RITUAIS.md) | rituais de sessão, eficiência (E1–E9 + F1–F12) e estudo por tipo de item — leitura obrigatória | MD |
| [continuidade/](01_metodo/continuidade/README.md) | método explicado: visão, pesquisa, VMs, design e índices, caminho até o agente; estado e próximos atos | MD |
| [AGENTS.md](AGENTS.md) · [CLAUDE.md](CLAUDE.md) | entrada de qualquer agente: ordem de leitura, onde salvar, regras, como commitar | MD |
| `NN_*.md` (raiz) | docs numerados de estudo, com evidência (tabela abaixo) | MD com marcas [LIDO]/[MEDIDO]/[OBSERVADO]… |
| [03_conhecimento/design/](03_conhecimento/design/README.md) | **índice de conceitos de design**: 64 conceitos em 8 famílias (gráfico, layout, UX, qualidade, marca, copy, conversão, processo) ligados ao código; mapa, índice reverso, grafo e índice por família gerados; trilha de treino; glossário | MD + YAML + JSON |
| [03_conhecimento/topicos/](03_conhecimento/topicos/) | guias práticos por assunto (receita, armadilhas, checklist); índice no [tópico 30](03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md) | MD no template dos guias |
| [METODO_DE_PESQUISA.md](01_metodo/METODO_DE_PESQUISA.md) · [PLANO_DE_RODADAS.md](01_metodo/PLANO_DE_RODADAS.md) · [DRIVE.md](01_metodo/DRIVE.md) | método, rodadas programadas, Drive | MD |
| [04_recursos/mcp/](04_recursos/mcp/) | catálogo de MCPs testados + `mcp.json.exemplo` | tabela + JSON |
| [04_recursos/cli/](04_recursos/cli/) | CLIs usadas (comando, versão, armadilha) | MD |
| [04_recursos/apis/](04_recursos/apis/) | APIs abertas (endpoint, autenticação, limite, `curl`) | MD |
| [04_recursos/toolkits/](04_recursos/toolkits/) | índice de kits, scripts, skills e QA | MD |
| [04_recursos/links/](04_recursos/links/) | massas de links por tema, com status HTTP conferido; lista gerada de vídeos | tabelas |
| [instrucoes/](01_metodo/instrucoes/) | prompt do orquestrador, modelos de brief de rodada, checklist de fim de rodada | MD |
| [06_agente/](06_agente/) | especificação do futuro agente de otimização front-end/UX | MD |
| [04_recursos/ferramentas/](04_recursos/ferramentas/) | scripts reutilizáveis (MCP, auditorias, manifesto, links, vídeos, capturas) | Node/Python |
| [04_recursos/starter_kit/](04_recursos/starter_kit/) | kits de partida neutros testados | código |
| [docs/diario/execucoes/](01_metodo/docs/diario/execucoes/) | um MD de execução por frente | MD (Standard Rituals 07) |
| [05_terceiros/repos_ref/](05_terceiros/repos_ref/) | clones de referência (**fora do Git**; [MANIFESTO.md](05_terceiros/repos_ref/MANIFESTO.md) dentro) | — |
| `05_terceiros/webstar_raw/` | código público de terceiros, só local (fora do Git) | — |

## Comece aqui
- **Pelo design (conceito → código):** [03_conhecimento/design/README.md](03_conhecimento/design/README.md) — cada um dos 64 conceitos (8 famílias) aponta para o tópico, o componente, o repositório e a medida que o realizam; o caminho inverso está em [03_conhecimento/design/indice-reverso.md](03_conhecimento/design/indice-reverso.md).
- **Para um agente aplicar tudo em outra landing page:** use o prompt entregue no chat (não há arquivo de prompt de propósito); ele aponta para `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` e `03_conhecimento/topicos/28-receita-nova-landing-page.md`.
- **Guias por tópico (35, diretos e copiáveis):** [03_conhecimento/topicos/](03_conhecimento/topicos/) — índice em
  [03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md](03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md) (incluindo [tópico 31 sobre colecionáveis e trading](03_conhecimento/topicos/31-padroes-ux-plataformas-colecionaveis-e-trading.md), [tópico 32 sobre simulador de taxas e inspeção](03_conhecimento/topicos/32-simulador-taxas-e-inspecao-numismatica.md), [tópico 33 sobre treinamento e links das 20 plataformas](03_conhecimento/topicos/33-treinamento-links-referencias-e-metodos.md), [tópico 34 sobre design system com shadcn/ui + movimento + Layers](03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md) e [tópico 35 sobre UX de área logada: ações, formulários sem JS e celular × desktop](03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md))
- **Design system de marca, área logada e MCPs de componentes para agentes:** [tópico 34](03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md), com as evidências no [doc 16](02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md) e no [doc 17](02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) (outros 20 sites e repositórios de componentes); MCPs, skills e CLIs testados (com versão fixa e como testar antes de configurar) no [doc 19](02_estudos/06_componentes-e-ferramentas/19_mcps_clis_skills_testados.md).
- **Padrões de grandes marcas (e-commerce, SaaS, moda, arte) aplicáveis sem JS e com CSP estrita:** [tópico 36](03_conhecimento/topicos/36-padroes-de-grandes-marcas.md), com as evidências nos docs 25–26 (rodada 5, comércio) e 27–28 (rodada 6, SaaS) e as capturas no Drive.
- **Botões, formulários e celular × desktop em área logada:** [tópico 35](03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md), com as evidências no [doc 18](02_estudos/05_videos-ux/18_videos_ux_estudados.md) (30 vídeos de UX), no [doc 21](02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) (mais 20 vídeos de 2025–2026 e o suporte de navegador reconferido) e o caso medido num produto real.

## Índice de conceitos e famílias
O índice vive em [03_conhecimento/design/](03_conhecimento/design/README.md) (um arquivo por conceito em `03_conhecimento/design/conceitos/NN-*.md`, cabeçalho YAML com as ligações). **64 conceitos em 8 famílias**; cada família tem um índice próprio em [03_conhecimento/design/familias/](03_conhecimento/design/familias/README.md).

| Família | Conceitos | Índice |
|---|---|---|
| Design gráfico | 01–15, 17, 18 (17) | [grafico](03_conhecimento/design/familias/grafico.md) |
| Layout e composição | 19–23 (5) | [layout](03_conhecimento/design/familias/layout.md) |
| UX design | 24–33 (10) | [ux](03_conhecimento/design/familias/ux.md) |
| Qualidade e performance | 34–43 (10) | [qualidade](03_conhecimento/design/familias/qualidade.md) |
| Branding | 44–48 (5) | [marca](03_conhecimento/design/familias/marca.md) |
| Copywriting | 49–54 (6) | [copy](03_conhecimento/design/familias/copy.md) |
| Conversão e posicionamento | 55–61 (7) | [conversao](03_conhecimento/design/familias/conversao.md) |
| Processo (transversal) | 16, 62–64 (4) | [processo](03_conhecimento/design/familias/processo.md) |

Todo doc, tópico, ferramenta, toolkit, kit de partida e clone de `05_terceiros/repos_ref/` está ligado a pelo menos um conceito (ou tem exceção declarada no gerador). Conferência: `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --estrito` (pendências e lacunas = 0) e `node 04_recursos/ferramentas/conferir-indices.mjs --conferir`. Caminho inverso (peça → conceito): [03_conhecimento/design/indice-reverso.md](03_conhecimento/design/indice-reverso.md).

## Documentos de análise (evidências)
| Arquivo | Conteúdo |
|---|---|
| [01_sintetica_arquitetura.md](02_estudos/01_sintese-e-comparativos/01_sintetica_arquitetura.md) | Arquitetura do site Sintetica (Next 15, CSS à mão, tokens, receita de página nova). |
| [02_webstar_analise.md](02_estudos/03_sites-e-marcas/02_webstar_analise.md) | 1ª análise do Web Star (stack, tokens, animações, SEO). Algumas afirmações foram corrigidas em 03/12. |
| [03_comparativo.md](02_estudos/01_sintese-e-comparativos/03_comparativo.md) | Sintetica x Web Star, com **tabela de correções**, medidas e lista de adoções priorizada. |
| [04_receitas_e_snippets.md](02_estudos/02_fundamentos-e-receitas/04_receitas_e_snippets.md) | Primeiras receitas (Lenis, canvas, blur-reveal, sticky, `content-visibility`). Versões completas em `03_conhecimento/topicos/`. |
| [05_repositorios_referencia.md](02_estudos/04_repositorios/05_repositorios_referencia.md) | Lista inicial de links (superada por 08, 10, 11). |
| [06_webstar_runtime_medido.md](02_estudos/03_sites-e-marcas/06_webstar_runtime_medido.md) | **Medido em navegador real:** requests, bytes, DOM, canvas, Lenis, clamp do h1, tema, EN, outras rotas. |
| [07_webstar_codigo_profundo.md](02_estudos/03_sites-e-marcas/07_webstar_codigo_profundo.md) | Mapa da home, CSS, keyframes, breakpoints, fluxos do JS minificado, sitemap/robots. |
| [08_repositorios_estudados.md](02_estudos/04_repositorios/08_repositorios_estudados.md) | Lenis, cobe, Motion, React Bits, next-view-transitions, scroll-driven (código lido). |
| [09_sintetica_aprofundado.md](02_estudos/01_sintese-e-comparativos/09_sintetica_aprofundado.md) | Componentes, rotas, formulário/API e **dívidas técnicas** do Sintetica. |
| [10_repos_design_responsivo_css.md](02_estudos/04_repositorios/10_repos_design_responsivo_css.md) | Open Props, Utopia, resets, Tailwind v4, Pico, smolcss; tabela problema→solução; `base.css` testado. |
| [11_repos_frontend_leve_performance.md](02_estudos/04_repositorios/11_repos_frontend_leve_performance.md) | web-vitals, quicklink, Partytown, Astro, htmx, Preact, etc.; pesos medidos; checklist e orçamento. |
| [12_webstar_chunks_lazy_resolvidos.md](02_estudos/03_sites-e-marcas/12_webstar_chunks_lazy_resolvidos.md) | Lacunas fechadas: seção sticky guiada por scroll, opções do globo, "seis atos", cookie consent. |
| [13_lacunas_repos_a11y_scroll_browsers.md](02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md) | a11y de menu/dialog (`inert`, `<dialog>`), Lenis+GSAP/Motion, `overflow:clip`, scroll-driven em sticky, testes de reduced-motion, `hover/pointer`, vídeo/facade, carrossel; **seção "Erratas aos guias"** (código lido em `05_terceiros/repos_ref/`; suporte via webstatus). |
| [14_lacunas_repos_seguranca_seo_tooling.md](02_estudos/04_repositorios/14_lacunas_repos_seguranca_seo_tooling.md) | Segurança (cabeçalhos, CSP/nonce), SEO técnico, tooling (Playwright, axe, CI); lido nos repositórios, não medido em produção. |
| [15_templates_landing_estudados.md](02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) | Padrões de templates de landing page estudados (estrutura, tokens, componentes); alguns pesos **[MEDIDO]** (build local), outros **[ESTIMADO]**/**[LIDO]**. |
| [17_sites_e_repos_similares_estudados.md](02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) | 10 sites (Aceternity, Tailark, Cult UI, shadcnblocks, shadcn/studio, 21st.dev, Tailwind Plus/Catalyst, Untitled UI, v0, Lovable/Bolt) e 10 repositórios (Base UI, React Aria, Ark/Park, HeroUI, Tremor, coss/Origin, Kibo, Animate UI, Motion Primitives, ReUI): canal de entrega, licença (Commons Clause, AGPL com pastas MIT, pagos), três modelos de MCP, reduced-motion e `style=` contados por grep **[MEDIDO]**, paywall como causa do *degraded* no diretório; erratas; lições gerais (sem cliente). |
| [22_mais_repos_e_links_estudados.md](02_estudos/04_repositorios/22_mais_repos_e_links_estudados.md) | 3ª rodada: 10 repositórios (chrome-devtools-mcp, Storybook + a11y/MCP, Style Dictionary, MJML/`mrml`, react-email, Uppy/tus, Typst, react-day-picker 10, DOMPurify/`ammonia`, Tiptap 3) e 10 links de acessibilidade e padrões (Inclusive Components, A11Y Project, Adrian Roselli, Sara Soueidan, MDN Curriculum, Smart Interface Design Patterns, UI-Patterns, Deque University, Open UI, WebAIM Million 2026); **varredura de 4 MCPs por aperto de mão [MEDIDO]** (chrome-devtools-mcp com 30 ferramentas e flags de privacidade); e-mail, PDF, upload e texto rico para back-office sem JS; três listas de lições gerais (MCPs, pacotes, regras). |
| [21_mais_videos_ux_estudados.md](02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) | 2ª rodada de vídeos: 20 de 2025–2026 (Chrome for Developers/I/O 2026, Apple WWDC25 "Liquid Glass", Material 3 Expressive, NN/g, Baymard, Vitaly Friedman, UX de IA, React/Next); YouTube bloqueou legendas — 2 com transcrição oficial, 18 pelo texto-base oficial (origem marcada); **Baseline de 34 recursos reconferido no webstatus.dev [MEDIDO]** (`:user-invalid` amplo desde 2026-05, invoker commands recente, `interpolate-size`/`select` personalizável/anchor positioning fora); reduced motion "reduzir, não zerar"; regras para IA; recomendações gerais. |
| [20_mais_sites_e_repos_estudados.md](02_estudos/03_sites-e-marcas/20_mais_sites_e_repos_estudados.md) | 2ª rodada, foco em back-office: 10 repositórios (GOV.UK Frontend, MOJ Frontend, USWDS, Conform, TanStack Form e Table, nuqs, Primer React + MCP, Carbon, visx 4) e 10 sites (Atlassian, Polaris, Material 3, Apple HIG, Linear, Stripe, Geist, Mobbin/Refero/Page Flows, Baymard, NN/g); sem JS e `style=` contados por grep, **Baseline medido** das peças HTML declarativas (`dialog`, `popover`, invoker commands, `::details-content`, `select` personalizável); erro entre dica e campo, resumo de erros, chips de filtro, rastreador de status, painel em SVG no servidor **[MEDIDO]/[LIDO]**. |
| [19_mcps_clis_skills_testados.md](02_estudos/06_componentes-e-ferramentas/19_mcps_clis_skills_testados.md) | MCPs testados por aperto de mão (`next-devtools-mcp` 4 tools, `@playwright/mcp` 25, `@upstash/context7-mcp` 2), versão fixa com ≥ 2 semanas, skills da Vercel (`web-design-guidelines` busca regras remotas — fixar cópia local; `vercel-react-best-practices`), armadilhas de CLI (shadcn numa worktree, rewrite gravado no build, Git Bash) e técnicas de QA medidas (envio único por interceptação, `checkVisibility`, cascade layers, axe logado, `style=` no e2e, WebKit) **[MEDIDO]**. |
| [18_videos_ux_estudados.md](02_estudos/05_videos-ux/18_videos_ux_estudados.md) | 30 vídeos de UX (NN/g, Baymard, Smashing/Vitaly Friedman, Chrome for Developers, Kevin Powell e outros), 30/30 transcrições lidas (só resumos guardados): fichas, síntese por tema (layout, ações, formulários, celular × desktop, dashboards, estados, a11y), checklist e recomendações priorizadas gerais. |
| [16_shadcn_reactbits_layers_estudados.md](02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md) | shadcn/ui (CLI 4.22.1, MCP com 7 tools, registries, tokens oklch, Base UI padrão), React Bits (218 componentes, MIT + Commons Clause, a11y contada por grep) e Layers/GetLayers (prompts pagos, MCP remoto, starter Next 16); teste de `init`/`add` **[MEDIDO]** em diretório temporário; seção de erratas. |
| [23_mais_repos_e_links_estudados_r4.md](02_estudos/04_repositorios/23_mais_repos_e_links_estudados_r4.md) | 4ª rodada: 10 repositórios (Vitest 5 browser mode, MSW 3, SimpleWebAuthn 14 + `webauthn-rs`, csp-evaluator + Trusted Types, Sentry Next.js, Umami, Observable Plot, Serwist, Flags SDK + OpenFeature, Pagefind) e 10 links (Laws of UX, Refactoring UI, NHS Design System, GOV.AU → GOLD parado, Microsoft Inclusive Design, web.dev Learn Forms e Accessibility, WHATWG formulários, Josh Comeau `px` × `rem`, W3C WAI Forms); **3 MCPs oficiais por aperto de mão [MEDIDO]** (Sentry 0.42.0 com 9 ferramentas e licença FSL, Umami 0.2.0 com 23, OpenFeature 0.0.22 com 2); `csp_evaluator` rodado na CSP real de um produto (3 avisos informativos); testes em camadas, privacidade por padrão, projetos que morrem; três listas de lições gerais. |
| [25_rodada5_repos_links_sites_apps.md](02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) | Rodada 5 (conversão, e-commerce e landing pages): 10 repositórios (Vercel Shop, Hydrogen, Medusa DTC starter, Saleor Paper, Dawn, Payload, Formbricks, GrowthBook, PostHog, Cal.diy), 10 links (GoodUI, Baymard, CXL, Growth.Design, Copyhackers, Really Good Emails, Landingfolio, Lapa Ninja, Unbounce, NN/g), **20 sites de grandes marcas** a 1440 e 375 px **[OBSERVADO]** (Amazon, Apple Store, Nike, Zara, Mercado Livre, Natura, IKEA, Glossier, Renner, O Boticário…) e **20 apps** sem instalar (Google Play, web pública, demo); 2 MCPs por aperto de mão (Shopify Dev, GrowthBook); 38 capturas no Drive; padrões com contagem (formulário nativo, data de entrega, prova com contexto, bloqueio de robôs em 15 de 34); quatro listas de lições gerais, incluindo dado pessoal na URL do formulário público. |
| [26_rodada5_videos.md](02_estudos/05_videos-ux/26_rodada5_videos.md) | Rodada 5, vídeos: 20 de 2024–2026 (Baymard, NN/g, CXL, Apple WWDC25, Google I/O 2026, Boagworld) sobre checkout sem conta, formulário curto, dado pessoal e confiança, PDP e custo total, prova social, landing page de destino, testes A/B, planos e pagamento no celular; legendas bloqueadas — 2 transcrições oficiais, 14 textos-base, 4 só descrição; checklist e três listas de lições gerais (taxa de conversão por link, senha depois da confirmação, pirâmide de confiança). |
| [27_rodada6_repos_links_sites_apps.md](02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md) | Rodada 6 (tecnologia e SaaS): 10 repositórios (Refine, React Admin, cmdk, Driver.js, Novu, Novel, Liveblocks, Docusaurus, Grafana UI, Supabase Studio), 10 links (UserOnboard, Linear Method, PatternFly, Cloudscape, Fluent 2, SaaS Pages, Appcues, Pendo, Pajamas, Intercom), **20 sites** de tecnologia a 1440 e 375 px **[OBSERVADO]** com roteiro de extração (Apple, Microsoft, Samsung, Datadog, RD Station, Notion, Figma, GitHub, Slack, Dropbox, Airtable, Anthropic, Cloudflare…) + 4 páginas de preço, **20 apps** (rótulo de dados do Google Play + doc oficial de atalhos, notificações, desfazer); Supabase MCP por aperto de mão; 40 capturas no Drive; padrões com contagem (8/20 com `aria-expanded` certo, 9/20 com "pular" funcionando, 0/20 com rolagem lateral); quatro listas de lições gerais. |
| [28_rodada6_videos.md](02_estudos/05_videos-ux/28_rodada6_videos.md) | Rodada 6, vídeos: 20 (NN/g, Apple WWDC25, Config 2025, WaysConf) sobre onboarding, estados vazios, painéis e alertas, tabelas no celular e comparação, aplicações complexas (5 camadas), atalhos e paleta de comandos, barra lateral, permissões, notificações transacionais, IA no produto e microcopy; legendas bloqueadas — 1 transcrição oficial, 15 textos-base, 4 descrições; três listas de lições gerais (ações em lote sem JS, inventário de avisos, tabela larga no celular só com CSS). |
| [29_rodada7_repos_links_sites_apps.md](02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) | Rodada 7 (moda, arte e cultura): 10 repositórios (swup, View Transitions demos, PhotoSwipe, dotLottie, Rive, three.js…), 10 links de inspiração e tipografia, **20 sites com a pilha detectada** (`detectar-pilha.js`) e tabela "pilha → onde aprender", 20 apps coletados na VM do Colab. |
| [30_rodada7_videos.md](02_estudos/05_videos-ux/30_rodada7_videos.md) | Rodada 7, vídeos: 30 sobre direção de arte, tipografia de display, grades modernas, imagem, movimento, View Transitions e landing de marca (legendas pela VM do Colab). |
| [31_rodada8_videos.md](02_estudos/05_videos-ux/31_rodada8_videos.md) | Rodada 8, vídeos: 30 sobre escrita de interface, pesquisa e teste com IA, acessibilidade prática, CSS de interação, desempenho percebido, design systems e IA que gera UI (Nano Banana, Stitch, Antigravity). |
| [32_rodada8_links_sites_apps.md](02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md) | Rodada 8: imagem, ilustração, ícone e vetor na web — 10 links, 10 sites, 10 geradores de imagem; computação terceirizada (`04_recursos/toolkits/pesquisa-na-vm`). |
| [33_bibliotecas_componentes_cli_mcp.md](02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) | 10 bibliotecas como shadcn/React Bits (tweakcn, Kokonut, Eldora, SmoothUI, Uiverse, daisyUI, Flowbite, Nuxt UI, Intent UI, Chakra v3): CLI, MCP, registry, skills e o **pacote de contexto para agentes**; medidas na VM. |
| [34_apostilas_design_grafico_e_malha.md](02_estudos/02_fundamentos-e-receitas/34_apostilas_design_grafico_e_malha.md) | Duas apostilas de design gráfico (BCcampus CC BY; Butterick) transformadas na **malha [03_conhecimento/design/](03_conhecimento/design/README.md)** (nasceu com 17 conceitos; hoje 64 em 8 famílias) ligados a tópicos, docs, repositórios, ferramentas e toolkits. |
| [35_licoes_aplicacao_rodadas_5_6.md](02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md) | Lições **medidas** ao aplicar as rodadas 5–6 num produto real (Next + RSC + Vercel): região da função, cascata sessão → dados, fronteira de cliente (154 → 134 KB), nome acessível único; regras novas nos tópicos 17 e 29. |
| [24_mais_videos_ux_estudados_r3.md](02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) | 3ª rodada de vídeos: 21 de 2024–2026 (Apple WWDC25, NN/g, Baymard, Chrome for Developers, Config 2026, YOW!) sobre escrita de interface, acessibilidade testada, erros e notificações, busca e filtros, passkeys, desempenho e densidade, gráficos acessíveis (Chartability) e design systems; YouTube bloqueou legendas — **4 com transcrição oficial**, 15 pelo texto-base oficial, 2 só pela descrição (origem marcada); checklist e três listas de lições gerais (matriz de acessibilidade por tarefa, e-mail com a informação primeiro, rubrica de erro, glossário de substantivos). |

## Kits de partida (neutros, sem marca)
| Pasta | Conteúdo | Verificação |
|---|---|---|
| [04_recursos/starter_kit/vanilla/](04_recursos/starter_kit/vanilla/) | HTML/CSS/JS puros, sem build: tokens fluidos, reveal com failsafe, menu acessível, marquee com pausa, cena sticky nativa + fallback, canvas, tema, Lenis opcional. Cor de marca = 1 variável (`--brand`, troque). | [04_recursos/starter_kit/TESTADO.md](04_recursos/starter_kit/TESTADO.md): Chromium 152, 320 a 1440 px; ~52 KB brutos / ~21 KB gz; lista o que **não** foi testado. |
| [04_recursos/starter_kit/nextjs/](04_recursos/starter_kit/nextjs/) | Next 15.5 + React 19 + TS strict, sem Tailwind: SEO/JSON-LD/OG, API de contato (honeypot 400, rate limit, 503 sem provider), tema sem flash, Lenis e View Transitions opcionais. Troque a marca em `lib/site.ts`. | [04_recursos/starter_kit/nextjs/TESTADO.md](04_recursos/starter_kit/nextjs/TESTADO.md): `tsc` e build OK, First Load 105 kB, curl da API, Chromium; `npm audit` com 2 avisos (postcss do Next 15.5.x). |

## Ferramentas
- [04_recursos/ferramentas/](04_recursos/ferramentas/) — scripts pequenos e reutilizáveis: aperto de mão MCP (testar um servidor stdio antes de configurar), auditoria de botões e campos por grep e dois exemplos de checagem de comportamento com Puppeteer/Playwright (envio único, `<details>` no desktop × celular, WebKit). Contexto no [doc 19](02_estudos/06_componentes-e-ferramentas/19_mcps_clis_skills_testados.md).

## Material bruto (somente estudo)
- `05_terceiros/webstar_raw/` — HTML, CSS e JS públicos do webstar.studio (código de terceiros, minificado; não reutilizar literalmente).
- `05_terceiros/repos_ref/` — clones rasos dos repositórios estudados (cada um com sua licença). Desde 2026-10-23 inclui `shadcn-ui` (sparse), `getlayers-next16-claude-starter`, `getlayers-ai-design-vault` e `getlayers-getlayers-plugin`; `react-bits` foi atualizado para `e12c221`. Do doc 17 (mesma data): `base-ui`, `react-spectrum`, `ark-ui`, `park-ui`, `heroui`, `tremor`, `coss-ui`, `kibo-ui`, `animate-ui`, `motion-primitives`, `reui`, `diceui` e `untitledui-react` (vários sparse; commit e licença na tabela do topo do doc 17). Do doc 19: `web-interface-guidelines` (`434b7f9`, MIT) e `agent-skills` (sparse, `063bee9`). Do doc 22: `chrome-devtools-mcp`, `storybook`, `style-dictionary`, `mjml`, `react-email`, `uppy`, `typst`, `react-day-picker`, `dompurify` e `tiptap` (sparse). Do doc 20: `govuk-frontend`, `moj-frontend`, `uswds`, `conform`, `tanstack-form`, `tanstack-table`, `nuqs`, `primer-react`, `carbon` e `visx` (todos sparse; commit e licença na tabela do topo do doc 20). Do doc 23: `vitest`, `msw`, `simplewebauthn`, `csp-evaluator`, `sentry-javascript`, `umami`, `observable-plot`, `serwist`, `vercel-flags` e `pagefind` (todos sparse; commit e licença na tabela do topo do doc 23). O doc 24 (vídeos) não clonou nada. Do doc 25 (rodada 5): `vercel-shop`, `medusa-dtc-starter`, `saleor-storefront` (FSL), `hydrogen`, `dawn` (licença só-Shopify), `payload`, `formbricks`, `growthbook`, `posthog-js` e `cal-diy` (todos sparse). Do doc 27 (rodada 6): `refine`, `react-admin`, `cmdk`, `driver-js`, `novu`, `novel`, `docusaurus`, `grafana` e `supabase` (o Liveblocks foi lido pela API do GitHub: um nome de arquivo com `*` impede o clone no Windows). Lista completa, com licença e commit: [05_terceiros/repos_ref/MANIFESTO.md](05_terceiros/repos_ref/MANIFESTO.md).

## Histórico de execução
- [docs/diario/execucoes/](01_metodo/docs/diario/execucoes/) — um MD de execução por frente de trabalho (o que foi lido, feito, testado e o próximo ato), no formato de `C:\dev\Standard Process\Standard_Rituals_v2\07_MD_DE_EXECUCAO_DE_BRANCH.md`.

## Metodologia
stack → estrutura → tokens → animação → responsividade → performance → acessibilidade/SEO → receita, sempre com
evidência (arquivo:linha, trecho do bundle, medição). Cada documento marca o que foi **medido**, **lido no código**,
**inferido** ou **não confirmado**.

## Limites conhecidos
- **Safari e Firefox: nunca testados** (nem os kits nem os guias); suporte vem só do webstatus.dev (2026-10-01). Fallbacks reais sem `animation-timeline`, `color-mix()`, `:has()`, `inert`, `overflow:clip` e `content-visibility` não foram verificados fora do Chromium; iOS/touch real/DPR 2-3 idem.
- **`prefers-reduced-motion: reduce` real não foi testado** (o painel não emula; só os ramos JS foram simulados e o CSS reduzido foi revisado por leitura). JavaScript realmente desabilitado: simulado/lido, não testado.
- **FCP/LCP/CLS/INP e Lighthouse não foram medidos** (painel oculto → paint vazio; os 49 ms do kit são de localhost). Contraste por ferramenta e zoom 200% idem.
- **Leitor de tela (NVDA/VoiceOver) nunca foi usado**; a11y verificada por teclado, leitura de ARIA e Chromium.
- Painel de navegador embutido/oculto: `IntersectionObserver`/`requestAnimationFrame` só avançam após um screenshot (afeta o teste, não a produção); `hidden`/`visibilitychange` foram simulados.
- Envio real do formulário (Resend), Lenis + âncoras + cena sticky juntos, View Transitions entre rotas, HSTS/cache em produção/CDN: não testados.
- Pesos em KB de bibliotecas: medidos onde indicado; os demais são ordem de grandeza.

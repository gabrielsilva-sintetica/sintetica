# Mapa de evidências e índice de todos os guias

**Resumo em 3 linhas**
- Índice dos guias 01-30 (assunto + quando ler), mapa "problema -> guia", glossário curto e tabela de confiança: o que foi MEDIDO, lido no código, inferido ou NÃO CONFIRMADO.
- Docs de origem (pasta-pai): 01-15 (estudos; 13-15 são lacunas/templates), `04_recursos/starter_kit/` (kits neutros testados), `05_terceiros/repos_ref/` (repositórios clonados) e `05_terceiros/webstar_raw/` (HTML/CSS/JS público do Web Star, só estudo). Nos guias, "site estudado A" = Web Star e "site estudado B" = Sintetica (a marca só aparece em "Estudos de caso" e neste mapa).
- Antes de afirmar algo para o cliente, confira a coluna de confiança: números medidos em ambiente embutido são ordem de grandeza, não Lighthouse.

## Quando usar / quando NÃO usar
- Use como porta de entrada: descubra o guia certo pelo problema, depois leia só ele. Para criar algo do zero, comece por `28-receita-nova-landing-page.md`; para entregar, por `29-checklist-qa-final.md`.
- NÃO trate este arquivo como fonte primária: cada guia cita docs e repos.

## Como funciona (princípio)
Cada guia segue o mesmo template (resumo, quando usar, princípio, receita, parâmetros, a11y, performance, armadilhas, como medir, checklist, estudos de caso, fontes). Marcadores: **[MEDIDO]** (navegador/ferramenta, docs 06, 10 §9, 11), **[CÓDIGO]** (lido no fonte, docs 07, 08, 12, `05_terceiros/repos_ref/`), **[INFERÊNCIA]**, **[NÃO CONFIRMADO]/[NÃO MEDIDO]/[LACUNA]**.

## Receita genérica

### 1. Índice dos guias (pasta `03_conhecimento/topicos/`)
| # | Arquivo | Assunto | Leia quando |
|---|---|---|---|
| 01 | `01-stack-e-renderizacao.md` | HTML estático, SSG/prerender, SSR/RSC, SPA, ilhas | escolher stack/render antes de começar |
| 02 | `02-design-tokens.md` | cor, espaço, raio, sombra, easing, duração | montar o sistema visual |
| 03 | `03-tipografia-fluida.md` | `clamp()` Utopia, rem vs vw, pisos/tetos | definir escala de texto |
| 04 | `04-layout-container-grid-espacamento.md` | container, grid intrínseco, espaço, `dvh`, overflow | estruturar layout |
| 05 | `05-responsividade-breakpoints-container-queries.md` | mobile-first, breakpoints, container queries, testes | ajustar telas |
| 06 | `06-nav-header-menu-mobile.md` | header fixo, menu mobile, âncoras, `aria-current` | construir navegação |
| 07 | `07-scroll-reveal.md` | IntersectionObserver único, stagger, `animation-timeline` | revelar seções ao rolar |
| 08 | `08-scroll-suave-lenis.md` | Lenis: config, reduced-motion, Next | querer scroll suave |
| 09 | `09-secoes-sticky-pinned-scroll-driven.md` | sticky/pinned, scroll-linked | narrativa por scroll |
| 10 | `10-canvas-fundo-reativo.md` | canvas de fundo reativo (campo de pontos, partículas) | fundo interativo no hero |
| 11 | `11-hero-aneis-orbitas-coreografia.md` | hero em camadas, anéis, órbitas, wordmark | montar o hero |
| 12 | `12-globo-webgl.md` | globo cobe | seção de alcance global |
| 13 | `13-transicoes-de-pagina.md` | View Transitions, AnimatePresence | navegação animada |
| 14 | `14-animacoes-css-marquee-blur-reveal.md` | marquee, blur-reveal, fade-in-up, traço, skeleton | efeitos CSS baratos |
| 15 | `15-reduced-motion.md` | reduced-motion em camadas | tratar movimento reduzido |
| 16 | `16-acessibilidade-base.md` | skip-link, foco, landmarks, contraste, zoom | base a11y |
| 17 | `17-performance-carga-codesplitting.md` | JS enviado, vendors, lazy, `content-visibility` | reduzir carga |
| 18 | `18-imagens-fontes-cls.md` | hero LCP, AVIF/WebP, fontes, CLS | imagens e fontes |
| 19 | `19-terceiros-consent-analytics.md` | Consent Mode v2, banner, GTM sob consentimento | analytics/pixels |
| 20 | `20-seo-metadata-jsonld-sitemap.md` | metadata, JSON-LD, sitemap, robots, manifest | SEO técnico |
| 21 | `21-tema-claro-escuro-i18n.md` | tema anti-flash, `color-scheme`, i18n por URL, hreflang | tema e idiomas |
| 22 | `22-organizacao-css.md` | global vs rota, `@layer`, duplicação, BEM/CUBE, Tailwind | organizar CSS |
| 23 | `23-formularios-e-upload.md` | form acessível, validação, upload, anti-spam, LGPD, lead | captação |
| 24 | `24-anti-padroes-ux-preloader-cursor-zoom.md` | preloader, cursor, zoom, sem JS, hijack, autoplay | evitar erros de UX |
| 25 | `25-diagramas-svg-e-mockups.md` | SVG responsivo/acessível, mockups, imagens de cases | diagramas e cases |
| 26 | `26-medicao-lighthouse-webvitals-orcamento.md` | Lighthouse, web-vitals, orçamento, CI | medir/limitar peso |
| 27 | `27-libs-vs-css-puro.md` | tabela lib vs nativo com KB, importação mínima | decidir dependências |
| 28 | `28-receita-nova-landing-page.md` | passo a passo do zero ao deploy | iniciar projeto |
| 29 | `29-checklist-qa-final.md` | checklist de entrega com testes | finalizar |
| 30 | `30-mapa-de-evidencias-e-indice.md` | este arquivo | navegar |
| 31 | `31-padroes-ux-plataformas-colecionaveis-e-trading.md` | confiança factual, market snapshot, comparativo, FAQ nativo | colecionáveis e trading |
| 32 | `32-simulador-taxas-e-inspecao-numismatica.md` | simulador interativo de custódia/taxas, exame de anverso/reverso, 0 KB | calculadoras e espécimes |
| 33 | `33-treinamento-links-referencias-e-metodos.md` | links oficiais das 20 plataformas globais, geração de ativos com referências, prevenção de clipping mobile e micro-interações táteis | treinamento e referências globais |
| 34 | `34-design-system-shadcn-movimento-layers.md` | design system de marca sobre shadcn/ui (tokens em 3 camadas → CSS vars → componentes → registry → vitrine), área logada (tabela, filtros na URL, forms, estados vazio/erro/carregando), movimento com parcimônia (React Bits), Layers/GetLayers, MCPs/CLIs no Claude Code | montar design system, dashboard ou configurar MCP de componentes |
| 35 | `35-ux-acoes-formularios-celular-desktop.md` | hierarquia de ações (um primário, verbo + resultado, "Cancelar" como link, zona de perigo, `disabled` com motivo), filtros visíveis e removíveis, formulário inteligente sem JS (`inputmode`, `autocomplete` só do próprio dado, `<select>` para lista fechada, `fieldset`), página longa no celular, JS só para envio único e aviso de saída | revisar botões, formulários e uso no celular de uma área logada |
| 36 | `36-padroes-de-grandes-marcas.md` | (rodadas 5 e 6) o que se repete em sites e apps de grande escala, com contagem — comércio e SaaS: ação principal em `<form>`, botão que diz o que acontece, data em vez de prazo, prova com contexto, garantia perto da decisão, dado pessoal fora da URL, cartões de rádio, landing page de destino, acessibilidade visível | desenhar ou revisar página pública, checkout, cadastro, landing page |

Erratas aplicadas em 2026-10-01: cada guia corrigido traz uma linha "Corrigido em 2026-10-01: ..." (02, 03, 04, 05, 06, 07, 08, 09, 10, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24, 28, 29); doc 10 ganhou seção "Erratas" no fim; tópicos 31, 32 e 33 adicionados com base em 20 plataformas globais de colecionáveis, fintechs e métodos periciais de front-end.

Erratas de 2026-10-23 (rodada 6, doc 27 §6 e doc 28): confirmados o "desfazer em vez de confirmar" do doc 23 §6 (c)6 (Gmail, Todoist) e a fragilidade do "pular para o conteúdo" do doc 25 §5 (Slack aponta para alvo inexistente); a busca da gestão com escopo (doc 24 (b)6) é também a versão sem JS de uma paleta de comandos; Salesforce Lightning não foi lido (só JS) e o Liveblocks não clona no Windows (nome de arquivo com `*`); páginas de vídeo da NN/g **não** trazem transcrição (só resumo) — não servem como "transcrição oficial". Nenhuma contradição com docs anteriores.

Erratas de 2026-10-23 (rodada 5, doc 25 §6 e doc 26): `vercel/commerce` (Next.js Commerce) foi **arquivado** em 2026-10-19 — sucessor `vercel/shop`; `nextjs-starter-medusa` arquivado — sucessor `medusajs/dtc-starter`; `calcom/cal.com` redireciona para `calcom/cal.diy`, que é **MIT** (a licença mista do doc 17 vale para o `cosscom/ui`, não para o Cal); URLs `baymard.com/blog/<artigo>` redirecionam para `/research-articles/<artigo>`; confirmados doc 23 §2.9 (Flags SDK com GrowthBook/PostHog no servidor) e a paginação por link (doc 22 §6). O doc 26 não contradiz docs anteriores (confirma doc 18 V05 e doc 24 Y03, Y09, Y14).

Erratas de 2026-10-23 (doc 23 §4 e doc 24): o `:user-invalid` com `novalidate` (doc 22 §3 item 5 e (c)1) é **comportamento da especificação** WHATWG (algoritmo de envio), não só do Chrome — vale para todo navegador que siga o padrão (Firefox e Safari NÃO TESTADOS); o visx para gráfico no servidor (doc 20 §2.10) fica reforçado, porque o Observable Plot sempre emite `<style>` dentro do SVG [MEDIDO] e está sem release desde 2025-02; **o Design System do governo australiano (designsystem.gov.au) saiu do ar** e o sucessor comunitário GOLD está parado desde 2021-09-22 — não citar como referência viva; Lost Pixel arquivado em 2026-04. Nuance entre docs: o doc 24 (b)5 marca `webauthn-rs` como NÃO CONFIRMADO, mas o doc 23 §2.3 já conferiu a versão 0.5.5 no crates.io — vale o doc 23. O doc 24 não contradiz nenhum doc anterior.

Erratas de 2026-10-23 (doc 22 §4): a Server Action intermediária para erro por campo (doc 20 §6 R1) vale para formulário **sem arquivo** — com `<input type="file">`, continuar postando direto na API (limite de 4,5 MB da Vercel e de corpo das Server Actions); `novalidate` **não** desliga o `:user-invalid` no Chrome 155 [MEDIDO]; o chrome-devtools-mcp traz `lighthouse_audit`, então Lighthouse pelo agente não precisa de MCP próprio (doc 19 §1); **web.dev/patterns responde 404** — links antigos para lá estão quebrados.

Erratas de 2026-10-23 (doc 21 §2): invoker commands (`commandfor`) são Baseline recente desde 2025-12-12 (Firefox 144, Safari 26.2) — o doc 18 V30 dizia "fora do Chrome NÃO CONFIRMADO"; `closedby` continua sem Safari; `<select>` personalizável continua sem Firefox; anchor positioning não virou Baseline em 2025 como previsto; container style queries viraram recentes em 2026-05-19 (doc 18 V18); `contrast-color()` em todos os estáveis desde 2026-04-10 (doc 18 V19).

Erratas de 2026-10-23 (doc 20 §4): a regra "validação nativa HTML no cliente" do doc 14 §1.5 vale para formulário pequeno, mas o GOV.UK (pesquisa em escala) usa `novalidate` e erro sempre do servidor, com resumo — ver tópico 35; `::details-content` é Baseline desde 2025-09-16 (Safari 18.4), o que confirma o caminho só com CSS do doc 17 §6 P2; os parsers e o serializer do `nuqs` rodam no servidor (`nuqs/server`), complemento ao doc 17 §2.11.

Erratas de 2026-10-23 (doc 17 §4): o *degraded* de Aceternity, Tailark e shadcnblocks no diretório do shadcn é **paywall** (itens pagos respondem 401), não falha de instalação — leia o `health.statusReason` (vale para doc 16 §1.7/§1.11 e a armadilha do tópico 34); Aceternity "mais pesada" (doc 15 §1.8) confirmada: 33/40 importam Motion, 2/40 tratam reduced-motion; link "interactive-grid" do 21st.dev (doc 05) está numa conta removida — prefira o original; Kibo UI agora em `shadcnblocks/kibo`, parado desde 2026-05-04; Origin UI é MIT só em `apps/origin` e `apps/ui` do `cosscom/ui` (o resto é AGPL). Tópico 35 adicionado com base nos docs 17 e 18 e no caso de um produto real.

Erratas de 2026-10-23: doc 16 §6 (React Bits reescrito: DotGrid em WebGL sem GSAP, com DPR ≤ 2, pausa e reduced-motion; 201/218 componentes checam reduced-motion; 31/33 animações de texto tratam aria; tokens shadcn atuais = oklch + `@theme inline`; Base UI como base padrão desde 2026-07-02). Guias 07, 10 e 27 trazem a linha "Corrigido em 2026-10-23: ...". Tópico 34 adicionado com base no doc 16.

Erratas e continuidade de 2026-10-28 (frente F do índice): (1) **reescrita completa das aplicações para o produto-cliente** — as seções "Aplicações para o produto-cliente" dos docs 17 (§6), 18 (§4), 20 (§6), 21 (§5), 22 (§6), 23 (§6), 24 (§4), 25 (§8), 26 (§4), 27 (§8), 28 (§4), 29 (§6), 31 (§4), 33 (§4) e 34 (§5) viraram "Lições gerais" sem cliente (MANIFESTO §3), com a mesma numeração (as referências "doc 25 §8" etc. continuam válidas); as menções soltas nos docs 16–35, nos tópicos 17, 29, 34, 35 e 36, no METODO_DE_PESQUISA, no AGENTS, na especificação do agente e no PROMPT_ORQUESTRADOR foram generalizadas para "um produto real"; saíram hashes de commit, branches, caminhos, componentes internos, backlog, rotas, IDs de sessão e contagens feitas no código do cliente (as contagens de método [MEDIDO] ficaram, sem identificar o produto). Exceções: o **nome do arquivo** do doc 35 (`35_licoes_aplicacao_rodadas_5_6.md`; renomear depende de decisão do Gabriel) e os MDs históricos de `docs/diario/execucoes/`. (2) Os scripts `04_recursos/ferramentas/exemplo-<cliente>-*` foram substituídos por exemplos genéricos configurados por JSON (`exemplo-verificar-*.mjs`, `exemplo-webkit-gaveta.mjs`, apoio `exemplo-qa-comum.mjs`) e as 2 auditorias por grep (`auditoria-botoes-campos.py`, `auditoria-tabelas-largas.py`) ficaram com docstring genérica. (3) O índice de conceitos tem agora **64 conceitos em 8 famílias** (incluída `processo`); todo doc, tópico, ferramenta, toolkit, kit e clone está ligado — onde este tópico fala em "17 conceitos de design gráfico", leia o [índice atual](../design/README.md). Nenhuma contradição de fato com docs anteriores.

Docs de estudo (pasta-pai): 01 Sintetica arquitetura, 02 Web Star análise, 03 comparativo, 04 receitas, 05 repositórios (lista de links), 06 Web Star medido, 07 Web Star código, 08 repos (Lenis, cobe, Motion, React Bits, view transitions, scroll-driven), 09 Sintetica aprofundado (dívidas), 10 repos CSS/responsivo, 11 repos leves/performance, 12 chunks lazy do Web Star, **13 lacunas (a11y menu/dialog, Lenis+GSAP/Motion, `overflow:clip`, scroll-driven em sticky, reduced-motion, hover/pointer, vídeo, carrossel; contém as "Erratas aos guias")**, **14 lacunas (segurança, SEO, tooling)**, **15 templates de landing estudados**, **16 shadcn/ui + React Bits + Layers (GetLayers): CLI, MCP, registries, licenças, a11y contada no código, teste de instalação, erratas**, **17 sites e repositórios semelhantes (20 itens: licenças, MCP, reduced-motion e `style=` medidos, lições gerais (sem cliente))**, **18 vídeos de UX (30, transcrições lidas; formulários, ações, celular × desktop, dashboards)**, **22 mais repositórios e links (ferramentas de agente, e-mail, PDF, upload, datas, texto rico, acessibilidade; 4 MCPs testados)**, **21 mais vídeos de UX (20, 2025–2026; Baseline de 34 recursos reconferido; reduced motion que reduz; regras para IA)**, **20 mais sites e repositórios (back-office: GOV.UK, MOJ, USWDS, Conform, TanStack, nuqs, Primer, Carbon, visx; Baseline das peças HTML declarativas)**, **19 MCPs, CLIs, skills e técnicas de QA testados (aperto de mão MCP, versões fixas, skill com regra remota, armadilhas de CLI, envio único, `checkVisibility`, cascade layers)**, **23 mais repositórios e links, 4ª rodada (testes com Vitest browser e MSW, passkeys, CSP avaliada e Trusted Types, Sentry, Umami, flags no servidor, Pagefind; Laws of UX, NHS, WAI Forms, WHATWG; 3 MCPs oficiais testados)**, **24 mais vídeos de UX, 3ª rodada (21: escrita de interface, acessibilidade testada, erros e notificações, busca e filtros, passkeys, densidade, gráficos acessíveis, design systems)**, **25 rodada 5 — conversão e e-commerce (10 repos de comércio, 10 links de CRO, 20 sites e 20 apps de grandes marcas observados a 1440/375 px, 2 MCPs)**, **26 rodada 5 — 20 vídeos de conversão (checkout, PDP, prova social, landing page, A/B, pagamento, confiança)**, **27 rodada 6 — tecnologia e SaaS (10 repos de admin/painel/notificação, 10 links de onboarding e estados vazios, 20 sites e 20 apps de tecnologia, Supabase MCP)**, **28 rodada 6 — 20 vídeos de SaaS (onboarding, vazio, painel, tabelas, atalhos, permissões, notificações, IA no produto, microcopy)**, `04_recursos/ferramentas/` (scripts reutilizáveis), `04_recursos/starter_kit/vanilla` e `04_recursos/starter_kit/nextjs` (kits neutros, cada um com `TESTADO.md`). Histórico das frentes de trabalho: `docs/diario/execucoes/`.

Pastas do super-repositório (desde 2026-10-23, MD 36): [`04_recursos/mcp/`](../../04_recursos/mcp/catalogo.md) (10 MCPs testados por aperto de mão + 5 lidos, JSON pronto), [`04_recursos/cli/`](../../04_recursos/cli/README.md), [`04_recursos/apis/`](../../04_recursos/apis/README.md), [`04_recursos/toolkits/`](../../04_recursos/toolkits/README.md), [`04_recursos/links/`](../../04_recursos/links/README.md) (121 links em 10 temas com status HTTP conferido + 71 vídeos gerados dos docs), [`instrucoes/`](../../01_metodo/instrucoes/README.md) (briefs de rodada) e [`06_agente/`](../../06_agente/especificacao.md) (especificação v0 do agente de otimização). Entrada de agentes: [`AGENTS.md`](../../AGENTS.md).

Objetivo do repositório (2026-10-24): [MANIFESTO.md](../../MANIFESTO.md) — o índice de conceitos (design, layout, UX,
performance, branding, copywriting) liga todo o resto e prepara o agente de polimento.

Rituais e continuidade (2026-10-24): [RITUAIS.md](../../RITUAIS.md) é leitura obrigatória de todo agente; o método
inteiro explicado, o estado e os próximos atos estão em [continuidade/](../../01_metodo/continuidade/README.md).

Malha de design (desde 2026-10-24, doc 34): [`03_conhecimento/design/`](../design/README.md) liga 17 conceitos de design gráfico a 34
tópicos, aos docs e aos repositórios; [mapa](../design/mapa.md) e [índice reverso](../design/indice-reverso.md) gerados
por `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs`; cada tópico termina com o bloco "Conceitos de design". Docs novos: 29
(rodada 7: sites com pilha detectada), 30 e 31 (vídeos), 32 (imagem e vetor), 33 (bibliotecas com CLI/MCP), 34
(apostilas e malha).

Erratas e confirmações de 2026-10-24 (doc 32 §6): Freepik AI virou Magnific (`magnific.com/ai`); Iconify publica
`llms.txt` mas bloqueia robôs de IA no `robots.txt` ("ter llms.txt" ≠ "liberado para agentes"); o padrão "bloqueio de
robô é a regra" (doc 25 §5) vale também para o IP do Colab (7 de 20 alvos). Doc 29: o herói com `loading="lazy"`
(Louvre) e vários `h1` por página (MASP, Serpentine, A24) são os exemplos medidos para os tópicos 18 e 16 (conceitos 08 e 14 da malha).

### 2. Mapa problema -> guia
| Problema | Guia(s) |
|---|---|
| Kit de partida pronto (vanilla sem build / Next 15) | `04_recursos/starter_kit/vanilla`, `04_recursos/starter_kit/nextjs` (leia os `TESTADO.md`) |
| Menu/dialog acessível (trap só em modal, `inert`) | 06, 16, doc 13 §1 |
| Lenis + GSAP/Motion, `overflow:clip` | 08, 04, doc 13 §2-§3 |
| Segurança (CSP/nonce, cabeçalhos), tooling, templates | docs 14 e 15, 29 |
| Página lenta / LCP alto | 17, 18, 26, 27 |
| Salta layout / CLS | 18, 25, 04 (`content-visibility`) |
| Texto não escala bem | 03, 05 |
| Overflow horizontal / `100vh` mobile | 04, 05 |
| Menu some no celular | 06 |
| Conteúdo invisível sem JS / tela preta | 24, 07, 01 |
| Animação demais / pesada | 14, 27, 17, 15 |
| Quer scroll suave | 08, 24, 27 |
| Seção "pinned" / scroll-linked | 09, 27 |
| Hero sem impacto | 11, 12 |
| Usuário com reduced-motion | 15, 16 |
| Acessibilidade geral / zoom travado | 16, 24, 29 |
| Idioma/tema, flash de tema | 21 |
| SEO fraco (sem sitemap, canonical, hreflang) | 20, 21, 01 |
| CSS bagunçado/duplicado | 22, 02 |
| Formulário perde leads/spam/upload | 23 |
| Analytics/consent LGPD | 19, 23 |
| Diagrama/mockup/imagens de cases | 25, 18 |
| Escolher lib ou CSS | 27, 01 |
| Medir de verdade / orçamento | 26 |
| Começar do zero | 28, 01, 02 |
| Colecionáveis, trading e custódia física (RWA) | 31, 32, 33 |
| Cortes de gradiente e clipping mobile em moedas/halos | 33, 04, 05 |
| Micro-interações táteis e botões em 60 FPS | 33, 02, 16 |
| Design system de marca / tokens no formato shadcn | 34, 02, 21, doc 16 §1.3 |
| Área logada, dashboard, tabela com filtros, estados vazio/erro/carregando | 34, 23, 18 |
| Componente animado pronto (React Bits) ou direção de arte (Layers/GetLayers) | 34 §7-§8, 27, 15, doc 16 §2-§3 |
| MCP/CLI de componentes para o agente (shadcn, registries) | 34 §9, doc 16 §1.5, doc 17 §3 e §6 P6 |
| Configurar MCP, skill ou CLI novo para o agente (testar antes, fixar versão, revisar skill) | doc 19 §1-§3, doc 22 §0.3 e §6(a), 34 §9, `04_recursos/ferramentas/mcp-aperto-de-mao.mjs` |
| Desempenho medido pelo agente (traces LCP/INP, console, rede, Lighthouse) | doc 22 §2.1 (chrome-devtools-mcp) |
| E-mail transacional, PDF/comprovante, upload grande, texto rico, sanitização | doc 22 §2.4-§2.10 e §6(b) |
| Acessibilidade: aviso de sucesso × erro (`status`/`alert`), foco por `outline`, checklist WebAIM | doc 22 §1 e §6(c) |
| Reaplicar uma branch sobre um redesenho que chegou no main (sem commit na branch) | 35 §Armadilhas |
| Testar comportamento que o e2e não pega (duplo envio, `<details>`, WebKit, página pública logado) | doc 19 §4, 35 §Como validar, `04_recursos/ferramentas/` |
| Escolher outra biblioteca/registry de componentes (licença, MCP, a11y, CSP) | doc 17 §0-§3, doc 20 §0-§3, 34 |
| Erro de formulário vindo do servidor, resumo de erros, sem JS | doc 20 §2.1, §2.4, §6 R1-R2, 35 |
| Usar `popover`, `<dialog>`, invoker commands, `select` personalizável (suporte) | doc 21 §2 (34 recursos, webstatus.dev), doc 20 §0.3 |
| Validação no navegador sem JS (`:user-invalid`), reduced motion que reduz, `<details>` animado | 35 §Passo 3c, doc 21 §3.3 e §3.6 |
| Função com IA na interface (regras de confiança, sem chat no lugar de filtro) | doc 21 §3.8 |
| Anunciar mudança de interface para quem já usava (nota de novidades, URLs antigas) | 35 §Passo 4b, doc 21 §5 N3 |
| Rastreador de status, linha do tempo, painel em SVG sem `style` | doc 20 §2.2, §2.10, §6 R4-R5 |
| Botões: qual é o primário, rótulos, destrutivo, desabilitado | 35 §Passo 1, doc 18 §2.2 |
| Formulário inteligente sem JS (teclado, autocomplete, validação, erros) | 35 §Passo 3, doc 18 §2.3, 13 |
| Filtros, tabelas e páginas longas no celular | 35 §Passo 2 e §Passo 4, doc 18 §2.4-§2.5, doc 17 §6 P2 |
| Testar componente num navegador real e simular a API em teste (Vitest browser, MSW, aria snapshot) | doc 23 §2.1-§2.2, §3 item 3 |
| Avaliar a CSP, relatório de violação, Trusted Types | doc 23 §2.4, §6 (a)2 e (c)3 |
| Passkeys como melhoria progressiva (senha + 2FA sem JS continuam) | doc 23 §2.3, doc 24 Y14 e §4 (b)5 |
| Monitorar erros e medir uso sem cookie e sem PII; flags avaliadas no servidor | doc 23 §2.5, §2.6, §2.9, §6 (c)9 |
| Busca em conteúdo estático; página "sem resultados"; busca com escopo | doc 23 §2.10, doc 24 Y11, Y13, §4 (c)5 |
| Fonte padrão grande (32 px), `px` × `rem`, "Salvar rascunho" com `formnovalidate` | doc 23 §1.9, §6 (c)1 e (c)4 |
| Escrever microcopy, mensagens de erro (rubrica), notificações e e-mails transacionais | doc 24 §1.1, §1.3, §4 (b)1-(b)2 e (c)1-(c)3 |
| Testar acessibilidade por tarefa (teclado, leitor de tela, zoom, cores forçadas) | doc 24 Y05-Y07, §4 (a)1 |
| Gráfico e dashboard acessível (Chartability), densidade de informação | doc 24 Y17-Y18, §4 (a)3, (c)8 e (c)11 |
| Medir desempenho com CPU calibrada no DevTools | doc 24 Y16, §4 (a)2 e (c)7 |
| Página pública que converte: ação sem JS, botão com valor, data de entrega, prova com contexto, garantia perto do botão | 36, doc 25 §5 e §8 (d), doc 26 §2 |
| Checkout ou cadastro curto: pedir pouco, dizer para quê, senha depois da confirmação, nada de dado pessoal na URL | 36 §Passo 6, doc 26 C01–C03, §4 (c)1–(c)4 |
| Landing page de campanha (página de destino), copy de conversão, testes A/B com pouco tráfego | 36 §Passo 8, doc 25 §1, doc 26 C12–C15 |
| Ver como uma grande marca resolve X (capturas desktop e 375 px) | doc 25 §0.3–§0.4 (links do Drive), `04_recursos/links/grandes-marcas.md` |
| Primeiro uso sem tour, "primeiros passos", estados vazios com tipo | 36 §Rodada 6, doc 27 §1.3–§1.9 e §8 (b)1/(d)1, doc 28 S01–S03 |
| Painel, alertas, tabelas densas e no celular, ações em lote sem JS | doc 28 S04–S08, S10 e §4 (b)1–(b)2, doc 27 §2.9 |
| Atalhos, paleta de comandos, barra lateral, item desabilitado × escondido | doc 27 §4 e §8 (c)5, doc 28 S10–S12, S20 |
| Notificações, permissões, IA dentro de produto SaaS | doc 28 S13–S17 e §4 (c)6–(c)8 |
| Achar um link de referência por tema (e saber se ainda responde) | `04_recursos/links/` (README e arquivos por tema) |
| Escolher e configurar um MCP para o agente | `04_recursos/mcp/catalogo.md`, `04_recursos/mcp/mcp.json.exemplo` |
| Reconstruir os clones de referência numa máquina nova | `05_terceiros/repos_ref/README.md`, `04_recursos/ferramentas/clonar-repos-ref.mjs` |
| Abrir uma rodada de pesquisa com outra sessão | `instrucoes/`, `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md` |
| Entregar | 29 |

### 3. Glossário curto
- **LCP** (Largest Contentful Paint): tempo até o maior elemento visível; meta <= 2,5 s (bom), > 4 s ruim.
- **INP** (Interaction to Next Paint): latência das interações; <= 200 ms bom, > 500 ms ruim.
- **CLS** (Cumulative Layout Shift): soma de saltos de layout; <= 0,1 bom.
- **FCP / TBT / SI**: primeira pintura / tempo bloqueado da main thread (proxy de INP no lab) / Speed Index.
- **TTFB / DCL**: tempo até o 1º byte / DOMContentLoaded.
- **CrUX / RUM / p75**: dados reais do Chrome / medição de usuários reais / percentil 75, usado nas metas.
- **DPR**: devicePixelRatio (densidade de pixels); limitar a 2 em canvas.
- **rAF**: `requestAnimationFrame`, loop de animação sincronizado ao repaint.
- **IO**: `IntersectionObserver`, avisa quando elemento entra no viewport.
- **Compositor**: animar `transform`/`opacity` evita layout/paint.
- **SSG/SSR/RSC/ilhas/hidratação**: HTML gerado no build / no request / componentes de servidor / JS só onde há interação / religar o HTML com JS.
- **FOUC/FOIT**: flash de conteúdo sem estilo / de texto invisível (fonte).
- **Baseline widely/newly/limited**: suporte em todos os motores há 30+ meses / recente / nem todos (doc 10 §9).
- **WAAPI**: Web Animations API (`element.animate`).
- **Preflight/reset**: CSS que normaliza estilos padrão do navegador.
- **hreflang/canonical**: link de variantes de idioma / URL preferida.
- **LGPD**: lei brasileira de dados; base para consentimento e minimização.

### 4. Tabela de confiança (de onde vem cada afirmação)
| Fato | Origem | Confiança |
|---|---|---|
| Web Star home: 50 requests, ~1,03 MB transferidos, JS ~597 KB gz / 1,87 MB decodificado, bundle principal 175 KB gz, `vendor-motion` 83 KB gz, `vendor-markdown` 196 KB gz | doc 06 §1 | **MEDIDO** (navegador embutido; ordem de grandeza) |
| ~980 nós DOM, 3 canvas, DPR 2, `scrollHeight` 3,5k->16,8k px | doc 06 §2 | **MEDIDO** |
| FCP e LCP do Web Star; CLS (lido 0); hover do campo de pontos; rotação do globo; Lenis em reduced-motion (no 06) | doc 06 §0/§2 | **NÃO MEDIDO** / inconclusivo |
| h1 37,44/24/22,5 px em 1440/768/375 | doc 06 §4 | **MEDIDO** (bate com `clamp`) |
| Lenis opções (`lerp .1`, `duration 1.2`, `syncTouch:false`, `autoRaf:false`) | doc 06 §2 | **MEDIDO**; código no 07 §3.2 |
| Lenis desligado em reduced-motion; não reavalia em runtime | doc 07 §3.2 | **CÓDIGO** (+ [INFERÊNCIA] para o runtime) |
| Sticky 250vh do Venn dirigido por `useScroll`/`useTransform` (faixas .10-.88) | doc 12 §1 (corrige 06) | **CÓDIGO** (runtime 06 inconclusivo) |
| Opções do cobe e wrapper (FPS 24/30, `mapSamples`) | doc 12 §2 | **CÓDIGO** |
| cobe ~4,9 KB gz; preact 4,6; solid 4,3; motion/mini 3,3; motion 20,4; Embla 7,6; web-vitals 3,1; htmx 16,8; Alpine 19,9; tsparticles 45 | doc 11 §0, doc 08 | **MEDIDO** (esbuild + gzip, 2026-10-01; itens "(est.)" são estimativa) |
| Pesos Lenis ~3-4 KB, Motion 5-35 KB, GSAP ~25 KB, three ~170 KB, ogl ~15 KB | doc 08 | **estimativa** (conferir com bundlephobia) |
| Pesos de score Lighthouse (FCP 10/LCP 25/TBT 30/CLS 25/SI 10) e curvas | doc 11 §11 | **CÓDIGO** (`05_terceiros/repos_ref/lighthouse`) |
| Mecanismo web-vitals (LCP/CLS/INP) | doc 11 §1 | **CÓDIGO** |
| Status Baseline (container queries, `:has()`, `light-dark()`, scroll-driven animations "limited"...) | doc 10 §9 | **MEDIDO** na API webstatus em 2026-10-01; versões mínimas de navegador **NÃO CONFIRMADAS** |
| CSS base do doc 10 §12 funciona (3 colunas @1000 px, sem overflow @320) | doc 10 §12 | **MEDIDO em Chromium**; Safari/Firefox **NÃO TESTADO** |
| Sintetica: dívidas (zoom, sem menu mobile, preloader, formulário/uploads...) | doc 09 | **CÓDIGO** via relatório de subagente; números de linha são pistas, **não reverificadas** |
| Sintetica arquitetura/tokens | doc 01 | **CÓDIGO** (arquivo:linha lidos) |
| i18n do Web Star sem URL por idioma; sitemap com `alternate` iguais | docs 06 §0, 07 §3.12/§4.1 | **MEDIDO + CÓDIGO** |
| Web Star: `opacity:0` no wrapper de página no HTML; Consent Mode; marquee duplicado sem `aria-hidden`; carrossel 3 s sem pausa por foco | doc 07 §1.4/§1.2/§3.14 | **CÓDIGO/HTML**; efeitos são **INFERÊNCIA** |
| Chunks `landing-page-*.css` (95 KB), Insights, FAQ, Chat, validação do form de contato | docs 07 §0, 12 "Pendente" | **LACUNA** (baixados mas não destrinchados) |
| Eficácia de captcha, CSP completa (exige nonce), peso de `next-themes`/react-hook-form | -- | **NÃO CONFIRMADO** (cabeçalhos sem CSP: ver kit Next; nada disto em produção) |
| Repositórios (Open Props, Utopia, Pico, smolcss...) | doc 10 | **CÓDIGO** lido; Every Layout e CUBE só via site (WebFetch, **não clonados**) |
| Kit vanilla (Chromium 152): sem overflow 320-1440 (`scrollWidth==clientWidth`), menu por teclado, failsafe de reveal, marquee sem buraco, cena sticky nativa = fórmula do fallback JS, 12 requests/52 KB brutos/~21 KB gz | `04_recursos/starter_kit/TESTADO.md` | **MEDIDO no kit** (localhost; Chromium do painel) |
| `view()` em filho sticky PROGRIDE no Chromium 152, mas a faixa não coincide com o pin; `view-timeline-inset:0` necessário por causa do `scroll-padding-top`; pin = ~28,6%-71,4% do `cover` | `04_recursos/starter_kit/TESTADO.md`, guia 09 | **MEDIDO no kit** (corrige a suspeita anterior) |
| Kit Next: `tsc`/build OK, First Load 105 kB (118 kB com `experimental.viewTransition`), CSS 13 kB raw/3,9 kB gz, Lenis lazy 18,7 kB raw/5,5 kB gz, API de contato por curl (503/400/413/415/403/405/429/200/502) | `04_recursos/starter_kit/nextjs/TESTADO.md` | **MEDIDO no kit** |
| Cabeçalhos de segurança do kit Next (sem CSP) presentes; `npm audit`: `postcss` embutido no Next 15.5.x (correção = Next 16) | `04_recursos/starter_kit/nextjs/TESTADO.md` | **MEDIDO por curl/npm**; efeito em produção/CDN **NÃO TESTADO** |
| `useReducedMotion` do Motion = snapshot; Lenis lê a media query ao vivo e usa `lerp=1`; `autoRaf` default false no core/true no `<ReactLenis>`; GSAP `lenis.raf(t*1000)`; Firefox 144 same-doc VT; Safari 26+ scroll-driven | doc 13 (erratas) | **CÓDIGO** lido em `05_terceiros/repos_ref/` + webstatus (não testado em Safari/Firefox) |
| Trap de foco desnecessário em dropdown simples; `<dialog>.showModal()`/`inert` para modal | doc 13 §1; kits | **CÓDIGO** (`a11y-dialog`, `focus-trap`, APG) + teclado **MEDIDO** no kit |
| Segurança/SEO/tooling (doc 14), templates (doc 15) | docs 14, 15 | **LIDO/CÓDIGO**; pesos de templates **[MEDIDO]/[ESTIMADO]** conforme marcado no doc |
| shadcn CLI 4.22.1: `init -d` cria Next 16.4.2 + React 19.3.0 + Tailwind 4 + Base UI; `shadcn` vira dependência do app; `add @react-bits/...` funciona sem declarar o registry | doc 16 §5 | **MEDIDO** (scratchpad, Windows/Node 24.19; sem `next build`) |
| MCP do shadcn: 7 tools, não grava arquivos; busca sem `registries` exclui `@shadcn`; registries lidos de `components.json` + `package.json` | doc 16 §1.5 | **CÓDIGO** (`packages/shadcn/src/mcp`, `packages/registry/src`) |
| Diretório shadcn: 493 registries (`@react-bits` 1274 itens; Layers ausente) | doc 16 §1.7 | **MEDIDO** (`r/registries.json`, 2026-10-23) |
| React Bits: 218 componentes; reduced-motion 201, IO 134, `visibilitychange` 84; 154 sem lib externa; MIT + Commons Clause | doc 16 §2 | **MEDIDO** por grep no commit `e12c221`; comportamento em runtime **NÃO TESTADO** |
| GetLayers: preços, MCP só no Full Stack, 17 tools, termos (lei polonesa); PageSpeed "98/100" | doc 16 §3 | **LIDO** no site (2026-10-23); números de performance do fornecedor **NÃO VERIFICADOS** |
| 20 sites/repos de componentes: canal de entrega, licença, MCP; reduced-motion (Motion Primitives 0/33, Aceternity 2/40, Cult 1/30, Tremor 0/40) e `style=` (coss 6/56, ReUI 123/2.704, Kibo 27/1.203) | doc 17 §0-§3 | **MEDIDO** por grep nos clones e por HTTP no registry (2026-10-23); nada instalado nem compilado |
| 30 vídeos de UX: lições, checklist e recomendações | doc 18 | **LIDO** (30/30 transcrições, 19 manuais e 11 automáticas); diretrizes de NN/g resumidas dos vídeos, artigos completos **NÃO LIDOS**; suporte de navegador citado nos vídeos **NÃO RECONFERIDO** |
| 10 repos de back-office: sem JS e `style=` por grep (GOV.UK 26/39 sem JS e 0 `style=`; `@visx/shape` 0 `style={`; Primer 46 arquivos com `style={`); Baseline de `dialog`/`popover`/invoker commands/`::details-content` via `web-features` 3.44.0 | doc 20 §0 | **MEDIDO** (2026-10-23); funcionamento sem JS do Conform com Server Actions **LIDO**, não testado |
| 4 MCPs por aperto de mão (chrome-devtools-mcp 1.10.1: 30 ferramentas; a11y-mcp e lighthouse-mcp: 2 cada; figma-developer-mcp: 2); `:user-invalid` com `novalidate` no Chrome 155 | doc 22 §0.3, §4 | **MEDIDO** (2026-10-23); MCPs do Storybook e do Figma oficial **NÃO TESTADOS** (HTTP/login) |
| Baseline de 34 recursos (webstatus.dev, 2026-10-23); 20 vídeos de 2025–2026 | doc 21 §2 | Baseline **MEDIDO**; vídeos: 2 **LIDOS** pela transcrição oficial, 18 pelo texto-base oficial (o que só foi falado no vídeo **NÃO CONFIRMADO**) |
| MCPs `next-devtools-mcp` 0.4.0 (4 tools), `@playwright/mcp` 0.0.83 (25), `@upstash/context7-mcp` 4.3.0 (2); skill `web-design-guidelines` busca regras remotas; shadcn CLI 4.22.1 aponta para fora do repo numa worktree | doc 19 | **MEDIDO** (aperto de mão MCP e dry-run nesta máquina, 2026-10-23); uso dos MCPs numa sessão real **NÃO TESTADO** |
| Produto real (1ª aplicação): 82 telas auditadas por script (10 com mais de um primário, 0 criar/editar com "Cancelar", 230 campos sem dica de teclado) | tópico 35 §Estudos de caso | **MEDIDO** por script; efeito com pessoas reais **NÃO TESTADO** |
| 3 MCPs oficiais (`@sentry/mcp-server` 0.42.0: 9 ferramentas, FSL; `@umami/mcp` 0.2.0: 23, anuncia "0.1.0"; `@openfeature/mcp` 0.0.22: 2); `csp_evaluator` 1.1.8 na CSP real de um produto = 3 avisos informativos; Observable Plot sempre com `<style>` no SVG; projetos arquivados ou parados | doc 23 §0.3, §2, §3 | **MEDIDO** (aperto de mão, scratchpad e API do GitHub/npm, 2026-10-23); Sentry/Umami/Flags em produção **NÃO TESTADOS** |
| 21 vídeos de UX (2024–2026) | doc 24 | 4 **LIDOS** pela transcrição oficial da Apple, 15 pelo texto-base oficial, 2 só pela descrição (o que só foi falado **NÃO CONFIRMADO**); recomendações gerais **NÃO TESTADAS** |
| 20 sites de grandes marcas (1440 e 375 px) e 20 apps (Google Play, web pública, demo); contagens de padrões; 15 de 34 alvos bloqueiam o Chrome headless; 2 MCPs (Shopify Dev 1.16.0: 5 ferramentas; GrowthBook 2.2.0: 4) | doc 25 | sites **OBSERVADOS** em 2026-10-23 (home + até 2 páginas, sem login); repos **MEDIDOS** por grep; MCPs **MEDIDOS**; efeito dos padrões na conversão **NÃO TESTADO** (observação, não A/B) |
| 20 vídeos de conversão | doc 26 | 2 **LIDOS** pela transcrição oficial (Apple), 14 pelo texto-base oficial, 4 só pela descrição (**NÃO CONFIRMADO** o que só foi falado) |
| 20 sites de tecnologia (1440 e 375 px) com roteiro de extração; 20 apps pelo rótulo do Google Play e doc oficial; 10 repos medidos com `medir-repo.py`; Supabase MCP 0.13.0: 13 ferramentas | doc 27 | sites **OBSERVADOS/MEDIDOS** no navegador (2026-10-23, só páginas públicas); apps **OBSERVADOS** na loja (declaração do desenvolvedor, não auditada); repos e MCP **MEDIDOS** |
| 20 vídeos de SaaS | doc 28 | 1 **LIDO** pela transcrição oficial (Apple), 15 pelo texto-base oficial, 4 só pela descrição (**NÃO CONFIRMADO** o que só foi falado) |
| Contraste dos tokens padrão do shadcn, peso do JS dos componentes, Recharts, a11y em leitor de tela | doc 16, tópico 34 | **NÃO MEDIDO** |
| Safari/Firefox, reduced-motion real, FCP/LCP/Lighthouse, leitor de tela, JS realmente desligado | kits e guias | **NÃO TESTADO** |

## Parâmetros recomendados
Metas de campo por tipo de página: guia 26 (doc 11 §C). Leia a coluna "Confiança" antes de reutilizar um número em proposta ao cliente.

## Acessibilidade e reduced-motion
Ver 15 e 16; checklist em 29 §B-§C.

## Performance
Ver 17, 18, 26, 27. Este índice não adiciona custo.

## Armadilhas
- Citar números do doc 06 como "Lighthouse"; tratar [INFERÊNCIA] como fato; copiar código do `05_terceiros/webstar_raw/` literalmente (é de terceiros, só estudo, README).
- Esquecer que os docs 01/09 descrevem o Sintetica num instante (commit) e podem estar desatualizados.
- Assumir suporte de "limited" features sem `@supports`.

## Como validar/medir
Reproduza qualquer número antes de usar: `esbuild --bundle --minify` + `gzip -9` para libs (doc 11), Lighthouse/DevTools para páginas (guia 26), `api.webstatus.dev/v1/features/<id>` para suporte (doc 10 §9).

## Checklist
- [ ] Identifiquei o guia pelo problema (tabela §2).
- [ ] Li "Quando NÃO usar" do guia antes de aplicar.
- [ ] Conferi a confiança dos números que vou citar (§4).
- [ ] Registrei lacunas do meu caso (o que não pude medir).
- [ ] Rodei o checklist 29 antes de entregar.

## Estudos de caso
- **Web Star** e **Sintetica** aparecem em cada guia na seção própria; síntese: doc 03 (comparativo). Web Star = efeito alto + JS alto + split; Sintetica = pouco JS + lacunas de a11y/SEO/forms.

## Fontes
Docs 01-12 da pasta-pai; `05_terceiros/repos_ref/` (lenis, cobe, motion, react-bits, next-view-transitions, io23 codelab, open-props, utopia-core-scss, modern-css-reset, tailwindcss, pico, cssremedy, smolcss, gui-challenges, dom-examples, cq-demos, web-vitals, instant.page, quicklink, partytown, astro, qwik, htmx, alpine, preact, solid, embla-carousel, auto-animate, lighthouse, unlighthouse, size-limit, capsize, lite-youtube-embed); `05_terceiros/webstar_raw/`. Desde 2026-10-23 (doc 16, tópico 34): `05_terceiros/repos_ref/shadcn-ui`, `05_terceiros/repos_ref/react-bits` @ `e12c221`, `05_terceiros/repos_ref/getlayers-next16-claude-starter`, `05_terceiros/repos_ref/getlayers-ai-design-vault`, `05_terceiros/repos_ref/getlayers-getlayers-plugin`; sites ui.shadcn.com, reactbits.dev, getlayers.ai.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Benchmarking e repertório](../design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
- [Decisão registrada e medição (os pares do treino)](../design/conceitos/64-decisao-registrada-e-medicao.md) — Processo (transversal)
<!-- indice:fim -->

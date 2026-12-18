# 17 — Sites e repositórios semelhantes a shadcn/ui, React Bits e GetLayers estudados

> Estudo de 2026-10-23. Continua o doc 16 (shadcn/ui, React Bits, GetLayers) e o doc 15 §1.8 (Magic UI), que não são repetidos aqui. **10 sites** foram estudados pelo site, pela documentação, pelo `llms.txt` e pelo JSON do registry: são produtos fechados ou pagos, ou casos em que ler o código não mudaria a decisão. **10 repositórios** foram clonados (clone raso) em `05_terceiros/repos_ref/` e medidos com um script de grep que conta arquivos `.ts`/`.tsx`, sem testes nem stories (`medir.mjs`, no scratchpad da sessão). Um 11º clone (Dice UI) entrou só para comparação. Itens de registry de sites foram amostrados por um segundo script (`amostra.mjs`), que baixa N itens em passo fixo ao longo do índice. A seção 6, **"Lições gerais para uma biblioteca de UI em área logada"**, é o estudo de caso (num produto real, identidade omitida).
>
> Marcas: **[LIDO]** = lido no código ou na doc oficial (com arquivo); **[MEDIDO]** = rodado/contado por mim nesta data; **[ESTIMADO]** = ordem de grandeza; **[NÃO CONFIRMADO]** = não verifiquei; **[INFERÊNCIA]** = conclusão minha.

| Clone | Commit | Data do commit | Licença | Observação |
|---|---|---|---|---|
| `05_terceiros/repos_ref/base-ui` (sparse: `packages/react/src`, `docs/src/app`) | `c1294ab` | 2026-10-23 | MIT | `@base-ui/react` 1.9.0 |
| `05_terceiros/repos_ref/react-spectrum` (sparse: `react-aria-components`, `starters/tailwind`, `tailwindcss-react-aria-components`, `@react-aria/utils`) | `338cf2e` | 2026-10-23 | Apache-2.0 | `react-aria-components` 1.22.1 |
| `05_terceiros/repos_ref/ark-ui` (sparse: `packages/react/src`) | `c7af88a` | 2026-10-20 | MIT | `@ark-ui/react` 5.39.3 |
| `05_terceiros/repos_ref/park-ui` | `102769c` | 2026-02-21 | MIT | `@park-ui/cli` 1.0.1 |
| `05_terceiros/repos_ref/heroui` (sparse; branch padrão `v3`) | `2f03bfb` | 2026-10-23 | Apache-2.0 no `LICENSE` ("MIT" no `package.json`) | `@heroui/react` 3.2.6 |
| `05_terceiros/repos_ref/tremor` | `ca4d588` | **2025-10-10** | Apache-2.0 | Tremor Raw |
| `05_terceiros/repos_ref/coss-ui` | `3d8ca28` | 2026-10-22 | AGPL-3.0; MIT em `apps/ui` e `apps/origin` | ex-Origin UI |
| `05_terceiros/repos_ref/kibo-ui` | `3d63cdb` | 2026-05-04 | MIT | repositório agora em `shadcnblocks/kibo` |
| `05_terceiros/repos_ref/animate-ui` (sparse) | `c281636` | 2026-10-23 | MIT + Commons Clause | `@animate-ui/react` 2.2.1 |
| `05_terceiros/repos_ref/motion-primitives` | `120f64f` | 2026-09-28 | MIT | "beta" |
| `05_terceiros/repos_ref/reui` (sparse: `registry`, `registry-reui`) | `067aa0d` | 2026-10-16 | MIT | ReUI 2.8.1 |
| `05_terceiros/repos_ref/diceui` (sparse; só comparação) | `061d7b6` | 2026-10-20 | MIT | — |
| `05_terceiros/repos_ref/untitledui-react` (apoio ao §1.8) | `1d410cb` | 2026-10-09 | MIT | — |
| `05_terceiros/repos_ref/shadcn-ui` (do doc 16, reaproveitado) | `3d98900` | 2026-10-22 | MIT | CLI 4.22.1 |

## 0. Resumo

### 0.1 Sites (10)
| # | Item | O que é | Licença · preço | Como chega | Agentes: MCP · `llms.txt` · diretório shadcn | Movimento/CSP medido | Para um produto com área logada |
|---|---|---|---|---|---|---|---|
| 1.1 | Aceternity UI | ~114 componentes animados grátis + blocos/templates pagos de marketing | uso comercial livre, sem revender; Pro US$ 169 (1 ano) ou 199 (vitalício) | `shadcn add @aceternity/…` | MCP do shadcn · 80 KB · 83,7 *degraded* (401 nos pagos) | amostra 40: 33 Motion, **2** reduced-motion, 23 `style={` | só campanha |
| 1.2 | Tailark | blocos shadcn de marketing | grátis + US$ 249/299/499 únicos | `shadcn add @tailark/…` | MCP do shadcn · **404** · 74,1 *degraded* (401) | amostra 40: quase nada anima, 0 reduced-motion | referência de landing |
| 1.3 | Cult UI | 154 componentes animados "de nicho" + blocos AI SDK pagos | MIT; pago sem preço público | `shadcn add @cult-ui/…` | MCP do shadcn · 30 KB · 89,7 (disponibilidade 30 dias **0,757**) | amostra 30: **1** reduced-motion, 13 `style={` | não |
| 1.4 | shadcnblocks | 4.675 itens (blocos, templates, Admin Kit); dono do Kibo | US$ 149/299/399 únicos | `shadcn add` + chave de API | MCP do shadcn · **404** · 72,9 *degraded* (401) | não medido (pago) | referência de admin |
| 1.5 | shadcn/studio | blocos, gerador de tema, builder, Figma, MCP próprio | Community grátis; US$ 99–849 únicos | `@shadcn-studio` (`{style}`) | MCP pago · 57 KB · 94,0 | não medido | não |
| 1.6 | 21st.dev | marketplace comunitário (12 mil+) + gerador IA | grátis (2 cópias/dia) ou US$ 6–8/mês | site, CLI, MCP, `shadcn add` | MCP HTTP com chave · 12 KB + `.md` por página · ausente | varia por autor | inspiração |
| 1.7 | Tailwind Plus / Catalyst | blocos oficiais do Tailwind + kit React (Headless UI) | US$ 299 pessoal / 979 time; Catalyst 149 | ZIP, copiar | nenhum · **404** · ausente | não medido | não (outra primitiva) |
| 1.8 | Untitled UI React | lib MIT sobre React Aria + Tailwind 4.3; PRO pago | MIT; PRO desde US$ 349 | `npx untitledui add` | MCP HTTP (OAuth) · 47 KB + `AGENT.md` · ausente | repo: **1** reduced-motion, 30 `style={` | referência visual |
| 1.9 | v0 | gerador de apps Next + shadcn | US$ 0/20/30/100 por mês | chat → código/deploy | consome e expõe MCP · doc 980 KB · ausente | gerado | protótipo descartável |
| 1.10 | Lovable + Bolt | geradores de app com templates | créditos/tokens | chat → projeto | MCP · 4,7 KB / 26 KB · ausente | gerado | não |

### 0.2 Repositórios (10)
| # | Item | O que é | Licença | Como chega | Next 16 · React 19.3 · Tailwind 4 | Medido | Para um produto com área logada |
|---|---|---|---|---|---|---|---|
| 2.1 | Base UI | primitivas sem estilo (equipe MUI); base do pacote de UI de um produto real | MIT | npm `@base-ui/react` | peer React 17–19; exemplos TW4 | `CSPProvider`; 13 arquivos com input escondido por `style`; reduced-motion fica no CSS | já é a base; usar `CSPProvider` |
| 2.2 | React Aria Components | primitivas Adobe; 3ª base do shadcn | Apache-2.0 | npm; registry `@react-aria` | peer React 16.8–19; starter TW4 | starter: 56 componentes, 0 reduced-motion no arquivo | referência de a11y |
| 2.3 | Ark UI + Park UI | headless multi-framework (Zag.js) + estilos em Panda CSS | MIT | npm; CLI do Park | React ≥ 18; **Park não usa Tailwind** | Park: 202 arquivos importam `styled-system` | não |
| 2.4 | HeroUI v3 | lib estilizada sobre React Aria + Tailwind 4 | Apache-2.0 | npm (runtime) | peer React ≥ 19, TW ≥ 4 | 53/94 CSS com reduced-motion | não |
| 2.5 | Tremor (Raw) | componentes de dashboard para copiar | Apache-2.0 | copiar | **React 18.3, Recharts 2**; parado desde 2025-10 | BarList/ProgressBar/CategoryBar com `style={{width}}` | padrões sim, código não |
| 2.6 | coss ui (ex-Origin UI) | DS do Cal.com sobre Base UI: 56 componentes + 529 exemplos | MIT no registry (repo AGPL) | `shadcn add @coss/…` | **Base UI 1.9.0, Next 16.4.1, TW 4** | `input-group` sem `style`; 4/56 reduced-motion | **adicionar registry** |
| 2.7 | Kibo UI | compostos: gantt, kanban, tabela, editor… | MIT | `shadcn add @kibo-ui/…` | base **Radix** | `gantt` 1.470 linhas, 19 `style={` | não |
| 2.8 | Animate UI | primitivas animadas drop-in + CLI que anima o shadcn | **MIT + Commons Clause** | `@animate-ui` + pacote de runtime | Motion | primitivas: 88/174 citam reduced-motion | não na área logada |
| 2.9 | Motion Primitives | 33 componentes Motion | MIT | `shadcn add @motion-primitives/…` | site em Next 15/React 18 | **0/33** reduced-motion; 20/33 `style={` | não |
| 2.10 | ReUI | registry com data-grid, filters, stepper, timeline… em Base UI e Radix | MIT; Pro US$ 249/499 | `shadcn add @reui/…` (`{style}`) | Base UI 1.5, Next 16.3.8, TW 4.3 | `data-grid` 11.548 linhas, 24 `style={` | registry para telas com JS |

### 0.3 Diretório shadcn (`https://ui.shadcn.com/r/registries.json`, baixado em 2026-10-23)
- 493 registries: 404 *healthy*, 45 *degraded*, 42 *unavailable*, 2 *observing* [MEDIDO]. A nota (0–100) soma confiabilidade (45), correção (25), instalabilidade (19,4) e higiene (10).
- Candidatos deste estudo [MEDIDO]: `@animate-ui` 99,0 (790 itens) · `@react-aria` 98,9 (159) · `@motion-primitives` 98,7 (33) · `@reui` 98,4 (82) · `@coss` 96,5 (606) · `@kibo-ui` 96,2 (41) · `@shadcn-studio` 94,0 (999) · `@cult-ui` 89,7 (307) · `@diceui` 88,8 *degraded* (262) · `@aceternity` 83,7 *degraded* (300) · `@tailark` 74,1 *degraded* (476) · `@shadcnblocks` 72,9 *degraded* (4.675).
- **Ausentes:** HeroUI, Tremor, 21st.dev, Untitled UI, Tailwind Plus, Ark/Park (existe `@ark-cn`, de terceiros, 98,8), v0, Lovable, Bolt. Base UI não aparece porque é primitiva, não registry.
- Outros com nota alta e tema próximo, **não estudados** aqui: `@dashboardblocks` (KPIs, gráficos, tabelas e funis para Base UI/Radix/Aria; 98,8; desde 2026-09-28) e `@intentui` (React Aria; 99,0) [MEDIDO só a nota].

---

## 1. Sites

### 1.1 Aceternity UI (ui.aceternity.com)
- **O que é:** ~114 componentes animados grátis (fundos, cartões 3D, textos, *spotlight*, *infinite moving cards*), mais ~187 blocos e 17 templates pagos, todos para marketing; Tailwind + Motion (ex-Framer Motion) [LIDO `llms-full.txt`].
- **Licença e preço:** grátis em projetos pessoais e comerciais ilimitados; proibido revender ou redistribuir como biblioteca concorrente. Pro: US$ 169 (1 ano de atualizações), US$ 199 vitalício, US$ 1.590 para time de 10; sem reembolso [LIDO].
- **Como chega:** `npx shadcn add @aceternity/<nome>`; dependência `motion` e, nos 3D, `three` + `@react-three/fiber` [LIDO + MEDIDO].
- **Compatibilidade:** declara React 18+, Next 14+ e Tailwind v3/v4; 37 de 40 itens trazem `'use client'` [LIDO + MEDIDO].
- **A11y e movimento** [MEDIDO; amostra de 40 dos 114 itens grátis]: 33 importam Motion, **só 2** tratam reduced-motion, 23 escrevem `style={…}` e 4 têm `aria-*`/`sr-only`. O fornecedor não fala de teclado, foco ou contraste [LIDO: ausência].
- **Peso** [ESTIMADO]: Motion 20–35 KB gz (doc 11 §10), mais ~170 KB de three nos itens 3D.
- **Agentes:** `llms.txt` (80 KB) + `llms-full.txt` (160 KB) + API JSON; o MCP é o do shadcn com `@aceternity` declarado [LIDO]. No diretório: 83,7 *degraded* por `item_validation_failures`. Na amostra, os 14 blocos pagos devolveram **HTTP 401** ("provide a valid API token") [MEDIDO].
- **Fortes:** catálogo visual grande e conhecido; instala com 1 comando.
- **Riscos:** reduced-motion quase nunca tratado; `style` inline (problema para CSP); estética muito reconhecível; Pro sem reembolso.
- **Use:** em campanha ou landing, 1 efeito por página, dentro de `<MotionConfig reducedMotion="user">` [INFERÊNCIA]. **Não use:** em área logada, formulários ou páginas com CSP estrita sem revisar o código.

### 1.2 Tailark (tailark.com)
- **O que é:** kit de marketing com blocos, snippets, ilustrações e páginas. Índice com 476 itens: 264 blocos, 131 componentes, 79 `ui` [MEDIDO `r/registry.json`].
- **Licença e preço:** Free (blocos e páginas grátis, projetos ilimitados); Essentials US$ 249, Complete 299 e Team 499, todos de pagamento único [LIDO `/pricing`]. As regras para projetos de cliente e kits derivados estão num FAQ cujas respostas não consegui ler [NÃO CONFIRMADO].
- **Como chega:** `npx shadcn add @tailark/<nome>` [LIDO no diretório].
- **Compatibilidade:** os itens importam Base UI (6 de 40) e também Radix (2), ou seja, misturam primitivas [MEDIDO].
- **A11y e movimento** [MEDIDO; amostra de 40 `registry:ui`]: 9 com `'use client'`, 0 com reduced-motion, 7 com `style={`; quase nada anima (1 usa tsparticles).
- **Agentes:** sem `llms.txt` (404); MCP só pelo do shadcn; diretório 74,1 *degraded*. Na amostra, 19 de 24 itens responderam 401 ("Sign in with a plan that includes illustrations") [MEDIDO].
- **Fortes:** marketing sóbrio, com pouco JS: bom ponto de partida para seções de página pública.
- **Riscos:** paywall dentro do registry (o agente encontra itens que não consegue instalar); mistura de primitivas.
- **Use:** como referência de seções de landing (hero, recursos, preços, FAQ, rodapé). **Não use:** em área logada.

### 1.3 Cult UI (cult-ui.com)
- **O que é:** 154 componentes animados "de nicho" (mockups de aparelhos, texturas, shaders, efeitos) feitos com Motion, mais um produto pago, "AI SDK Agents" (150+ blocos full-stack para o Vercel AI SDK) [LIDO site e `llms.txt`].
- **Licença e preço:** grátis sob MIT; o produto pago é compra única sem preço publicado [LIDO / NÃO CONFIRMADO].
- **Como chega:** `npx shadcn add @cult-ui/<nome>` (namespace já embutido no CLI) [LIDO].
- **Compatibilidade:** Tailwind 4 e tokens do shadcn [LIDO]; 24 de 30 itens com `'use client'` [MEDIDO].
- **A11y e movimento** [MEDIDO; amostra de 30 dos 307 itens]: 8 com Motion, **1** com reduced-motion, 13 com `style={`, 8 com aria. Dependências vistas: `motion`, `three`, `jotai`, `next-themes`, `metal-fx`.
- **Agentes:** `llms.txt` (30 KB), `llms-full.txt` (1 MB) e cada página também em `.md`; guia para o MCP do shadcn [LIDO]. No diretório: 89,7 *healthy*, mas com **disponibilidade em 30 dias de 0,757**, a menor entre os *healthy* deste estudo [MEDIDO].
- **Use:** como peça de efeito em página de produto. **Não use:** em área logada nem em nada que precise funcionar sem JS.

### 1.4 shadcnblocks (shadcnblocks.com)
- **O que é:** o maior registry pago do ecossistema: 4.675 itens (4.632 blocos e 43 componentes) [MEDIDO no índice], 21 templates, 97 páginas, 39 temas, Admin Kit (200+ telas) e kit Figma [LIDO `/pricing`]. É também o dono atual do repositório do Kibo UI [MEDIDO no GitHub].
- **Licença e preço:** Pro US$ 149, Premium 299, Elite 399, de pagamento único e vitalícios; uso comercial e em clientes ilimitado; proibido revender ou criar produto concorrente; reembolso, em geral, não [LIDO].
- **Como chega:** `shadcn add` com chave de API, MCP do shadcn, extensão de IDE; bases Radix, Base UI e React Aria [LIDO].
- **Agentes:** sem `llms.txt` (404). No diretório: 72,9 *degraded*; na amostra, 21 de 24 itens responderam 401 ("Authentication required … pro blocks") [MEDIDO].
- **A11y:** herdada das primitivas; os blocos pagos não foram medidos.
- **Fortes:** Admin Kit e páginas de app prontas, nas três bases.
- **Riscos:** pago; a11y não verificada; o volume convida a copiar sem critério.
- **Use:** só para acelerar telas administrativas genéricas, revisando cada bloco contra o design system. **Não use:** quando o produto já tem as telas.

### 1.5 shadcn/studio (shadcnstudio.com)
- **O que é:** 1.000+ blocos, 100+ páginas, 25+ templates, ilustrações animadas, **gerador de tema**, *builder* de arrastar e soltar, plugin Figma → código, extensão de IDE e **MCP** [LIDO `llms.txt`].
- **Licença e preço:** Community grátis (open source); pagos de pagamento único: Basic US$ 99, Pro 199, Team 449 e Enterprise 849, exibidos como desconto sobre 219/359/719/1.299 [LIDO `/pricing`]. Não li os termos de licença [NÃO CONFIRMADO].
- **Como chega:** `@shadcn-studio` (`/r/{style}/{name}.json`), em Base UI e Radix [LIDO].
- **Agentes:** `llms.txt` (57 KB); MCP só nos planos pagos, sem lista de ferramentas na página [LIDO]; diretório 94,0 *healthy* [MEDIDO].
- **Medido:** nada (sem clone).
- **Use:** o gerador de tema para explorar paletas; blocos grátis como referência. **Não use:** para substituir tokens de marca já definidos.

### 1.6 21st.dev
- **O que é:** marketplace comunitário com 12.000+ componentes, templates e temas React + Tailwind publicados por autores, mais o "21st AI" (gera componente a partir de prompt) e o "Design Bug Bot" (revisa PRs) [LIDO `llms.txt`].
- **Preço:** Free dá navegação e **2 cópias/instalações por dia** (web, MCP e CLI somados); Builder custa US$ 6/mês (anual) ou 8 (trimestral), com instalação e MCP ilimitados; Builder + IA, US$ 15–60/mês em créditos; Team, US$ 7,50–18,75 por assento [LIDO `/pricing.md`]. **Licença:** definida por autor [NÃO CONFIRMADO componente a componente].
- **Como chega:** copiar o TSX, `shadcn add` ou CLI `@21st-dev/cli` [LIDO].
- **Agentes:** é o site mais preparado para agentes deste estudo: `llms.txt`, versão `.md` de cada página (ou `Accept: text/markdown`), OpenAPI, `/.well-known/api-catalog` e MCP HTTP `https://21st.dev/api/mcp` com chave. Ferramentas: `search`, `get_component` (paga), `get_inspiration`, `search_logo`, `generate`. Antes se chamava "Magic MCP" [LIDO `/mcp.md`]. Não está no diretório do shadcn.
- **A11y e peso:** variam por autor; nada é garantido [INFERÊNCIA].
- **Links que mudam de dono:** o doc 05 aponta um componente que hoje está sob `@deleted_reactbits` (conta removida; a página ainda responde 200) [MEDIDO].
- **Use:** inspiração e busca de padrões ("como outros fazem um *stepper*"). **Não use:** como fonte direta de código para um design system.

### 1.7 Tailwind Plus (ex-Tailwind UI) e Catalyst
- **O que é:** blocos oficiais dos criadores do Tailwind (marketing, app e e-commerce) em HTML, React e Vue, templates de site e **Catalyst**: kit de componentes React (Headless UI + Motion + clsx) com layouts Sidebar, Stacked e Auth, para Tailwind 4.0 [LIDO na doc do Catalyst].
- **Preço:** US$ 299 pessoal ou 979 para time (até 25 pessoas), pagamento único e vitalício; Catalyst sozinho, US$ 149 [LIDO via busca nas páginas do fornecedor]. Os termos de licença ficam atrás de login [NÃO CONFIRMADO]; versões antigas proibiam derivar biblioteca ou kit concorrente [NÃO CONFIRMADO para 2026].
- **Como chega:** ZIP baixado da conta, copiar os arquivos; sem registry, CLI, MCP ou `llms.txt` (404) [MEDIDO].
- **Compatibilidade:** Tailwind 4; no Next é preciso adaptar `link.tsx` com `Headless.DataInteractive` [LIDO].
- **A11y:** teclado e ARIA ficam com o Headless UI [ESTIMADO pela reputação; NÃO MEDIDO].
- **Use:** como referência de layout e densidade de app [INFERÊNCIA]. **Não use:** num design system sobre Base UI (traria uma terceira primitiva, o Headless UI).

### 1.8 Untitled UI React (untitledui.com/react)
- **O que é:** biblioteca React open source (MIT, `untitleduico/react`) sobre **React Aria Components** + Tailwind 4.3, irmã do maior kit Figma do mercado; app UI e marketing; camada PRO paga [LIDO `llms.txt` e `AGENT.md`].
- **Preço:** código grátis (MIT); PRO React a partir de US$ 349, pagamento único, sem redistribuir as fontes [LIDO].
- **Como chega:** `npx untitledui@latest add <componente>` copia o código para o projeto [LIDO].
- **Compatibilidade:** React 19.3, Next 16.3.6, Tailwind 4.3.3, RAC 1.21.1 e Motion 13 no repositório [MEDIDO `package.json`].
- **A11y e movimento** [MEDIDO; 299 arquivos]: 229 com `'use client'`, **1** com reduced-motion, 30 com `style={`, 4 com Motion. Teclado e foco vêm do React Aria.
- **Agentes:** `llms.txt` (47 KB), `AGENT.md` (37 KB, convenções para agentes), páginas `.md` e MCP HTTP `https://www.untitledui.com/react/api/mcp` com OAuth 2.1 ou chave; busca semântica multimodal só no PRO [LIDO].
- **Use:** referência visual de app UI e de estados vazios; Figma. **Não use:** dentro de um pacote Base UI (outra primitiva).

### 1.9 v0 (v0.app, Vercel)
- **O que é:** plataforma que gera apps a partir de prompt, com Next.js + React + TypeScript + Tailwind + shadcn/ui e deploy na Vercel [LIDO na doc].
- **Preço:** Free (7 mensagens/dia), Premium US$ 20 (em descontinuação), Plus US$ 30 por usuário, Business US$ 100 por usuário, Enterprise sob consulta [LIDO]. **Só Business e Enterprise têm opt-out de uso dos dados** [LIDO na tabela de planos].
- **Design system:** o "Design Systems 2.0" importa repositório, pacote ou Figma e salva uma *skill*; o guia antigo, baseado em registry do shadcn, virou legado [LIDO].
- **Agentes:** o v0 usa MCPs externos (BYO, com OAuth/Bearer/headers) e existe um "v0 MCP Server" para IDE; a doc tem `llms.txt` de ~980 KB [LIDO + MEDIDO].
- **A11y e peso:** o que o modelo gerar; exemplos de template ainda citam "Next.js 15" [LIDO].
- **Use:** protótipo descartável para discutir uma tela. **Não use:** com código privado nos planos Free/Plus, nem como fonte de verdade.

### 1.10 Lovable e Bolt (templates de app gerado)
- **Lovable:** gera apps React; o template atual é **TanStack Start** (renderiza no servidor), o antigo era React + Vite [LIDO]. "Design templates" (copia o projeto inteiro) só no Business/Enterprise [LIDO]. **Desde 2026-09-09, dados dos planos Free e Pro podem treinar os modelos** (opt-out por conta; Business e Enterprise ficam fora) [LIDO]. MCP próprio (`mcp.lovable.dev`) e conectores MCP no chat [LIDO]. `llms.txt` de 4,7 KB + docs [MEDIDO].
- **Bolt (StackBlitz):** roda no navegador em WebContainers; traz design systems pré-carregados (shadcn, Chakra, Material); o seu próprio exige plano Teams; templates de time; MCP como conector [LIDO]. `bolt.new/llms.txt` devolve HTML, mas a central de ajuda tem `llms.txt` [MEDIDO].
- **Licença do código gerado:** do usuário, no Bolt [LIDO FAQ]; no Lovable [NÃO CONFIRMADO].
- **Use:** protótipo de produto para validar fluxo com usuários. **Não use:** num produto Next: a stack é outra (Vite/TanStack Start, não Next) e o resultado não respeita sem-JS nem CSP [INFERÊNCIA].

---

## 2. Repositórios

### 2.1 Base UI (`mui/base-ui`)
- **O que é:** primitivas sem estilo da equipe MUI (autores vindos de Radix e Floating UI). É a **base padrão do shadcn desde 2026-07-02** (doc 16 §1.1) e a base do pacote de UI de um produto real. Em `packages/react/src` há 47 pastas (componentes e utilitários), entre elas `form`, `field`, `fieldset`, `number-field`, `otp-field`, `drawer`, `toast` e `csp-provider` [MEDIDO].
- **Licença e distribuição:** MIT; npm `@base-ui/react` 1.9.0; peer React 17–19 [MEDIDO].
- **CSP:** `CSPProvider` recebe `nonce` e `disableStyleElements` e aplica o nonce aos `<style>`/`<script>` que a biblioteca injeta: usado por `ScrollAreaRoot`, `SelectPopup` e `PrehydrationScript` [LIDO `csp-provider/CSPProvider.tsx`; MEDIDO por grep]. **Atributo `style` não aceita nonce**: 13 arquivos aplicam os estilos `visuallyHidden` inline — nos controles de formulário, para esconder o input nativo (`style: name ? visuallyHiddenInput : visuallyHidden`, `checkbox/root/CheckboxRoot.tsx:208`, `select/root/SelectRoot.tsx:592`). São Checkbox, Radio, Switch, Select, Slider, NumberField, Progress, Meter, OTPField, Combobox, Toast e FocusGuard [LIDO + MEDIDO]. É por isso que um produto real pode usar checkbox e select nativos.
- **Movimento:** a animação é por atributos (`data-starting-style`/`data-ending-style`) e CSS do projeto; há uma única ocorrência de reduced-motion (rolagem do Drawer) [MEDIDO]. Ou seja, reduced-motion é responsabilidade do seu CSS.
- **Agentes:** `llms.txt` (12 KB, exemplos em Tailwind v4); sem MCP próprio [LIDO: ausência].
- **Peso:** importação por componente [NÃO MEDIDO].
- **Riscos:** versões menores saem com frequência e cada registry fixa a sua (ReUI usa 1.5.0, coss e um produto real 1.9.0) [MEDIDO]: confira a versão ao instalar item de terceiro.

### 2.2 React Aria Components (`adobe/react-spectrum`)
- **O que é:** hooks e componentes sem estilo, com i18n e a11y de referência; terceira base do shadcn (`init -b aria`, doc 16); por baixo do HeroUI v3 e do Untitled UI [LIDO].
- **Licença e distribuição:** Apache-2.0; npm `react-aria-components` 1.22.1; *starters* Tailwind e Vanilla para copiar; **registry `@react-aria`** no diretório (159 itens, 98,9); plugin `tailwindcss-react-aria-components` com variantes de estado [MEDIDO].
- **Compatibilidade:** peer React 16.8–19; starter Tailwind com TW ^4 e `tw-animate-css` [MEDIDO].
- **A11y e movimento** [MEDIDO]: código-fonte com 71 arquivos, 22 com `style={`; starter Tailwind com 56 componentes (Table, GridList, Tree, DatePicker, ColorPicker, CommandPalette…), nenhum trata reduced-motion no próprio arquivo (as animações vêm do `tw-animate-css`).
- **Agentes:** MCP local `npx @react-aria/mcp@latest`, skill `npx skills add https://react-aria.adobe.com` e `llms.txt` de 40 KB [LIDO `ai.md`].
- **Use:** como consulta de padrões de a11y (Table, GridList, DatePicker, Form com validação nativa) e, em projeto novo, como alternativa ao Base UI. **Não use:** junto com Base UI no mesmo design system.

### 2.3 Ark UI e Park UI (`chakra-ui/ark`, `chakra-ui/park-ui`)
- **Ark UI:** primitivas sem estilo para React, Solid, Vue e Svelte, sobre as máquinas de estado do Zag.js; `@ark-ui/react` 5.39.3 com 66 componentes; MIT; React ≥ 18 [MEDIDO]. `llms.txt` por framework (`llms-react.txt`) e um MCP por framework [LIDO].
- **Park UI:** estilos para o Ark escritos em **Panda CSS** (202 arquivos importam `styled-system`), CLI `@park-ui/cli` 1.0.1, para React, Solid e Vue [MEDIDO]. Sem `llms.txt` (404); último commit na `main` em 2026-02-21 [MEDIDO].
- **Diretório:** nenhum dos dois; existe `@ark-cn`, de terceiros (shadcn sobre Ark, 76 itens, 98,8) [MEDIDO].
- **Movimento:** nenhuma ocorrência de reduced-motion no código React do Ark (fica no CSS) [MEDIDO].
- **Use:** quando o time trabalha com mais de um framework (React + Vue, por exemplo). **Não use:** com Tailwind + Base UI (o Panda seria um segundo sistema de estilo).

### 2.4 HeroUI v3 (ex-NextUI)
- **O que é:** biblioteca **já estilizada** para React (e React Native) sobre React Aria + Tailwind 4; v3.2.6; o CSS vem num pacote à parte, `@heroui/styles` (94 arquivos CSS com classes próprias) [MEDIDO].
- **Licença:** o `LICENSE` do repositório é Apache-2.0 (as notas da v3.0.3 registram a troca), mas o `package.json` de `@heroui/react` ainda diz "MIT" [MEDIDO; divergência — vale o `LICENSE`].
- **Distribuição:** npm (dependência de runtime: o código não é copiado); fora do diretório shadcn [MEDIDO].
- **Compatibilidade:** peer React ≥ 19, Tailwind ≥ 4, RAC ^1.21 [MEDIDO].
- **A11y e movimento:** React Aria por baixo; **53 de 94 CSS tratam reduced-motion**, e o atributo `data-reduce-motion` tem prioridade sobre a media query [MEDIDO `variants/index.css`]; 14 arquivos com `style={` [MEDIDO].
- **Agentes:** `llms.txt` (82 KB); MCP de documentação, somente leitura e sem conta; `/.well-known/mcp`; skills `heroui-react`, `heroui-native` e `heroui-migration` no repositório [LIDO + MEDIDO].
- **Use:** em app novo que prefere uma lib versionada a copiar código. **Não use:** num produto já em Base UI (troca a primitiva e o modelo de distribuição).

### 2.5 Tremor (Tremor Raw, `tremorlabs/tremor`)
- **O que é:** 35+ componentes de dashboard para copiar: AreaChart, BarChart, DonutChart, SparkChart, BarList, CategoryBar, Tracker, ProgressCircle, DatePicker etc.; Tailwind + Radix + Recharts [LIDO README; MEDIDO lista].
- **Licença e preço:** Apache-2.0, grátis [LIDO].
- **Compatibilidade:** **React 18.3.1, Recharts 2.15, Tailwind 4.1**; **último commit em 2025-10-10**, um ano parado [MEDIDO]. O `chart` do shadcn já usa Recharts 3 (doc 16 §1.8). A compra do Tremor pela Vercel em 2025 explicaria a parada [NÃO CONFIRMADO neste estudo].
- **A11y e CSP** [MEDIDO; 40 arquivos]: 13 com `'use client'`, 0 com reduced-motion, 9 com `style={`. BarList, ProgressBar e CategoryBar desenham a barra com `style={{ width: … }}` (`BarList.tsx:100`), o que a CSP sem `'unsafe-inline'` bloqueia no HTML do servidor. ProgressCircle (SVG) e Tracker não usam `style`.
- **Agentes:** sem `llms.txt` (404); fora do diretório [MEDIDO].
- **Use:** como **catálogo de padrões de dashboard**: lista de barras, barra de categorias, *tracker* de disponibilidade, *sparkline*. **Não use:** instalado hoje (parado, React 18, `style` inline).

### 2.6 coss ui (ex-Origin UI, `cosscom/ui`)
- **O que é:** design system oficial do Cal.com, sucessor do Origin UI após a aquisição: **56 componentes sobre Base UI** e **529 "particles"** (exemplos de uso: 40 de botão, 28 de input-group, 24 de select, 22 de group, 18 de field) [MEDIDO].
- **Licença:** o repositório é **AGPL-3.0**; `apps/ui` (de onde sai o registry) e `apps/origin` (Origin UI legado) são **MIT** [LIDO `LICENSING.md`]. O pacote interno `packages/ui` fica sob AGPL: copie pelo registry, nunca de `packages/ui`.
- **Como chega:** `npx shadcn add @coss/<nome>` (`https://coss.com/ui/r/{name}.json`; 606 itens; 96,5) [MEDIDO]. Há guia de migração de shadcn/Radix para coss [LIDO].
- **Compatibilidade:** **Base UI 1.9.0 (a mesma de um produto real estudado)**, Next 16.4.1, React 19.2.6, Tailwind 4.1, Motion 14, TanStack Table 9 [MEDIDO `apps/ui/package.json`].
- **A11y e CSP** [MEDIDO]: nos 56 componentes, 49 com `'use client'`, 4 com reduced-motion, 6 com `style={`. O `input-group` tem 107 linhas, nenhum `style` e um `onClick` de conveniência (dar foco ao input); `frame` e `empty` não têm `'use client'`. O item `input-group` do registry depende só de `@coss/input` e `@coss/textarea`, sem pacote npm.
- **Agentes:** `llms.txt` (8 KB); skills `coss` e `coss-particles` em `apps/ui/skills`; `AGENTS.md` com as regras de particles [MEDIDO].
- **Fortes:** mesma primitiva e mesma versão de um produto real estudado; padrões de formulário densos prontos (input-group, group, frame, field).
- **Riscos:** licença mista (cuidado ao copiar do GitHub); o rumo depende do Cal.com [INFERÊNCIA]; existe um segundo repositório novo, `cosscom/coss` (AGPL, 4 estrelas), além do `cosscom/ui` (10,7 mil) [MEDIDO].
- **Use:** como **fonte de padrões e de itens pontuais para um design system em Base UI**. **Não use:** instalando em massa por cima de componentes já adaptados.

### 2.7 Kibo UI (`shadcnblocks/kibo`)
- **O que é:** registry de componentes compostos para shadcn: gantt, kanban, calendar, table, editor, color-picker, dropzone, contribution-graph, status, pill, relative-time, ticker, qr-code… (40 pacotes) [MEDIDO].
- **Licença:** MIT ("Free and open source, forever") [LIDO].
- **Como chega:** `@kibo-ui` (41 itens; 96,2) [MEDIDO].
- **Compatibilidade:** base **Radix** (46 arquivos), Recharts (71), dnd-kit, TanStack [MEDIDO].
- **A11y e CSP** [MEDIDO]: 1.203 arquivos, 1 com reduced-motion, 27 com `style={`; o item `gantt` tem 1.470 linhas e 19 `style={`, com dependências jotai, dnd-kit e lodash.throttle.
- **Riscos:** sem commit desde 2026-05-04 [MEDIDO]; primitiva diferente da do produto estudado.
- **Use:** em protótipo de tela rica (kanban, gantt) em app que já depende de JS. **Não use:** em produto Base UI sem JS.

### 2.8 Animate UI (`imskyleen/animate-ui`)
- **O que é:** a v2 são "primitivas animadas drop-in" para Base UI, Radix e React Aria, com a mesma API, num pacote de runtime (`@animate-ui/react` 2.2.1), mais um CLI (`npx @animate-ui/cli animate all`) que troca os imports dos seus componentes shadcn; também tem fundos, botões e ícones animados [LIDO README/`llms.txt`; MEDIDO `package.json`].
- **Licença:** **MIT + Commons Clause** (o GitHub mostra NOASSERTION) [LIDO `LICENSE.md`]. Mesma regra do React Bits (doc 16 §2.1): usar pode; redistribuir ou vender não.
- **Como chega:** `@animate-ui` (790 itens; **99,0**, a maior nota entre os candidatos) [MEDIDO].
- **A11y e movimento** [MEDIDO]: nas primitivas, 88 de 174 arquivos citam reduced-motion e 89 importam Motion (Base UI 20/54, Radix 18/47, Aria 13/20); no registry v2, 21 de 1.592 arquivos.
- **Agentes:** `llms.txt` (21,5 KB) e skills próprias [LIDO].
- **Riscos:** Motion vira dependência de runtime de todas as primitivas; Commons Clause; "animar tudo" contraria a regra de só animar estados na área logada.
- **Use:** em produto de consumo em que movimento é marca. **Não use:** em área logada.

### 2.9 Motion Primitives (`ibelick/motion-primitives`)
- **O que é:** 33 componentes feitos com Motion (text effect, animated group, carousel, dialog, morphing, magnetic, spotlight, transition panel…), MIT, ainda "beta"; existe um Pro em `pro.motion-primitives.com`, sem preço publicado [LIDO / NÃO CONFIRMADO].
- **Como chega:** `@motion-primitives` (`/c/{name}.json`; 98,7) [MEDIDO].
- **Compatibilidade:** os componentes usam `motion/react`; o app do site está em Next 15, React 18 e Motion 11 [MEDIDO]; React 19 [NÃO TESTADO].
- **A11y e movimento** [MEDIDO; repositório e registry batem]: **0 de 33 tratam reduced-motion** no próprio arquivo; 20 de 33 com `style={`; 10 de 33 com aria.
- **Agentes:** sem `llms.txt` (404) [MEDIDO].
- **Use:** só dentro de `<MotionConfig reducedMotion="user">` [INFERÊNCIA]. **Não use:** em área logada.

### 2.10 ReUI (`keenthemes/reui`)
- **O que é:** registry shadcn com 27 primitivas próprias — **data-grid** (TanStack Table + dnd + virtualização, paginação, seleção de células, visibilidade de colunas, i18n), **filters** (filtros em "chips" com operadores, builder, datas, rascunho), stepper, timeline, tree, kanban, sortable, scrollspy, number-field, phone-input, date-selector, time-picker, event-calendar, gantt… —, 1.264 exemplos grátis e 669 blocos Pro, cada item em **Base UI e Radix** [LIDO `llms.txt`; MEDIDO pastas].
- **Licença e preço:** MIT na parte grátis, com uso comercial ilimitado; Pro US$ 249 e Ultimate 499, pagamento único; redistribuir código Pro exige licença OEM [LIDO `/pricing`].
- **Como chega:** `@reui`, com URL `https://reui.io/r/{style}/{name}.json`; o `{style}` vem do `components.json` (`base-nova` responde 200) [MEDIDO].
- **Compatibilidade:** repositório em Base UI **1.5.0**, Next 16.3.8, React 19.2.7, Tailwind 4.3, Recharts 3.8, TanStack Table 9 e nuqs [MEDIDO].
- **A11y, CSP e peso** [MEDIDO]: o item `data-grid` tem 12 arquivos, **11.548 linhas**, 24 `style={` e 8 pacotes npm; `filters` tem 14 arquivos e 10.165 linhas; em `registry-reui` (2.704 arquivos) há 24 com reduced-motion e 123 com `style={`.
- **Agentes:** `llms.txt` (43 KB) + `llms-full.txt`; MCP hospedado `https://mcp.reui.io` (HTTP): grátis com 100 requisições/dia, ilimitado no Pro/Ultimate [LIDO].
- **Use:** em telas internas que já exigem JS e precisam de grade editável ou filtros avançados; para ler padrões (operadores de filtro, i18n de grade). **Não use:** em telas que precisam funcionar sem JS.

### 2.11 Comparação (fora da contagem): Dice UI (`sadmann7/diceui`)
- MIT; 75 componentes em Base UI e Radix (data-table, kanban, mask-input, tags-input, stepper, action-bar, file-upload…) [MEDIDO]. No diretório, `@diceui` 88,8 *degraded* porque **as duas últimas verificações de instalação (`--dry-run`) falharam**, um problema real [MEDIDO].
- O `data-table` (19 arquivos, 4.864 linhas, 5 `style={`, deps `@tanstack/react-table`, `nuqs`, `zod`) guarda **página, itens por página, ordenação e filtros na URL** com `nuqs`; com `shallow: false`, a mudança refaz a busca no servidor [LIDO `bases/base/hooks/use-data-table.ts`; MEDIDO via JSON do registry]. É o mesmo contrato "estado na URL" que um produto real usa sem JS.

---

## 3. Padrões transversais [INFERÊNCIA, salvo marca]
1. **O registry do shadcn virou o canal padrão:** 12 dos 20 itens instalam por `shadcn add` (Aceternity, Tailark, Cult UI, shadcnblocks, shadcn/studio, 21st.dev, React Aria, coss, Kibo, Animate UI, Motion Primitives, ReUI) [MEDIDO no diretório e nas docs]. As exceções são bibliotecas npm (Base UI, Ark, HeroUI), ZIP (Tailwind Plus), CLI próprio (Untitled UI), Panda (Park), cópia manual (Tremor) e geradores (v0, Lovable, Bolt).
2. **Três modelos de MCP:** (a) o MCP do shadcn + registry declarado no `components.json` (Aceternity, Tailark, Cult, shadcnblocks, Kibo, Animate UI, Motion Primitives, coss); (b) MCP hospedado com conta ou chave, que também é catálogo e cobrança (21st.dev, Untitled UI, ReUI, shadcn/studio, v0, Lovable); (c) MCP de documentação, local ou somente leitura (React Aria, HeroUI, Ark). Para um design system próprio, o modelo (a) basta.
3. **Paywall dentro do registry:** os itens pagos aparecem na busca e respondem 401; o diretório conta isso como falha de validação e a nota cai para *degraded* (§4).
4. **Quatro armadilhas de licença:** Commons Clause (React Bits, Animate UI); repositório AGPL com subpastas MIT (coss); `LICENSE` divergente do `package.json` (HeroUI); licenças pagas que proíbem redistribuir a fonte (Tailwind Plus, Untitled UI PRO, shadcnblocks, ReUI Pro sem OEM, Aceternity Pro).
5. **Reduced-motion continua sendo o ponto fraco das bibliotecas de efeito:** Motion Primitives 0/33, Aceternity 2/40, Cult UI 1/30, Tremor 0/40 [MEDIDO]. Os melhores: React Bits 201/218 (doc 16), HeroUI 53/94 CSS e Animate UI, cerca de metade das primitivas. Regra prática: CSS global de reduce + `MotionConfig reducedMotion="user"`.
6. **CSP:** `style={…}` aparece em quase tudo que anima ou mede (posição de popover, largura de barra), e as primitivas escondem inputs com `style` inline. Para CSP estrita, sobram três saídas: controles nativos, SVG com atributos (`width`, `x`, `viewBox`, que não são `style`) e `CSPProvider` com nonce para os `<style>` injetados.
7. **Geradores (v0, Lovable, Bolt) já importam o seu design system** (skill, import, sync), mas os planos baratos usam seus dados para treino (Lovable Free/Pro desde 2026-09-09; v0 sem opt-out abaixo do Business) [LIDO].
8. **As "grades de dados" de registry ficaram enormes** (ReUI 11,5 mil linhas, Dice UI 4,9 mil) [MEDIDO]. Para listas paginadas, renderizar no servidor com links continua muito mais leve.

## 4. Erratas e confirmações (2026-10-23)
- **Doc 16 §1.7/§1.11 e tópico 34 (armadilha "registry *degraded*"):** o alerta continua valendo, mas a causa medida em Aceternity, Tailark e shadcnblocks é **paywall**: os itens pagos respondem HTTP 401 (14/14, 19/24 e 21/24 nas amostras) e o diretório conta isso como `item_validation_failures`. Já o Dice UI está *degraded* por `dry_run_failures`, um problema real de instalação. Leia o `health.statusReason` antes de concluir. Notas do dia: Aceternity 83,7 (doc 16: 83,8) e Tailark 74,1 (74,2).
- **Doc 15 §1.8 (Aceternity "segue a mesma linha, mais pesada" [NÃO CONFIRMADO]):** confirmado na amostra: 33 de 40 componentes grátis importam Motion, 2 de 40 usam three + R3F e só 2 de 40 tratam reduced-motion [MEDIDO].
- **Doc 05 (links do 21st.dev):** o componente "interactive-grid" está sob `@deleted_reactbits` (conta removida; a página ainda respondia 200 em 2026-10-23). Links de autores do 21st podem sumir; prefira o original (React Bits) [MEDIDO].
- **Doc 16 §1.7 (`@kibo-ui`, 41 itens):** o número está certo; acréscimo: o repositório mudou para `shadcnblocks/kibo` e não recebe commit desde 2026-05-04 [MEDIDO].
- **Origin UI "MIT":** só vale para `apps/origin` e `apps/ui` do `cosscom/ui`; o resto do repositório é AGPL-3.0. Nenhum doc da base dizia o contrário; fica registrado para evitar o erro.

## 5. Fontes (acessadas em 2026-10-23)
- **Diretório:** `https://ui.shadcn.com/r/registries.json` (493 entradas, com `health`); índices `r/registry.json` de Aceternity (`/registry/registry.json`), Tailark, shadcnblocks, Cult UI e Motion Primitives (`/c/registry.json`); itens via curl: `coss.com/ui/r/input-group.json`, `reui.io/r/base-nova/{data-grid,filters}.json`, `diceui.com/r/base-nova/data-table.json`, `kibo-ui.com/r/gantt.json`.
- **Sites (`llms.txt` e páginas):** ui.aceternity.com (`/llms.txt`, `/llms-full.txt`); tailark.com (`/pricing`); cult-ui.com (`/`, `/llms.txt`, `/llms-full.txt`); shadcnblocks.com (`/pricing`); shadcnstudio.com (`/llms.txt`, `/pricing`); 21st.dev (`/llms.txt`, `/pricing.md`, `/mcp.md`); tailwindcss.com/plus (busca) e catalyst.tailwindui.com/docs; untitledui.com/react (`/llms.txt`, `/AGENT.md`, `/integrations/mcp.md`); v0.app/docs/llms.txt (seções MCP, Design Systems 2.0, Pricing); lovable.dev/llms.txt e docs.lovable.dev (`/llms.txt`, `design-templates.md`, `data-opt-out.md`, `upgrade-to-tanstack-start.md`, `plans-and-credits.md`); support.bolt.new (`/llms.txt`, `/design-system.md`, `/reference/faq.md`); base-ui.com, react-aria.adobe.com (`/llms.txt`, `/ai.md`), ark-ui.com, heroui.com, coss.com/ui, animate-ui.com e reui.io (`/llms.txt`, `/pricing`); motion-primitives.com (`/`).
- **GitHub API** (licença, estrelas, último push, redirecionamentos `origin-space/originui` → `cosscom/ui`, `haydenbleasel/kibo` → `shadcnblocks/kibo`, `cschroeter/park-ui` → `chakra-ui/park-ui`).
- **Repositórios** (commits na tabela do topo): `base-ui/packages/react/src/{csp-provider,checkbox/root,select/root,utils/styles.tsx,drawer}`; `react-spectrum/packages/react-aria-components`, `starters/tailwind`; `ark-ui/packages/react`; `park-ui/{README.md,components/react,packages/cli}`; `heroui/packages/{react,styles}`, `skills/`; `tremor/{README.md,package.json,src/components/{BarList,CategoryBar,ProgressBar,Tracker,ProgressCircle,SparkChart}}`; `coss-ui/{LICENSING.md,README.md,apps/ui/{package.json,registry,AGENTS.md,skills}}`; `kibo-ui/{README.md,license.md,packages}`; `animate-ui/{LICENSE.md,README.md,packages/react}`; `motion-primitives/{README.md,LICENCE.md,components/core}`; `reui/{package.json,LICENSE.md,registry-reui/bases/base/reui/{data-grid,filters}}`; `diceui/docs/registry/bases/base/{ui,hooks/use-data-table.ts}`; `untitledui-react/{package.json,components}`; `shadcn-ui/apps/v4/registry/bases/base/ui/{input-group,button-group,item,kbd,field,empty,spinner,native-select}.tsx`.
- **Estudo de caso num produto real** (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3).

---

## 6. Lições gerais para uma biblioteca de UI em área logada sem JS obrigatório (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico; saíram o contexto lido no código dele (nomes de pacote, componentes e arquivos internos, cores da marca) e as referências ao documento de sistema de design dele. Ficam as recomendações [INFERÊNCIA, com a evidência indicada], válidas para um produto com este perfil: Next 16 + React 19 + Tailwind 4, shadcn com Base UI, tokens em 3 camadas, **formulários POST em HTML puro e navegação por links sem JavaScript**, **CSP sem `'unsafe-inline'`** (nada de atributo `style`, nem `next/image`), tabela e paginação por links e filtros, ordenação e paginação na URL. Antes/depois no MD de execução da frente F.

### P1 — Instalar do próprio `@shadcn` os 4 componentes "de layout" que costumam faltar (alto valor, risco baixo)
- **O quê:** `input-group`, `button-group`, `item` e `kbd`. Na base Base UI, nenhum dos quatro escreve `style`; `button-group`, `item` e `kbd` não têm `'use client'`; o `input-group` só tem um `onClick` de conveniência (dar foco ao input ao clicar no adorno) e funciona sem JS [MEDIDO `shadcn-ui/apps/v4/registry/bases/base/ui/*.tsx`].
- **Onde na área logada:** busca com ícone + botão "Filtrar" dentro do `<form method="get">` (input-group); campos com prefixo/sufixo — "R$", "%", CNPJ, telefone, domínio de link (input-group); ações de linha "Ver · Editar · Bloquear" e "Aprovar · Rejeitar" agrupadas (button-group, com confirmação dentro); filas "Pede ação agora" e listas de pendências/documentos (item = ícone + título + descrição + ação, que pode ser `<a>` inteiro); atalhos de ajuda (kbd).
- **Como:** `npx shadcn@4.22.1 add input-group button-group item kbd -c packages/ui -p src/components --dry-run`, depois sem `--dry-run`; reaplicar as adaptações de sempre (`ring-ring/50` → `ring-ring`; `text-primary` em link → `text-link`); botão primário dentro do grupo continua no estilo do primário, e só um por tela. Para vários exemplos de uso prontos, as *particles* do coss (28 de input-group, 22 de group) servem de catálogo (P6).

### P2 — Filtros no celular sem JS: `<details>` + chips de filtros ativos como links
- **Padrão observado:** ReUI (`filters`) e Dice UI (`data-table`) mostram os filtros ativos como **chips** removíveis e um "limpar tudo"; ambos exigem JS (10.165 e 4.864 linhas) [MEDIDO].
- **Versão sem JS:** (1) no celular, o formulário de filtros fica num `<details>` com `<summary>` "Filtros (N ativos)", que o servidor renderiza com `open` quando há filtro aplicado ou erro de validação (o mesmo `<details>` serve de menu móvel sem JS). (2) Acima da tabela, cada filtro ativo vira um **chip-link** (`Badge` + `<a href>`) cuja URL é a atual **sem** aquele parâmetro, mais o link "Limpar filtros". (3) No desktop, o formulário fica sempre visível (o `<summary>` some via classe só em telas largas) [INFERÊNCIA; testar no WebKit].
- **Por quê:** filtrar e desfazer em 1 toque, compartilhável, com botão voltar funcionando — o mesmo ganho do componente com JS, por uma fração do peso.

### P3 — Fixar agora o "contrato de URL" das tabelas
- O `use-data-table` do Dice UI (nuqs) usa `page`, `perPage`, `sort` (JSON `[{id, desc}]`) e um parâmetro por filtro; com `shallow: false`, refaz a busca no servidor [LIDO]. Se o produto já guarda o estado na URL, **padronizar os nomes num helper único** (ler/gerar `searchParams` na tabela e na paginação por links) deixa uma futura tabela com JS (TanStack Table v9 + nuqs, como no coss/ReUI/Dice UI) ler as **mesmas URLs**, sem migração e sem quebrar links salvos [INFERÊNCIA].
- Recursos do data-grid do ReUI que cabem sem JS: **visibilidade de colunas** (um `<details>` com checkboxes nativos num `form` GET, parâmetro `cols`) e **itens por página** (`<select>` nativo + botão). Seleção de células, arrastar colunas e virtualização ficam de fora.

### P4 — Dashboards: padrões do Tremor, código próprio em SVG/`<meter>` (sem `style`)
- **Padrões que valem** [LIDO Tremor]: *BarList* (ranking com barra proporcional), *CategoryBar* (composição), *Tracker* (faixa de status por dia), *ProgressCircle* (meta do mês), *SparkChart* (tendência ao lado do KPI).
- **Não instalar o Tremor:** parado desde 2025-10, React 18, Recharts 2, e BarList/ProgressBar/CategoryBar desenham a barra com `style={{width}}` [MEDIDO] — bloqueado pela CSP.
- **Implementação sugerida:** Server Components que geram **SVG com atributos** (`<rect width="62%">`, `viewBox`, `<title>` para o rótulo acessível), ou os elementos nativos `<meter>`/`<progress>`, que guardam o valor no HTML; **número sempre em texto ao lado**; cores `--chart-1..5`. Nada disso precisa de JS, e o HTML já chega pronto. Gráficos interativos (tooltip, zoom) só em telas que já exigem JS, com o `chart` do shadcn (Recharts 3).
- **Para conhecer depois:** `@dashboardblocks` (KPIs, funis, heatmaps para Base UI; 98,8 no diretório) — não estudado aqui; revisar com `--view` antes de qualquer adoção.

### P5 — CSP: `CSPProvider` do Base UI e uma verificação automática de `style=`
- Envolver as telas que usam componentes Base UI com `<CSPProvider nonce={nonce}>`, pegando o nonce que o middleware/proxy já gera: isso cobre os `<style>` que `ScrollArea` e `Select` injetam [LIDO `CSPProvider.tsx`]. Alternativa: `disableStyleElements` + a regra `.base-ui-disable-scrollbar` copiada para o tema [LIDO `utils/styles.tsx`].
- O nonce **não** resolve atributo `style`: Checkbox, Radio, Switch, Select, Slider, NumberField e OTPField do Base UI escondem o input nativo com `style` inline, e Progress e Meter também aplicam `visuallyHidden` inline [LIDO `CheckboxRoot.tsx:208`; MEDIDO por grep]. Isso é o argumento para usar controles nativos na área logada em vez de trocar por versões Base UI.
- Acrescentar ao e2e uma checagem simples: buscar no HTML de produção das telas logadas por ` style="` e falhar se achar. Barra regressões trazidas por item novo de registry (coss tem 6/56 componentes com `style={`, ReUI 123/2.704, Kibo 27/1.203) [MEDIDO].

### P6 — Registries a declarar no `components.json` do pacote de UI (e na chave `"registries"` do `package.json` da raiz, para o MCP)
```json
"registries": {
  "@react-bits": "https://reactbits.dev/r/{name}.json",
  "@coss": "https://coss.com/ui/r/{name}.json",
  "@reui": "https://reui.io/r/{style}/{name}.json"
}
```
- **`@coss` — adicionar:** mesma primitiva e mesma versão (Base UI 1.9.0), Tailwind 4, Next 16; MIT na parte que o registry serve; 96,5 no diretório; 529 exemplos para consulta [MEDIDO]. Uso: buscar padrões pelo MCP (`registries: ["@shadcn", "@coss"]`) e instalar item a item com `--view`/`--dry-run`; nunca por cima de componente já adaptado.
- **`@reui` — adicionar (só para telas com JS e para consulta):** MIT na parte grátis, bases Base UI e Radix, 98,4 no diretório; o `{style}` resolve para `base-nova` [MEDIDO]. Atenção: o repositório fixa Base UI 1.5.0, então confira o diff de dependências antes de gravar.
- **Não adicionar:** `@aceternity`, `@tailark`, `@shadcnblocks` (pagos/*degraded*, foco em marketing); `@animate-ui` (Commons Clause; anima primitivas da área logada); `@motion-primitives` (0/33 reduced-motion); `@cult-ui` (efeitos; disponibilidade 0,757); `@kibo-ui` (Radix, parado); `@react-aria` (outra primitiva); `@diceui` (*degraded* por falha real de instalação). Esses podem ser usados pontualmente pelo `add` com namespace do diretório, sem declarar.
- Manter um único MCP (o do shadcn, com versão fixa); os MCPs hospedados de ReUI, 21st.dev e Untitled UI não acrescentam nada que justifique conta e chave [INFERÊNCIA].

### P7 — Estados vazios por motivo
- Os kits estudados (Untitled UI, blocos "Empty States" pagos da Aceternity, o `empty` do coss, que não tem `'use client'`) separam o vazio **por causa** [LIDO catálogos]. Sugestão: 3 variantes com textos e ações diferentes — *ainda não há dados* (ação: criar/indicar), *filtro sem resultado* (ação: link "Limpar filtros", ligado ao P2) e *sem permissão/indisponível* (ação: contato/suporte). Cada uma com ícone linear, título, o porquê e uma ação em link.

### P8 — Movimento: nada novo na área logada
- Na área logada, movimento só para estados. Para páginas públicas e de campanha, o React Bits (já declarado) basta; se algum dia entrar Aceternity, Motion Primitives ou Cult UI, envolver em `MotionConfig reducedMotion="user"` e conferir `style` contra a CSP, porque eles quase não tratam reduced-motion (2/40, 0/33, 1/30) [MEDIDO].

### P9 — Geradores (v0, Lovable, Bolt) e marketplaces: só fora do código do produto
- Não colar código, telas nem dados do produto no v0 Free/Plus nem no Lovable Free/Pro (o primeiro não tem opt-out abaixo do Business; o segundo usa os dados para treino desde 2026-09-09) [LIDO]. Se usar, só para mockup de página pública, em plano com opt-out, e tratando a saída como rascunho: nenhum deles respeita sem-JS nem CSP, e o Lovable nem usa Next [LIDO/INFERÊNCIA].
- 21st.dev, Tailwind Plus, Untitled UI e shadcn/studio servem como **referência visual**; não comprar licença se as telas já existem e a primitiva de vários deles é outra.

### P10 — Regras de licença para o pacote de UI interno
- Continuar **privado** (pacote interno do monorepo). Não copiar para dentro dele código de React Bits ou Animate UI (Commons Clause), nem de Tailwind Plus, Untitled UI PRO, shadcnblocks, ReUI Pro ou Aceternity Pro (licenças pagas que proíbem redistribuir a fonte) [LIDO]. Do coss, só o que vem pelo registry (`apps/ui`, MIT), nunca de `packages/ui` (AGPL) [LIDO `LICENSING.md`]. Registrar no README do pacote a origem e a licença de cada item instalado de terceiro.

**Ordem sugerida:** P1 → P2 → P3 (mesma frente: telas de lista) → P5 (proteção contra regressão) → P4 (painel) → P6 (registries, quando houver busca pelo MCP) → P7. P8–P10 são regras, não tarefas.

Conceitos que generalizam estas lições: [46 — sistema de design](../../03_conhecimento/design/conceitos/46-sistema-de-design.md), [32 — busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md), [23 — dados densos](../../03_conhecimento/design/conceitos/23-dados-densos.md), [38 — melhoria progressiva](../../03_conhecimento/design/conceitos/38-melhoria-progressiva.md), [42 — segurança e terceiros](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md), [29 — estados e retorno](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Elementos de forma: ponto, linha, plano](../../03_conhecimento/design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Cor](../../03_conhecimento/design/conceitos/02-cor.md) — Design gráfico
- [Alinhamento](../../03_conhecimento/design/conceitos/06-alinhamento.md) — Design gráfico
- [Grid e sistemas de organização](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Dados densos: tabelas, gráficos e painéis](../../03_conhecimento/design/conceitos/23-dados-densos.md) — Layout e composição de página
- [Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md) — Qualidade e performance de front-end
- [Sistema de design: do brandbook aos tokens](../../03_conhecimento/design/conceitos/46-sistema-de-design.md) — Branding
<!-- indice:fim -->

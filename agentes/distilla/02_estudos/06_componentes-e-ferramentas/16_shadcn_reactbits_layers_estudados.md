# 16 — shadcn/ui, React Bits e Layers (GetLayers) estudados

> Estudo de 2026-10-23. Lido em sites e docs oficiais, código clonado em `05_terceiros/repos_ref/` (clones rasos) e um teste de instalação num diretório temporário fora desta pasta (§5). Complementa o doc 08 §4 (React Bits, que estava desatualizado: ver §6) e o doc 15 §1.3/§1.7/§1.8 (templates shadcn e Magic UI). O guia prático é o [tópico 34](../../03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md).
>
> Marcas: **[LIDO]** = lido no código ou na doc oficial (com arquivo); **[MEDIDO]** = rodado/contado por mim nesta data; **[ESTIMADO]** = ordem de grandeza; **[NÃO CONFIRMADO]** = não verifiquei; **[INFERÊNCIA]** = conclusão minha.

| Clone | Commit | Data do commit | Licença |
|---|---|---|---|
| `05_terceiros/repos_ref/shadcn-ui` (sparse: docs, `packages/`, `registry/bases`, `registry/styles`) | `3d98900` | 2026-10-22 | MIT |
| `05_terceiros/repos_ref/react-bits` (atualizado; o clone do doc 08 era `e1bbb69`, 2026-09-30) | `e12c221` | 2026-10-19 | MIT + Commons Clause |
| `05_terceiros/repos_ref/getlayers-next16-claude-starter` | `4ce3ade` | 2026-10-14 | Unlicense (domínio público) |
| `05_terceiros/repos_ref/getlayers-ai-design-vault` | `f0cdc2b` | 2026-08-18 | Unlicense |
| `05_terceiros/repos_ref/getlayers-getlayers-plugin` | `a5224e2` | 2026-10-15 | sem arquivo de licença [LIDO] |

## 0. Resumo em uma tabela

| | shadcn/ui | React Bits | Layers (GetLayers) |
|---|---|---|---|
| **O que é** | Componentes de UI acessíveis **distribuídos como código-fonte** + CLI + protocolo de registry | ~218 componentes animados (fundos, texto, micro-interações) copiados para o projeto | Biblioteca paga de **prompts** que geram sites "cinematográficos" (templates, cenas 3D, gradientes, seções) |
| **Serve para** | base do design system: tokens, componentes, área logada, dashboards | 1-3 efeitos de marca numa landing | direção de arte e seções de marketing de alto impacto |
| **Como chega ao projeto** | `npx shadcn add <item>` grava arquivos em `components/ui` | `npx shadcn add @react-bits/<Nome>-TS-TW` (ou jsrepo) | prompt colado no agente → HTML autocontido; plano Full Stack → fonte Next.js; MCP remoto |
| **Para agentes** | MCP local (`npx shadcn@latest mcp`, 7 tools), skill `npx skills add shadcn/ui`, `llms.txt` | usa o MCP do shadcn (registry `@react-bits`), `llms.txt` | MCP HTTP `https://mcp.getlayers.ai/mcp` (17 tools, OAuth, **só no plano Full Stack**), plugin Claude Code |
| **Licença** | MIT | MIT + Commons Clause (uso comercial sim; revender/redistribuir os componentes não) | comercial, sem atribuição; prompts e biblioteca não podem ser redistribuídos; lei polonesa |
| **Custo** | grátis | grátis (Pro pago à parte) | US$ 99 / 129 / 169 vitalício; MCP e fonte só no de US$ 169 |
| **Next 16 + React 19.3 + Tailwind 4** | sim (CLI 4.22.1; ver §5) | sim (todos `'use client'`, variantes TW para Tailwind 4) | o starter público usa exatamente Next 16.3.7 + React 19.3.0 + Tailwind 4.3.3 |
| **Peso** | por componente; Base UI/Radix + `cn` + `tw-animate-css` | de 0 KB de lib (154 de 218) a GSAP/ogl/three | depende do layer; 3D/shader carregados depois [LIDO na doc, NÃO MEDIDO] |
| **Reduced-motion** | herdado das primitivas; `shadcn/tailwind.css` só trata `shimmer` | 201/218 componentes checam [MEDIDO por grep] | starter: `useMotionOff` + `skipAnimation` global; docs do produto não falam disso |

---

## 1. shadcn/ui

### 1.1 O que é
- "Open Code": você não instala uma biblioteca de componentes, você **copia o código** para `components/ui/*` e passa a ser dono dele. O pacote `shadcn` (CLI 4.22.1 em `packages/shadcn/package.json`) só resolve, transforma e grava arquivos [LIDO].
- Desde 2026-07-02 a **primitiva padrão é Base UI** (`@base-ui/react`); Radix continua suportado (`init -b radix`) e React Aria virou terceira base em 2026-07-17 (`init -b aria`) [LIDO `content/docs/changelog/2026-07-base-ui-default.mdx`, `2026-07-react-aria.mdx`]. "Você não precisa migrar" projetos Radix.
- **Estilos** (geometria, espaçamento, densidade; não só cor): Vega, Nova (padrão do `init -d`), Maia, Lyra, Mira, Luma (macia, arejada, 2026-03), Sera (editorial, cantos retos, títulos em caixa alta, 2026-04) e Rhea (Luma compacta para produto, 2026-05) [LIDO changelog]. O Rhea existe porque mexer em `--spacing` mudaria o significado de `p-2`/`w-4` no app inteiro; em vez disso, o estilo muda os tamanhos dos componentes [LIDO `2026-05-rhea.mdx`]. Boa regra também para design system próprio.
- **Preset** = código curto que empacota estilo, cor-base, tema, cor de gráfico, biblioteca de ícones, fontes, raio, cor/acento de menu. Ex.: `preset decode` mostra `style mira, baseColor mauve, chartColor amber, iconLibrary hugeicons, font inter, fontHeading oxanium, radius large` [LIDO `2026-04-preset-commands.mdx`]. Monta-se em `ui.shadcn.com/create`.

### 1.2 Como funciona por dentro
1. `components.json` (raiz do app) diz: estilo, `tailwind.css` (arquivo de CSS global), `baseColor`, `cssVariables`, `rsc`, `tsx`, `aliases` (`@/components`, `@/components/ui`, `@/lib/utils`, `@/hooks`), `iconLibrary`, `rtl`, `registries` [LIDO `components-json.mdx`].
2. Cada item de registry é um JSON (`registry-item.json`) com `type`, `files[]` (conteúdo inline), `dependencies` (npm), `registryDependencies` (outros itens, inclusive de outro registry por URL ou `@ns/item`), `cssVars` (`theme`/`light`/`dark`), `css` (regras arbitrárias, `@layer`, `@utility`), `font` e, para `registry:base`, `config` [LIDO `registry/registry-item-json.mdx`].
3. O CLI baixa o item e seus dependentes, **transforma** o código para o projeto (aliases, biblioteca de ícones, `"use client"` conforme `rsc`, mapa de classes do estilo: `src/styles/transform-style-map.ts`), mescla CSS vars no `globals.css`, instala npm deps e grava [LIDO `packages/shadcn/src/`].
4. `init` adiciona `@import "shadcn/tailwind.css"` ao CSS global: variantes `data-open:`/`data-closed:`, keyframes do accordion, `no-scrollbar`, `shimmer`. Isso torna `shadcn` uma **dependência de runtime de CSS**; `npx shadcn eject` (irreversível) embute esse CSS e remove a dependência [LIDO `cli.mdx#eject`].
5. Utilitário `cn`: desde 2026-09 há o pacote `cn` (substitui `clsx` + `tailwind-merge`, só Tailwind v4); `npx shadcn migrate cn` reescreve os imports [LIDO `cli.mdx#migrate-cn`].

Tipos de item: `registry:base` ("design system inteiro"), `registry:style`, `registry:theme`, `registry:ui`, `registry:component`, `registry:block`, `registry:page`, `registry:lib`, `registry:hook`, `registry:font` (provider **só `google`** hoje), `registry:file`, `registry:item` [LIDO]. **Para marca própria**, o item certo é `registry:base` (ou `registry:style` que estende o shadcn): um `init` com ele já instala deps, fontes, CSS vars claro/escuro e blocos [LIDO `registry/examples.mdx#registry:base`].

### 1.3 Tokens (o contrato que tudo segue)
- Pares semânticos `x` / `x-foreground`: `background`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `chart-1..5`, `sidebar-*`; `--radius` com escala derivada (`--radius-sm: calc(var(--radius)*.6)` … `--radius-4xl: *2.6`) [LIDO `theming.mdx`].
- Valores em **oklch completos** (`--primary: oklch(0.205 0 0)`), expostos ao Tailwind por `@theme inline { --color-primary: var(--primary); }`; escuro = mesmas variáveis sob `.dark` (`@custom-variant dark (&:is(.dark *))`). O formato antigo "canais HSL sem `hsl()`" (Tailwind 3, visto no site estudado A no doc 02) é legado [LIDO `tailwind-v4.mdx`].
- Token novo = definir em `:root` e `.dark` + ligar em `@theme inline` (ex.: `--warning`) [LIDO].
- `cssVariables:false` gera classes literais (`bg-zinc-950`); é decisão de instalação, trocar exige reinstalar [LIDO]. Para design system de marca, mantenha `true`.

### 1.4 CLI v4 (2026-03-06; 4.22.1 em 2026-10)
| Comando | Para quê |
|---|---|
| `init` / `create` | configura projeto existente ou cria um (`-t next|vite|start|react-router|laravel|astro`, `-b base|radix|aria`, `-p <preset>`, `--monorepo`, `--rtl`, `--pointer`) |
| `add <itens>` | adiciona; `--dry-run`, `--diff [arquivo]`, `--view [arquivo]` mostram o que mudaria **sem gravar** (útil para revisar registry de terceiros e para atualizar primitivas) |
| `apply <preset> [--only theme|font]` | troca o design system de um projeto existente |
| `preset decode|resolve|url|open` | inspeciona/gera códigos de preset |
| `view`, `search` / `list` | inspeciona itens e busca em registries (`search @shadcn -q button`) |
| `docs <componente>` | documentação/API no terminal (`--base`, `--json`) |
| `info [--json]` | framework, Tailwind, aliases, base, ícones, componentes instalados |
| `build` | gera `public/r/*.json` a partir de `registry.json` (seu registry) |
| `migrate cn|icons|base-color|radix|rtl` | codemods |
| `eject` | embute `shadcn/tailwind.css` e remove a dependência |
[LIDO `content/docs/(root)/cli.mdx`]

### 1.5 MCP do shadcn (como funciona por dentro)
- Servidor **stdio local**: `npx shadcn@latest mcp`; setup automático `npx shadcn@latest mcp init --client claude|cursor|vscode|codex|opencode`. Claude Code lê `.mcp.json` na raiz do projeto [LIDO `mcp.mdx`].
- **7 tools** [LIDO `packages/shadcn/src/mcp/index.ts`]: `get_project_registries`, `list_items_in_registries`, `search_items_in_registries` (busca fuzzy), `view_items_in_registries` (arquivos completos), `get_item_examples_from_registries` (demos `*-demo`, `example-*`), `get_add_command_for_items`, `get_audit_checklist`.
- **O MCP não grava nada**: devolve o comando `npx shadcn add …` para o agente rodar no terminal, e um checklist final (imports nomeados vs default, `images.remotePatterns` do `next/image`, deps instaladas, lint, TypeScript, Playwright MCP) [LIDO]. Logo, as permissões de escrita continuam com o 06_agente/humano.
- Quando o agente **omite** `registries`, busca em todos os registries do `components.json` **menos o `@shadcn` embutido**, que tem de ser passado explicitamente (`registries: ['@shadcn']`) [LIDO `packages/registry/src/registry/search.ts:24-35`]. Os registries também são lidos da chave `"registries"` do `package.json`, mesclada com o `components.json` (que vence) [LIDO `registry/api.ts:208-236`]; isso permite ao MCP buscar a partir da raiz de um monorepo sem `components.json` ali.
- Registries do diretório oficial (`@react-bits`, `@magicui` etc.) instalam sem configuração no `add`, mas **só aparecem na busca do MCP se estiverem declarados** [LIDO + INFERÊNCIA].
- Registry privado: `"@acme": { "url": "...{name}.json", "headers": { "Authorization": "Bearer ${REGISTRY_TOKEN}" } }`, segredo em `.env.local` [LIDO]. GitHub privado: o CLI usa credenciais do `gh` ou `GH_TOKEN`/`GITHUB_TOKEN` (2026-08) [LIDO changelog].

### 1.6 Skill e `llms.txt`
- `npx skills add shadcn/ui` instala a skill no projeto; ela roda `shadcn info --json` a cada interação e impõe padrões (`FieldGroup` em formulários, `ToggleGroup` para opções, cores semânticas, API certa para a base escolhida) [LIDO `skills.mdx`]. O instalador `skills` é de terceiros (skills.sh) [NÃO CONFIRMADO o que mais ele grava; rode com `--dry-run`/leia antes].
- `https://ui.shadcn.com/llms.txt` lista docs, componentes e schemas (12 KB, baixado em 2026-10-23) [MEDIDO].

### 1.7 Registries e diretório
- **Diretório oficial**: `https://ui.shadcn.com/r/registries.json` tinha **493 registries** em 2026-10-23, cada um com nota de saúde (disponibilidade, correção, instalabilidade) [MEDIDO]. Exemplos: `@react-bits` (1274 itens, saúde 99), `@magicui` (250, 98,9), `@animate-ui` (790), `@motion-primitives` (33), `@kibo-ui` (41), `@aceternity` (300, *degraded* 83,8), `@tailark` (476, *degraded* 74,2). **Layers não está no diretório.** O próprio shadcn avisa: "Always review code on installation" [LIDO `directory.mdx`].
- **GitHub como registry** (2026-06): `registry.json` na raiz de um repo e `npx shadcn add usuario/repo/item`, sem servidor nem build; serve para componentes, tokens, `AGENTS.md`, `.claude/commands/*`, convenções [LIDO `registry/github.mdx`]. É o caminho mais barato para um design system de marca distribuído entre apps.
- `registry:base` com `extends: "none"` cria um design system que não herda nada do shadcn [LIDO].

### 1.8 Blocks, charts, data table e estados
- **Blocks** (grátis, MIT): `dashboard-01` (sidebar + cards + gráfico + tabela), `sidebar-01…`, `login-01…`, signup [LIDO no site 2026-10-23]. `npx shadcn add dashboard-01`.
- **Chart**: Recharts **v3**, sem wrapper (você usa os componentes do Recharts e só os auxiliares `ChartContainer`/`ChartTooltip`/`ChartLegend`); cores por `--chart-1..5`; `accessibilityLayer` liga navegação por teclado e leitura [LIDO `components/base/chart.mdx`].
- **Data Table**: guia (não componente) com **TanStack Table v9**, que é por *features* (`tableFeatures()`): o que você não declara fica fora do bundle, inclusive funções de filtro/ordenação [LIDO `components/base/data-table.mdx`]. Página em Server Component busca dados; tabela em Client Component.
- Estados: `Empty` (vazio), `Skeleton`, `Spinner`, `Progress`, `Alert`, `Sonner`/`Toast`; formulários: `Field`/`FieldGroup` + React Hook Form, TanStack Form, Formisch ou Server Actions do Next [LIDO `llms.txt`, `docs/forms/`].
- Componentes de IA (2026-10): "AI Elements" (chat, prompt-input, reasoning, tool, terminal...) em três bases [LIDO changelog]; fora do escopo deste estudo.

### 1.9 Compatibilidade com Next 16 + React 19.3 + Tailwind 4
- Docs: suporte completo a React 19 e Tailwind 4 "no `latest`"; a página "Next.js 15 + React 19" está marcada como possivelmente desatualizada; componentes sem `forwardRef`, com `data-slot` em toda primitiva; `toast` antigo trocado por `sonner`; estilo `default` descontinuado [LIDO `react-19.mdx`, `tailwind-v4.mdx`].
- O teste real (§5) criou Next 16.4.2 + React 19.3.0 + Tailwind 4 com Base UI, sem erro [MEDIDO].
- Monorepo: `init --monorepo` ou `-c packages/ui`; docs próprias em `monorepo.mdx` e `package-imports.mdx` (aliases por `package.json#imports`) [LIDO].

### 1.10 Acessibilidade
- Foco, ARIA, teclado e gerenciamento de overlay vêm das primitivas (Base UI/Radix/React Aria), que são o ponto forte do projeto [LIDO; comportamento em leitor de tela NÃO TESTADO].
- `@layer base { * { @apply border-border outline-ring/50 } }` dá anel de foco a tudo; o contraste é **seu**: os neutros padrão não foram auditados aqui [NÃO MEDIDO]. Ao trocar `--primary` pela cor da marca, confira `primary` × `primary-foreground` ≥ 4,5:1 (guia 16).
- Movimento: `shadcn/tailwind.css` só desliga o `shimmer` em `prefers-reduced-motion: reduce` (linhas 587 e 631) [LIDO]; entradas/saídas de overlay vêm de `tw-animate-css` (`animate-in`, `fade-in`, `zoom-in`) e o tratamento de reduce ali [NÃO CONFIRMADO]. Use a regra global do guia 15.

### 1.11 Pontos fortes, riscos, quando usar
**Fortes:** código seu (sem lock-in de versão), tokens semânticos simples, três bases acessíveis, CLI com `--dry-run/--diff`, registry aberto (GitHub, privado, `registry:base`), MCP + skill para agentes, blocks de dashboard prontos, comunidade enorme (493 registries).

**Riscos:**
- Código copiado não se atualiza sozinho: atualizações viram `add --diff` e merge manual.
- Mudanças de default rápidas (Radix → Base UI em 2026-07; `cn` em 2026-09; estilos novos a cada mês): **fixe a versão do CLI** (`shadcn@4.22.1`, não `@latest`) em scripts, docs e `.mcp.json` quando reprodutibilidade importar [INFERÊNCIA].
- Misturar bases (Base UI + Radix + Aria) no mesmo app duplica peso e comportamentos; escolha uma.
- Registries de terceiros executam código seu: revise com `--view`/`--dry-run`; saúde "degraded" no diretório é sinal.
- `registry:font` só Google: fonte de marca própria entra como `registry:file` + `next/font/local` [INFERÊNCIA a partir do schema].

**Use:** área logada, dashboards, formulários, back-office, qualquer app que precise de componentes acessíveis e tema de marca. **Não use** (ou use pouco): landing estática sem interatividade (HTML/CSS do guia 28 é mais leve), sites sem React, ou quando o time não quer ser dono do código dos componentes (aí uma lib versionada serve melhor).

---

## 2. React Bits

### 2.1 O que é
- Coleção de David Haz: **218 componentes** em 5 categorias (TS/Tailwind: Animations 38, Backgrounds 64, Components 48, Micro 35, TextAnimations 33), cada um em **4 variantes** (JS-CSS, JS-TW, TS-CSS, TS-TW), mais sons (`SoundEngine` + `useSound`) [MEDIDO em `src/ts-tailwind/*`]. O diretório shadcn conta 1274 itens no registry [MEDIDO].
- **Licença MIT + Commons Clause** [LIDO `LICENSE.md`]: uso em aplicação, site ou produto, inclusive comercial, é permitido; **vender, sublicenciar ou redistribuir os próprios componentes** (soltos, em pacote ou portados) não é. Consequência prática: **não republique componentes React Bits dentro do seu registry/design system distribuível**; aponte para `@react-bits/...` como `registryDependencies` [INFERÊNCIA].
- React Bits **Pro** é outro produto, pago e com registry separado por licença (230 componentes, 300 blocos de landing, 300 telas de app, 15 templates, 20 itens de "Agent Kit") [LIDO `reactbits.dev/llms.txt`]. O `llms.txt` instrui agentes a não sugerirem Pro sem licença.

### 2.2 Como funciona por dentro
- O site (Vite) gera o registry com **jsrepo** + `@jsrepo/shadcn` (`jsrepo.config.ts`): cada componente vira 4 itens `registry:component` em `public/r/<Nome>-<LANG>-<STYLE>.json`, no schema do shadcn [LIDO].
- Ex.: `SplitText-TS-TW.json` → `files: ['SplitText/SplitText.tsx']`, `dependencies: ['gsap@^3.13.0', '@gsap/react@^2.1.2']` [MEDIDO via curl].
- Instalação: `npx shadcn@latest add @react-bits/SplitText-TS-TW` ou `npx jsrepo@latest add https://reactbits.dev/r/SplitText-TS-TW`; ou copiar à mão da aba Code [LIDO README].
- **MCP**: não há servidor próprio; usa o MCP do shadcn com `"@react-bits": "https://reactbits.dev/r/{name}.json"` em `components.json` [LIDO `reactbits.dev/get-started/mcp`].
- Ferramentas grátis no site: Background Studio (exporta código, imagem, MP4/WebM), Center Stage (mockups), Shape Magic (logo 3D), Texture Lab, Sound Lab [LIDO README]; úteis para gerar **assets estáticos** em vez de rodar WebGL na página.

### 2.3 Estado real de a11y e performance (contado no código, 2026-10-19)
| Medida | Resultado [MEDIDO por grep em `src/ts-tailwind`] |
|---|---|
| Checam `prefers-reduced-motion` / `useReducedMotion` | **201 de 218** (sem: GradualBlur, PixelTrail, Ribbons, ColorBends, EvilEye, BorderGlow, BubbleMenu, CurvedInput, DomeGallery, GlassSurface, LineSidebar, OptionWheel, StaggeredMenu, BranchedMenu, FuseButton, GlideSelect, VoicePill) |
| Pausam fora da tela (IntersectionObserver/`useInView`) | 134 |
| Pausam com aba oculta (`visibilitychange`) | 84 |
| TextAnimations com `aria-label`/`sr-only`/`aria-hidden` | 31 de 33 (sem: FallingText; SplitText delega ao `SplitText` do GSAP) |
| `'use client'` | 218 de 218 |
| Dependência por componente | GSAP 18, `motion/react` 28, ogl 10, three 6, matter-js 2, `@react-three/fiber` 1, `@use-gesture` 1; **154 sem lib externa** (React + CSS/canvas/WebGL próprio) |

- **DotGrid foi reescrito**: agora é WebGL próprio sem GSAP, DPR ≤ 2 (`Math.min(dpr, 2)`), pausa por IntersectionObserver e `visibilitychange`, e anula movimento sob reduced-motion (`DotGrid.tsx:254, 310, 612, 626`) [LIDO]. Mesmo padrão no Aurora (`Aurora.tsx:335, 430, 468, 481`).
- Peso: o do componente é pequeno; o custo é a dependência: GSAP ~25 KB gz + ScrollTrigger ~12 KB; ogl ~15 KB; three ~170 KB (doc 08, [ESTIMADO]); Motion completo 20-35 KB (doc 11 §10, [MEDIDO] lá).
- GSAP: licença "Standard No Charge" da Webflow (desde 2025-04-30): grátis, inclusive comercial e com todos os plugins (SplitText, ScrollTrigger…); **não é open source** e proíbe uso em ferramenta visual que concorra com o Webflow [LIDO gsap.com/standard-license].

### 2.4 Pontos fortes, riscos, quando usar
**Fortes:** efeitos de marketing prontos e hoje bem cuidados (reduced-motion, pausa, DPR); 4 variantes (serve projeto CSS puro ou Tailwind); instala pelo CLI/MCP do shadcn; ferramentas para exportar o efeito como vídeo/imagem.

**Riscos:** Commons Clause (não redistribuir); 17 componentes sem reduced-motion; dependências pesadas em fundos 3D/WebGL; tudo é Client Component (hidrata); efeitos de texto dividem o texto (confira o `aria-label` caso a caso); estética muito reconhecível ("cara de React Bits") se usada sem ajuste.

**Use:** 1 fundo ou 1 efeito de título no hero, 1 micro-interação de destaque, *count-up* de números, *marquee* de logos; sempre lazy, abaixo da dobra ou com fallback estático. **Não use:** em área logada/dashboards (exceto micro-interações discretas, como um contador), em listas e tabelas, em formulários, acima da dobra sem fallback, ou mais de 2-3 efeitos por página.

---

## 3. Layers (GetLayers, getlayers.ai)

### 3.1 O que é
- Produto da agência Textura ("Cinematic AI sites, made easy"): vende **prompts** que, colados num agente (Claude, ChatGPT, Cursor, v0, Lovable…), recriam um "layer". Catálogo: templates de site (e-commerce, SaaS, fintech, IA, portfólio, saúde, agência), cenas 3D, seções, fundos animados, gradientes interativos e "AI design tools" (animações de texto, cursores, partículas, SVG → 3D, fundos com shader) [LIDO site 2026-10-23].
- Saída padrão: **um HTML autocontido**, sem build e sem dependências; "add one line" para pedir Next.js, Astro, Vue, WordPress… O plano Full Stack entrega o **código-fonte Next.js** de cada layer [LIDO `/docs`].
- Planos (vitalícios): Unlimited US$ 99, Unlimited Plus US$ 129 (fundos 4K, gradientes, prévia ao vivo, Figma), Full Stack US$ 169 (fonte + **MCP** + Discord); limites diários de cópia nos dois primeiros; layers grátis sem cartão [LIDO `/pricing`]. Sem reembolso; "lifetime" não garante acesso se o serviço acabar [LIDO `/terms-of-use`].
- Plugin Figma grátis (layers viram frames com auto-layout) [LIDO `/docs`].
- Afirmação de performance do fornecedor: PageSpeed mediano "Mobile 98, Desktop 100, SEO 100" [LIDO, **NÃO VERIFICADO**].

### 3.2 MCP e integração com Claude Code
- MCP **remoto HTTP** `https://mcp.getlayers.ai/mcp`, login da conta GetLayers no navegador (OAuth), **exige Full Stack** [LIDO `/mcp`].
- Claude Code: `/plugin marketplace add textura-agency/getlayers-plugin` e `/plugin install getlayers@getlayers`. O plugin só registra o servidor (`"type": "http"`) e instala 1 skill que conduz o fluxo [LIDO `05_terceiros/repos_ref/getlayers-getlayers-plugin/plugins/getlayers/.claude-plugin/plugin.json`]. Alternativa sem plugin: `.mcp.json` com `{"getlayers": {"type": "http", "url": "https://mcp.getlayers.ai/mcp"}}` [INFERÊNCIA a partir do plugin].
- 17 tools: `getlayers_start` (playbook), `_plan` (brief → estilo + templates), `_state_schema` (`getlayers.json`, mantém o estilo consistente entre seções), `_search`, `_browse`, `_explore`, `_materialize` (fonte Next.js ou 1 HTML), `_source`, `_figma_match`, `_scene_lab`, `_tools`, `_tool_look`, `_my_favourites`, `_reproduce`, `_compositions` (esqueletos de seção), `_palettes`, `_fonts`. As tools que entregam código são "fair use" (limite numérico não publicado) [LIDO `/mcp`].

### 3.3 Repositórios públicos (o que vale ler mesmo sem comprar)
- **`next16-claude-starter`** (Unlicense): Next **16.3.7**, React **19.3.0**, Tailwind **4.3.3**, `@react-spring/web`, `spring-text-engine`, Lenis, zustand, zod; grid adaptativo em rem; cookie banner; `robots`/`sitemap`/`manifest`/`llms.txt` como rotas [LIDO `package.json`, `src/app/`].
  - **Harness de agente**: `.claude/settings.json` com 3 hooks (SessionStart aponta o cofre Obsidian; UserPromptSubmit lembra de consultar o guia; Stop bloqueia uma vez para confirmar que a documentação foi atualizada), 4 agents (motion-reviewer, section-builder, seo-auditor, vault-librarian), 12 commands (`/section`, `/new-page`, `/qa`, `/perf`, `/seo`, `/ship`…), rules por caminho (`paths:` no frontmatter) e ~12 skills (otimizar 3D, carga, performance, QA mobile, Payload CMS…) [LIDO `.claude/`]. Mesma ideia dos MDs por pasta e de execução desta base: **regra perto do código, carregada só quando o caminho é tocado**.
  - **Tokens em 3 camadas** (`.claude/rules/design-tokens.md`): primitivo `--raw-*` (só ele tem literais) → semântico `--<papel>` (é a camada que o tema escuro sobrescreve) → `@theme inline { --color-x: var(--x) }`; proibido literal ou `calc()` dentro de `@theme inline`, porque `inline` congela o valor e quebra o tema. "Tailwind v4 não tem namespace `--duration-*`": use `duration-[var(--duration-fast)]` [LIDO]. Encaixa direto nos tokens do shadcn (§1.3): a camada 2 é `--primary`, `--card`…
  - **Movimento**: só springs; CSS permitido apenas para `transition-*` de estado (hover/foco) com duração por token. Lição medida "em 6+ sites": com reduced-motion (ou no modo robô), o `skipAnimation` global do react-spring faz um `loop:` terminar cada volta em 0 ms e **travar a página** (Lighthouse `PAGE_HUNG`); por isso todo loop lê `useMotionOff()`, que lê a media query **já no primeiro render** (`useReducedMotion()` sozinho chega tarde) [LIDO `.claude/rules/motion.md`, `src/hooks/use-motion-off.ts`]. Vale para qualquer lib com "pular animação" global.
  - **QA por script**: `qa:lh`, `qa:axe`, `qa:motion`, `qa:webkit`, `qa:fps`, `qa:ios`, `qa:resize`, `qa:seo` (`tools/qa/*.mjs`) [LIDO]; não rodei.
  - **"Robot view"**: forma sem movimento servida a bots (`curl -A Googlebot`) [LIDO]. Se o conteúdo divergir do servido a humanos, vira *cloaking* [INFERÊNCIA]; mantenha o mesmo DOM/texto.
- **`ai-design-vault`** (Unlicense): o mesmo método sem framework; copia `.claude/`, `obsidian/`, `AGENTS.md`, `CLAUDE.md`, `.cursorrules` para qualquer projeto e roda `/adapt` [LIDO README, `install.sh`]. `install.sh` não sobrescreve arquivos existentes.

### 3.4 Pontos fortes, riscos, quando usar
**Fortes:** direção de arte forte e pronta; prompts testados num modelo específico; MCP que planeja estilo + seções + paleta + fontes; starter público de alta qualidade, na mesma stack de um produto real (Next 16 + React 19 + Tailwind 4), com lições de movimento e QA que valem por si.

**Riscos:**
- **Pago e preso à conta** (OAuth; MCP só no plano mais caro; termos sob lei polonesa; "lifetime" sem garantia de continuidade).
- Saída gerada por IA a partir de prompt: qualidade, a11y e peso **variam por execução** e não são garantidos; nada nas docs sobre reduced-motion, foco ou contraste [LIDO: ausência].
- Proibido redistribuir prompts/biblioteca: não guarde prompts no repositório público.
- Estética "cinematográfica" (3D, shader, Lenis, scroll longo) é de **marketing**; em área logada atrapalha (guia 24).
- HTML autocontido não fala com tokens nem componentes do seu design system: precisa de retrabalho para entrar no sistema [INFERÊNCIA].

**Use:** para explorar direção visual de landing/campanha, gerar uma seção-destaque ou cena 3D, ou como fonte de referência (moodboard executável). Para produção: peça a versão Next.js, troque cores/fontes pelos tokens do sistema e passe pelo checklist do guia 29. **Não use** em área logada, em fluxo de formulário/checkout, nem como base do design system.

---

## 4. Como os três se encaixam [INFERÊNCIA]
1. **shadcn/ui = o sistema** (tokens semânticos, componentes acessíveis, blocks de app, registry da marca). Tudo o mais consome os tokens dele.
2. **React Bits = tempero** de marketing: no máximo 2-3 efeitos por página pública, lazy, com fallback; quase nunca em área logada.
3. **Layers = direção de arte** para páginas de campanha e exploração; a saída entra no sistema só depois de traduzida para tokens/componentes.
4. **Agente**: um MCP (shadcn) com vários registries (`@shadcn`, `@react-bits`, o registry da marca) cobre 90% do trabalho; o MCP do GetLayers só se houver licença Full Stack e uma frente de landing.

## 5. Teste de instalação [MEDIDO]
Ambiente: Windows 11, Node 24.19.0, npm 11.17.0; diretório temporário fora desta pasta (scratchpad da sessão); nada instalado globalmente.
- `npx -y shadcn@4.22.1 init -d -n app-teste --no-monorepo --no-rtl` → exit 0. Criou o projeto com **Next 16.4.2 + React 19.3.0 + Tailwind ^4** (a mesma linha de um produto real estudado), `components.json` com `style: base-nova`, `base: base` (Base UI), `rsc: true`, `iconLibrary: lucide`, `baseColor: neutral`, `cssVariables: true`; gravou `components/ui/button.tsx` e `lib/utils.ts`, além de `AGENTS.md` e `CLAUDE.md` na raiz.
- Dependências após o `add`: `@base-ui/react ^1.9.0`, `cn ^0.5.0`, `class-variance-authority ^0.7.1`, `tw-animate-css ^1.4.0`, `lucide-react ^1.61.0`, `recharts ^3.8.0` e **`shadcn ^4.22.1` como dependência do app** (por causa de `shadcn/tailwind.css`, §1.2).
- `add button card table empty skeleton badge input field sidebar chart -y` → exit 0.
- `add @react-bits/SplitText-TS-TW --dry-run` **sem declarar o registry** → exit 0: criaria `components/SplitText.tsx` e instalaria `gsap@^3.13.0` e `@gsap/react@^2.1.2`; nada foi gravado. Isso confirma que registries do diretório funcionam no `add` sem configuração.
- `info --json` → `frameworkVersion 16.4.2`, `tailwindVersion v4`, `base: base`, `menuColor default`, `menuAccent subtle`.
- **Não medido:** `next build`, peso do JS, Lighthouse, contraste, teclado e leitor de tela nos componentes instalados.

## 6. Erratas a docs e guias anteriores (2026-10-23)
- **Doc 08 §4, guias 10 e 27 (React Bits/DotGrid):** "`draw()` contínuo, `save/restore` por ponto, sem reduced-motion, sem teto de DPR, custa GSAP+Inertia ~30 KB" valia para o clone de 2026-09-30. No commit `e12c221` (2026-10-19) o DotGrid é WebGL sem GSAP, com DPR ≤ 2, pausa por IO/`visibilitychange` e reduced-motion (§2.3). A frase "só alguns componentes checam reduced-motion" também caducou: 201/218 checam [MEDIDO].
- **Guia 07 (texto dividido sem `aria-label`, "React Bits tem esse problema"):** hoje 31/33 TextAnimations tratam aria [MEDIDO]; a regra do guia continua certa como checklist.
- **Doc 02 §2 / guia 02 ("formato shadcn: canais HSL sem `hsl()`"):** é a descrição correta do site estudado A, mas é o formato do shadcn para Tailwind 3. O shadcn atual usa valores **oklch completos** + `@theme inline` (§1.3).
- **Doc 15 §1.3 (shadcn-landing-page com Radix):** continua certo para aquele template; projetos novos do shadcn usam **Base UI** por padrão desde 2026-07-02.

## 7. Fontes (acessadas em 2026-10-23)
- ui.shadcn.com: `/llms.txt`, `/docs/mcp`, `/docs/changelog`, `/blocks`, `/r/registries.json`; repositório `shadcn-ui/ui` @ `3d98900`: `apps/v4/content/docs/(root)/{cli,components-json,theming,tailwind-v4,react-19,skills,directory,mcp}.mdx`, `docs/changelog/2026-*.mdx`, `docs/registry/{registry-item-json,examples,github}.mdx`, `docs/components/base/{chart,data-table,empty}.mdx`, `packages/shadcn/src/mcp/{index,utils}.ts`, `packages/shadcn/src/tailwind.css`, `packages/registry/src/registry/{search,api,constants}.ts`.
- reactbits.dev: `/llms.txt`, `/get-started/mcp`, `/r/SplitText-TS-TW.json`; repositório `DavidHDev/react-bits` @ `e12c221`: `LICENSE.md`, `README.md`, `jsrepo.config.ts`, `src/ts-tailwind/**` (contagens por grep), `Backgrounds/DotGrid/DotGrid.tsx`, `Backgrounds/Aurora/Aurora.tsx`, `TextAnimations/SplitText/SplitText.tsx`.
- getlayers.ai: `/`, `/mcp`, `/pricing`, `/docs`, `/terms-of-use` (atualizados em 2026-09-30); repositórios `textura-agency/next16-claude-starter` @ `4ce3ade`, `textura-agency/ai-design-vault` @ `f0cdc2b`, `textura-agency/getlayers-plugin` @ `a5224e2`.
- gsap.com/standard-license (vigente desde 2025-04-30, modificada em 2025-05-30).
- Estudo de caso num produto real (monorepo Next; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3). Ver tópico 34, "Estudos de caso".

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Cor](../../03_conhecimento/design/conceitos/02-cor.md) — Design gráfico
- [Contraste](../../03_conhecimento/design/conceitos/07-contraste.md) — Design gráfico
- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Sistema de design: do brandbook aos tokens](../../03_conhecimento/design/conceitos/46-sistema-de-design.md) — Branding
<!-- indice:fim -->

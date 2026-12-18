# 33 — Dez bibliotecas de componentes como shadcn e React Bits: CLI, MCP, registry e pacote de contexto para agentes

> Estudo de 2026-10-24 (rodada 7, pedido do humano: "busque mais 10 sites como shadcn e React Bits… absorva os scripts e
> MCPs e CLIs… e conecte com os conceitos de design"). Continua os docs 16 e 17, que não são repetidos: shadcn, React
> Bits, GetLayers, Magic UI (doc 15), Base UI, React Aria, Ark/Park, HeroUI, coss/Origin, Aceternity, Tailark, Cult UI,
> shadcnblocks, shadcn/studio, 21st.dev, Animate UI, Motion Primitives, ReUI, Untitled UI, Kibo UI ficaram de fora.
>
> **Computação terceirizada**: os 10 repositórios foram clonados, medidos e inventariados numa **VM do Google Colab**
> (sessão `fe-r07c`, CPU, 12 GB) comandada desta máquina pela Colab CLI no WSL, no modelo do Prompt-Lens
> (`C:\dev\VELUNA-wt-main\tools\colab`). Na máquina local ficaram só os resultados em texto (medidas, inventário JSON,
> `llms.txt`, skills e arquivos de MCP). **Os clones não estão em `05_terceiros/repos_ref/`**; os commits estão na tabela abaixo para
> quem quiser clonar.
>
> Ferramentas: `04_recursos/ferramentas/medir-repo.py` (mesmo critério das rodadas) e `04_recursos/ferramentas/inventariar-biblioteca.py`
> (novo: CLI, MCP, registry, llms.txt, skills, dependências-chave e sinais de CSS moderno). Docs e páginas lidas com
> WebFetch; sondagem de `llms.txt`/registry/MCP por `curl` na VM.
>
> Marcas: **[LIDO]** código ou doc oficial; **[MEDIDO]** contado nesta data; **[OBSERVADO]**; **[NÃO CONFIRMADO]**;
> **[INFERÊNCIA]**. Cada biblioteca termina com os **conceitos de design** que ela ensina (malha em [03_conhecimento/design/](../../03_conhecimento/design/README.md)).

## 0. Resumo

### 0.1 As dez, medidas [MEDIDO na VM, 2026-10-24]
| # | Biblioteca | Repositório · commit · data | Licença · ★ | Base | Como chega ao projeto | Para agente |
|---|---|---|---|---|---|---|
| 1 | **tweakcn** | `jnsahaj/tweakcn` · a3b47b3 · 2026-09-03 | Apache-2.0 · 10,5 mil | Next + shadcn + Base UI | editor de tema; instala tema por `shadcn add <url>` (registry de 36 itens) | API pública de temas (`/api/v1/themes`), geração de tema por IA |
| 2 | **Kokonut UI** | `kokonut-labs/kokonutui` · 590ded7 · 2026-10-24 | MIT · 2,2 mil | shadcn + Motion + Radix | registry `@kokonutui` (107 itens) | `llms.txt` + `llms-full.txt` (2,2 MB), `setup.md`, MCP do shadcn, **9 skills** em `.agents/` |
| 3 | **Eldora UI** | `karthikmudunuri/eldoraui` · 6bb8fd2 · 2026-09-26 | MIT · 2,0 mil | shadcn + Radix + Motion + three | registry (115 itens) | MCP próprio `@karthikmudunuri/mcp` (doc em rascunho), `llms.txt`, `AGENTS.md` |
| 4 | **SmoothUI** | `educlopez/smoothui` · 4d29b8b · 2026-10-22 | MIT · 1,0 mil | React + Motion (+ GSAP) | CLI **`smoothui-cli`** 1.2.0 e registry `/r/` (2,6 MB) | `llms.txt` + full, **`.ui-craft/`** (brief, tokens, ilustrações), metadados por componente |
| 5 | **Uiverse** | `uiverse-io/galaxy` · adbd2ad · **2024-09-02** | MIT · 13,7 mil | HTML/CSS e Tailwind puros | copiar e colar (3.802 arquivos) | nada; site com 403 para robôs |
| 6 | **daisyUI** | `saadeghi/daisyui` · bf3bac3 · 2026-10-13 | MIT · 42,7 mil | plugin de Tailwind 4 (CSS puro) | `@plugin "daisyui"` | `llms.txt` (80 KB), **skills por tema**, **plugins para Claude, Codex, Cursor e Grok**, MCP pago **Blueprint** |
| 7 | **Flowbite** | `themesberg/flowbite` · 232ebdb · 2026-06-27 | MIT · 9,4 mil | Tailwind + JS próprio | npm `flowbite` 4.0.2 | **MCP `flowbite-mcp`** (MIT): Figma → código e tema a partir de uma cor; `llms.txt` no repositório |
| 8 | **Nuxt UI** | `nuxt/ui` · 92e28dc · 2026-10-23 | MIT · 7,0 mil | Vue + Reka UI + Tailwind Variants | `@nuxt/ui` 4.12.0 | **MCP HTTP** `https://ui.nuxt.com/mcp` (13 ferramentas + recursos + prompts), `llms.txt`, skill com layouts e guias |
| 9 | **Intent UI** | `irsyadadl/intentui` · 28ec901 · 2026-10-22 | MIT · 2,0 mil | React Aria Components + Tailwind 4 | registry `@intentui` (582 itens) via `shadcn` | `llms.txt`, `context7.json`, **3 skills com testes** (cenários, smoke de MCP e CLI) |
| 10 | **Chakra UI v3** | `chakra-ui/chakra-ui` · 960ae22 · 2026-10-23 | MIT · 40,7 mil | Ark UI/Zag + Emotion (+ Panda) | npm `@chakra-ui/react` 3.37.0; CLI `chakra` | **MCP `@chakra-ui/react-mcp`** (stdio), 3 skills (builder, refactor, migrate), `llms.txt`, `CLAUDE.md` |

### 0.2 Medição por grep [MEDIDO: `medir-repo.py`]
| Repositório | Arquivos | `use client` | `style=` | reduced motion | `aria-*` | `role=` | `<label`/`htmlFor` | Deps pesadas |
|---|---|---|---|---|---|---|---|---|
| `chakra-ui` | 2550 | 861 | 45 | 3 | 153 | 24 | 2 | @tanstack/react-table, recharts |
| `daisyui` | 378 | 0 | 36 | 17 | 699 | 138 | 121 | — |
| `eldoraui` | 312 | 135 | 35 | **0** | 43 | 29 | 3 | motion, three |
| `flowbite` | 119 | 0 | 4 | **0** | 182 | 68 | 2 | — |
| `intentui` | 792 | 576 | 36 | 1 | 286 | 38 | 3 | motion, recharts |
| `kokonutui` | 250 | 135 | 89 | 102 | 758 | 75 | 14 | motion |
| `nuxt-ui` | 1246 | 0 | 56 | 5 | 264 | 44 | 3 | — |
| `smoothui` | 979 | 742 | 225 | **307** | 1111 | 206 | 62 | gsap, motion, recharts |
| `tweakcn` | 438 | 147 | 32 | 2 | 72 | 30 | 44 | @tanstack/react-table, motion, recharts |
| `uiverse-galaxy` | 3802 | 0 | 182 | 7 | 189 | 50 | 1208 | — |

### 0.3 Sinais de CSS moderno [MEDIDO: `inventariar-biblioteca.py`, ocorrências no repositório inteiro]
| Repositório | `oklch(` | `--color-*` | `data-theme` | reduced motion¹ | view transition | `popover=` | `<dialog` | anchor | `@container` | `:has(` |
|---|---|---|---|---|---|---|---|---|---|---|
| daisyui | 4.126 | 9.015 | 493 | 192 | 2 | 107 | 91 | **209** | 6 | **705** |
| intentui | 3.229 | 429 | 0 | 9 | 0 | 26 | 0 | 0 | 1 | 28 |
| tweakcn | 2.683 | 135 | 0 | 3 | 9 | 0 | 0 | 0 | 27 | 4 |
| smoothui | 459 | 703 | 2 | 1.292 | 6 | 0 | 1 | 0 | 9 | 8 |
| nuxt-ui | 92 | 151 | 0 | 73 | 0 | 0 | 0 | 0 | 4 | 10 |
| eldoraui | 73 | 48 | 2 | 5 | 2 | 0 | 0 | 0 | 3 | 3 |
| kokonutui | 31 | 60 | 6 | 432 | 10 | 0 | 0 | 0 | 25 | 0 |
| chakra-ui | 0 | 4 | 13 | 6 | 0 | 0 | 12 | 0 | 4 | 26 |
| flowbite | 0 | 3.645 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| uiverse-galaxy | 0 | 1.356 | 3 | 10 | 0 | 0 | 0 | 0 | 1 | 141 |

¹ inclui `motion-reduce:`/`motion-safe:` e `useReducedMotion` (por isso difere do `medir-repo.py`, que conta arquivos).
**Leitura:** a daisyUI é a única que usa **CSS nativo novo** em escala (`popover`, `<dialog>`, anchor positioning,
`:has()`) — é a mais alinhada a "sem JS obrigatório e CSP estrita" [INFERÊNCIA].

## 1. Fichas

### 1.1 tweakcn (tweakcn.com)
- **O que é:** editor visual de temas para shadcn/ui: mexe em cor, raio, sombra, fonte e espaçamento com prévia ao
  vivo e exporta variáveis CSS (OKLCH/HSL) e um **item de registry** que se instala com `shadcn add <url do tema>`
  [LIDO: `public/r/registry.json`, 36 itens; `app/r/themes/[id]/route.ts`].
- **Por dentro:** API pública `GET /api/v1/themes` e `/api/v1/themes/{id}`; geração de tema por IA em
  `lib/ai/generate-theme` (com ferramentas próprias) e inspetor de tema que injeta CSS num iframe
  [LIDO: lista de arquivos]. Base UI `1.0.0-beta.2` + Radix + shadcn 3.8.5 [MEDIDO: package.json].
- **Riscos:** depende de banco (Drizzle, Docker) para temas da comunidade; parado desde 2026-09-03.
- **Conceitos:** [02 cor](../../03_conhecimento/design/conceitos/02-cor.md) (OKLCH: 2.683 ocorrências), [12 ritmo](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md).

### 1.2 Kokonut UI (kokonutui.com)
- **O que é:** 107 componentes e blocos animados para shadcn, instalados por `npx shadcn@latest add @kokonutui/<nome>`
  depois de declarar o namespace no `components.json` [LIDO: doc oficial; `registry.json`].
- **Para agentes:** `llms.txt` (23 KB) e `llms-full.txt` (2,2 MB), página `/docs/agents` com configuração de MCP **do
  shadcn** por editor e o arquivo de regras de cada um (código em `lib/agents.ts`), `setup.md` para colar no agente
  [MEDIDO: sondagem na VM; LIDO: `lib/agents.ts`].
- **9 skills em `.agents/skills/`**: `building-components` (a especificação **components.build** inteira: taxonomia,
  princípios, acessibilidade, as-child, polimorfismo, tokens, registry, npm, documentação), `frontend-design` (a skill
  de direção estética da Anthropic), `web-design-guidelines`, `vercel-react-best-practices`, `vercel-composition-patterns`,
  `vercel-react-native-skills`, `next-best-practices`, `next-cache-components`, `next-upgrade` [LIDO].
- **Medida:** 102 de 250 arquivos tratam movimento reduzido; 432 ocorrências de `motion-reduce/safe` [MEDIDO].
- **Conceitos:** [12](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md) (taxonomia → `04_recursos/toolkits/direcao-de-design/taxonomia-de-componentes.md`),
  [17](../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md) (skill `frontend-design`), [09](../../03_conhecimento/design/conceitos/09-movimento.md).

### 1.3 Eldora UI (eldoraui.site)
- **O que é:** ~34 componentes de efeito (botões, texto animado, fundos, mockups) + 1 template de portfólio, inspirado
  em shadcn, Aceternity e Magic UI; registry com 115 itens [LIDO; MEDIDO].
- **MCP:** `npx -y @karthikmudunuri/mcp@latest`, com instalador `npx @karthikmudunuri/cli@latest install <editor>`
  para Cursor, Windsurf, Claude, Cline e Roo; a página de doc do MCP está marcada `published: false` (rascunho)
  [LIDO: `public/mcp.json`, `content/docs/mcp.mdx`].
- **Riscos:** **0 arquivos** com movimento reduzido; dependência de three.js [MEDIDO].
- **Conceitos:** [04 textura](../../03_conhecimento/design/conceitos/04-textura-e-padrao.md), [09 movimento](../../03_conhecimento/design/conceitos/09-movimento.md) (como contraexemplo).

### 1.4 SmoothUI (smoothui.dev)
- **O que é:** componentes animados compatíveis com shadcn, com CLI própria (`smoothui-cli` 1.2.0, binários
  `smoothui` e `smoothui-cli`) e registry `/r/` [LIDO: `packages/cli/package.json`].
- **O que vale absorver:**
  1. **`.ui-craft/`** — `brief.md` (propósito, usuário — pessoas **e** agentes —, princípios em ordem de desempate,
     métrica "comando de instalação copiado em ~15 s", fora de escopo, direção visual datada) e `tokens.md` (auditoria
     por camada com ✅/⚠️/❌) [LIDO]. Virou `04_recursos/toolkits/direcao-de-design/`.
  2. **Metadados por componente** no `package.json` de cada um: `category`, `tags`, `complexity`, `animationType`
     [LIDO]. É catálogo legível por máquina sem servidor.
  3. `ANIMATION_IMPROVEMENTS.md` e regras de animação em `.cursor/rules` [LIDO].
- **Medida:** o maior cuidado com movimento reduzido da rodada (307 de 979 arquivos) [MEDIDO].
- **Conceitos:** [16 brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md), [05](../../03_conhecimento/design/conceitos/05-tipografia.md) (escala por papel), [09](../../03_conhecimento/design/conceitos/09-movimento.md).

### 1.5 Uiverse (uiverse.io)
- **O que é:** galeria comunitária de elementos em HTML/CSS e Tailwind (botões, cards, checkboxes, loaders, padrões),
  licença MIT; o repositório `galaxy` espelha 3.802 arquivos [MEDIDO].
- **Riscos:** sem commit desde 2024-09; o site responde **403** a `curl` e a WebFetch (proteção contra robôs); pouca
  semântica (189 `aria-*`, 50 `role=`) [MEDIDO].
- **Uso certo:** estudar **padrão e textura em CSS puro**; nunca copiar sem revisar foco, rótulo e contraste.
- **Conceitos:** [04](../../03_conhecimento/design/conceitos/04-textura-e-padrao.md), [17](../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md).

### 1.6 daisyUI (daisyui.com)
- **O que é:** plugin de Tailwind 4 que dá nomes de componente (`btn`, `card`, `modal`) e **temas** por variáveis; CSS
  puro, sem JS [LIDO].
- **Para agentes (o pacote mais completo da rodada):**
  - `skills/daisyui/` com sub-skills `colors`, `components`, `config`, `install`, `usage` — a de cor traz 11 regras
    (papéis semânticos, `*-content`, não usar `dark:` com cor semântica, `primary` uma vez por página) [LIDO];
  - plugin no formato **agent-plugins.org** (`plugin.json` com `$schema`) e pastas **`.claude-plugin/`** (com
    `marketplace.json`), **`.codex-plugin/`**, **`.cursor-plugin/`** e **`.grok-plugin/`**: a mesma skill publicada para
    quatro agentes [LIDO];
  - `.agents/skills/` internos (`find-bugs`, `pr-review`) e `AGENTS.md` por pacote [LIDO];
  - `llms.txt` de 80 KB [MEDIDO];
  - **Blueprint**: MCP **pago** (US$ 22/mês, US$ 45/trimestre, US$ 600 vitalício; teste de 3 dias) com seis ferramentas
    (configuração, regras, direção criativa, 211 arquiteturas de página, sintaxe, inspeção de qualidade); pacote
    `daisyui-blueprint`, chave de licença e Figma por variável de ambiente [LIDO: `blueprint/`, `packages/blueprint/mcp.json`].
- **Conceitos:** [02 cor](../../03_conhecimento/design/conceitos/02-cor.md), [07 contraste](../../03_conhecimento/design/conceitos/07-contraste.md), [08 ênfase](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md).

### 1.7 Flowbite (flowbite.com)
- **O que é:** componentes Tailwind com JS próprio (`flowbite` 4.0.2) e variações para React, Svelte, Vue [LIDO].
- **MCP `flowbite-mcp` (MIT):** `npx -y flowbite-mcp`, stdio ou HTTP (`--mode http --port 3000`, com `/health` e
  Docker Compose); duas ferramentas: **Figma → código** (precisa de `FIGMA_ACCESS_TOKEN`) e **gerar arquivo de tema a
  partir de uma cor de marca** [LIDO: `content/getting-started/mcp.md`]. Há também uma página de **MCP-UI**
  (componentes de interface devolvidos por servidores MCP) [LIDO: `mcp-ui.md`].
- **Riscos:** 0 movimento reduzido; 0 `oklch` (paleta ainda em hex) [MEDIDO].
- **Conceitos:** [02](../../03_conhecimento/design/conceitos/02-cor.md), [16](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) (Figma → código).

### 1.8 Nuxt UI (ui.nuxt.com)
- **O que é:** 100+ componentes Vue/Nuxt sobre **Reka UI** e Tailwind Variants, `@nuxt/ui` 4.12.0 [MEDIDO].
- **MCP HTTP oficial** `https://ui.nuxt.com/mcp`: `search-components`, `search-composables`, `search-icons`,
  `get-component`, `get-component-metadata`, `search-documentation`, `get-documentation-page`, `list-templates`,
  `get-template`, `list-examples`, `get-example`, `get-migration-guide`; recursos (`@`) e prompts (`/`) como
  `find-component-for-usecase`; cabeçalho `X-MCP-Tools` limita as ferramentas expostas. Claude Code:
  `claude mcp add --transport http nuxt-ui https://ui.nuxt.com/mcp` [LIDO: doc + `docs/server/mcp/`].
- **Skill `nuxt-ui`** com guias que são design puro: `design-system` (7 cores semânticas e quando usar cada), 
  `component-selection` (qual sobreposição, navegação ou campo para cada necessidade), `conventions`, `forms` e
  **layouts** de landing, dashboard, docs, chat e editor [LIDO].
- **Conceitos:** [11 Gestalt](../../03_conhecimento/design/conceitos/11-gestalt.md) (escolha de sobreposição), [14 hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md), [15 grid](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md).

### 1.9 Intent UI (intentui.com)
- **O que é:** 582 itens de registry sobre **React Aria Components** + Tailwind 4, instalados pelo CLI do shadcn
  (`init @intentui/theme-default`, `add @intentui/button`, `@intentui/all`; 11 temas) [LIDO; MEDIDO].
- **Para agentes:** `llms.txt`, `context7.json` (documentação indexada no Context7) e **três skills**: `intentui`
  (regras por família: overlays v3/v4, formulários, famílias de componente), `intentui-design` (composição,
  padrões, blocos, kits) e `intentui-migrate` — com **testes das skills**: `scenarios.json`, `mcp-smoke.mjs`,
  `skills-cli-smoke.mjs`, `token-map.json` [LIDO].
- **Conceitos:** [12](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md), [11](../../03_conhecimento/design/conceitos/11-gestalt.md), [06](../../03_conhecimento/design/conceitos/06-alinhamento.md) (formulários).

### 1.10 Chakra UI v3 (chakra-ui.com)
- **O que é:** sistema de componentes React sobre **Ark UI/Zag** (máquinas de estado) e Emotion, com preset Panda;
  `@chakra-ui/react` 3.37.0 [MEDIDO].
- **CLIs:** `chakra` (`@chakra-ui/cli`: snippets, tipos de tema) e `chakra-codemod` (migração) [LIDO: package.json].
- **MCP `@chakra-ui/react-mcp`** 2.1.1 (stdio; código em `apps/mcp/src/{server,stdio,http}.ts`): `list_components`,
  `get_component_props`, `get_component_example`, `get_theme`, `theme_customization`, `v2_to_v3_code_review` e duas
  ferramentas Pro (`CHAKRA_PRO_API_KEY`). Claude Code: `claude mcp add chakra-ui -- npx -y @chakra-ui/react-mcp`
  [LIDO].
- **Skills:** `chakra-ui-builder` (com `component-decision-tree`, `theming`, `charts`), `chakra-ui-refactor`,
  `chakra-ui-migrate`; `CLAUDE.md` na raiz [LIDO].
- **Conceitos:** [12](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md), [14](../../03_conhecimento/design/conceitos/14-hierarquia.md).

## 2. O que as dez ensinam juntas (padrões transversais)

1. **O "pacote de contexto para agente" virou parte da biblioteca.** Seis peças aparecem combinadas: `llms.txt` (mapa)
   + `llms-full.txt` (tudo), **servidor MCP** (busca e exemplos sob demanda), **skills** (`SKILL.md` com regras e
   referências), `AGENTS.md`/`CLAUDE.md` (como contribuir), **registry** (instalação por nome) e **plugins por agente**
   (daisyUI). Quem não tem nenhuma (Uiverse) fica fora do fluxo de código gerado por IA [MEDIDO: §0.1].
2. **Dois modelos de MCP:** local por `npx` (Chakra, Flowbite, Eldora) e **remoto por HTTP** (Nuxt UI) — o remoto não
   exige instalar nada e permite limitar ferramentas por cabeçalho. MCP pago com chave (Blueprint, Chakra Pro) é
   tendência [LIDO].
3. **Skills de design, não só de código.** As melhores skills ensinam **escolha** (qual componente para qual
   necessidade; qual cor para qual papel; qual layout para qual produto) — é design gráfico e de interação escrito como
   regra para agente. Por isso a malha [03_conhecimento/design/](../../03_conhecimento/design/README.md) cita essas skills nos conceitos 02, 08, 11, 12 e 14.
4. **Skills testadas** (Intent UI): cenários + smoke de MCP e de CLI. Sem teste, uma skill apodrece calada.
5. **Brief e tokens em arquivo** (SmoothUI): princípios ordenados e auditoria por camada dão ao agente o critério de
   desempate que o código sozinho não dá.
6. **Metadados por componente** (SmoothUI: categoria, tags, complexidade, tipo de animação) permitem catálogo e busca
   sem servidor.
7. **Taxonomia comum** (components.build, via Kokonut): primitivo → componente → padrão → bloco → página → template.
8. **OKLCH e papéis semânticos** são o novo padrão de cor (daisyUI, Intent UI, tweakcn, SmoothUI); Flowbite e Chakra
   ainda não.
9. **Movimento reduzido é o divisor de qualidade** das bibliotecas de efeito: SmoothUI 307 e Kokonut 102 arquivos
   contra Eldora e Flowbite com 0 [MEDIDO].

## 3. O que entrou no repositório por causa deste estudo
| Artefato | O que é |
|---|---|
| `04_recursos/ferramentas/inventariar-biblioteca.py` | inventário de CLI, MCP, registry, llms.txt, skills, deps e CSS moderno (rodado na VM) |
| `04_recursos/toolkits/direcao-de-design/` | brief de design e espinha de tokens (de `.ui-craft`), taxonomia de componentes (de components.build), skill `revisao-de-design` |
| `03_conhecimento/design/` (doc 34) | malha de 17 conceitos que cita estas bibliotecas onde elas realizam cada conceito |
| `04_recursos/mcp/catalogo.md` + `04_recursos/mcp/mcp.json.exemplo` | Nuxt UI (HTTP), Chakra UI, Flowbite e Eldora acrescentados; Blueprint como pago |
| `04_recursos/links/componentes.md` | as 10 bibliotecas, com status conferido |

## 4. Lições gerais para produtos com sistema de design (reescrita de 2026-10-28)
> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico; saíram o inventário e os identificadores dele (MANIFESTO §3). Ficam as recomendações, válidas para qualquer produto com área logada. Antes/depois no MD de execução da frente F.

**(a) Fazer já**
1. **Pacote de contexto do sistema de design** no padrão das bibliotecas: `llms.txt` (mapa do sistema), uma skill
   própria do sistema (papéis de cor, escala por papel, variantes de botão, regras de escolha de componente) e o brief em
   arquivo — para que qualquer branch feita por agente (Claude Code ou Antigravity) repita o sistema.
2. **Revisão de design por conceito** antes de aceitar branch de interface: skill `revisao-de-design`
   (`04_recursos/toolkits/direcao-de-design`) + detector.

**(b) Ganhos rápidos de UI**
3. Regra de cor da daisyUI aplicada aos tokens: todo papel com seu par `*-content` verificado em claro e escuro;
   `primary` uma vez por tela.
4. Guia de escolha de sobreposição (Nuxt UI): `Slideover` para detalhe de pedido sem perder a lista; `Modal` só para
   confirmação; `Popover` para ajuda contextual.

**(c) Arquitetura**
5. Avaliar `popover`, `<dialog>` e anchor positioning em CSS (como a daisyUI) para menus e diálogos **sem JS
   obrigatório**, com fallback; conferir Baseline antes.
6. Metadados por componente do sistema (categoria, tags, complexidade) num JSON gerado — catálogo para agentes sem MCP.

**(d) Padrões de grandes marcas para uma área logada**
7. Nenhuma biblioteca de efeito entra na área logada sem passar por tokens e movimento reduzido (Eldora e Flowbite falham;
   SmoothUI e Kokonut servem de referência de tratamento).

## 5. Limites
- Os sites (não os repositórios) foram lidos por WebFetch e `curl`; o Uiverse bloqueou robôs (403) e foi estudado só
  pelo repositório.
- MCPs não receberam aperto de mão nesta rodada (os de `npx` exigiriam baixar pacote; o do Nuxt UI respondeu 405 ao
  `GET`, o esperado para MCP HTTP que só aceita `POST`) [MEDIDO].
- Blueprint e Chakra Pro são pagos: só documentação.
- Contagens são de repositório inteiro (inclui docs e exemplos), não do pacote publicado.

## 6. Fontes (acessadas em 2026-10-24)
- Repositórios no GitHub (commits na §0.1); API do GitHub para estrelas, licença e último push.
- Docs: flowbite.com/docs/getting-started/mcp/ · ui.nuxt.com/docs/getting-started/ai/mcp · daisyui.com/docs/editor/ ·
  daisyui.com/blueprint/ · chakra-ui.com/docs/get-started/ai/mcp-server · intentui.com/docs/getting-started/installation ·
  kokonutui.com/docs · smoothui.dev/docs · eldoraui.site/docs · tweakcn.com.
- Sondagem por `curl` na VM (`/llms.txt`, `/llms-full.txt`, `/r/registry.json`, páginas de MCP) de cada domínio.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Elementos de forma: ponto, linha, plano](../../03_conhecimento/design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Cor](../../03_conhecimento/design/conceitos/02-cor.md) — Design gráfico
- [Espaço negativo e figura/fundo](../../03_conhecimento/design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Textura e padrão](../../03_conhecimento/design/conceitos/04-textura-e-padrao.md) — Design gráfico
- [Tipografia](../../03_conhecimento/design/conceitos/05-tipografia.md) — Design gráfico
- [Alinhamento](../../03_conhecimento/design/conceitos/06-alinhamento.md) — Design gráfico
- [Contraste](../../03_conhecimento/design/conceitos/07-contraste.md) — Design gráfico
- [Ênfase e ponto focal](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Escala e proporção](../../03_conhecimento/design/conceitos/10-escala-e-proporcao.md) — Design gráfico
- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../../03_conhecimento/design/conceitos/11-gestalt.md) — Design gráfico
- [Ritmo e repetição](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md) — Design gráfico
- [Hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md) — Design gráfico
- [Grid e sistemas de organização](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [Processo de design e brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Sistema de design: do brandbook aos tokens](../../03_conhecimento/design/conceitos/46-sistema-de-design.md) — Branding
<!-- indice:fim -->

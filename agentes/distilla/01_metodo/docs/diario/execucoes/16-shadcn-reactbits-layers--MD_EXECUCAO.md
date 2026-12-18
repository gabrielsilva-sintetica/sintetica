# MD de execução — `16-shadcn-reactbits-layers`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      16-shadcn-reactbits-layers (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão filha de local_95af2cbc-7535-439e-a6c8-dfce7ea83cee)
Packet:      pedido da sessão-mãe (estudar shadcn/ui, React Bits, Layers e somar à base)
Ref_commit:  n/a (sem Git); clones em 05_terceiros/repos_ref/ trazem o próprio commit
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23, 2ª sessão); sem Git, nada a mesclar
```

## Aceite

- [ ] `16_shadcn_reactbits_layers_estudados.md` na raiz: o que é cada um, como funciona por dentro, pontos fortes, riscos, quando usar / não usar; marcas [LIDO]/[MEDIDO]/[ESTIMADO]; fontes com data.
- [ ] Tópico novo `03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md`: receita tokens → CSS vars do shadcn → componentes → vitrine; dashboards/área logada (tabela, filtros, forms, estados vazio/erro/carregando); movimento com parcimônia; MCPs/CLIs no Claude Code.
- [ ] `README.md` e `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` atualizados **no final** (só acréscimos, sem reescrever histórico).
- [ ] Nada alterado fora de `C:\dev\aprendizado_frontend`; nada instalado globalmente; testes de instalação só em diretório temporário (scratchpad).
- [ ] Guias genéricos, sem marca K2CON (K2CON só como estudo de caso).
- [ ] Relatório final ≤ 250 palavras, começando pelo estado do Git.

## Ler (e só isto)

- `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` — formato, índice e marcas (lidos).
- `08_repositorios_estudados.md` §4 e `15_templates_landing_estudados.md` §1.3/§1.7/§1.8 — o que a base já diz de React Bits, Magic UI e templates shadcn (lidos; não repetir).
- `03_conhecimento/topicos/27-libs-vs-css-puro.md` — template de guia e tabela lib vs nativo (lido).
- `C:\dev\Standard Process\Standard_Rituals_v2\00_INDICE.md`, `07_MD_DE_EXECUCAO_DE_BRANCH.md`, `14_INVARIANTES.md` — rituais (lidos).
- `05_terceiros/repos_ref/shadcn-ui` (clone novo, sparse): `packages/shadcn/src/mcp`, `apps/v4/content/docs/(root)` (cli, mcp, components-json, theming, tailwind-v4, react-19, skills, directory), changelog 2026, `docs/registry`.
- `05_terceiros/repos_ref/react-bits` (clone de 2026-09-30, reaproveitado): LICENSE, `jsrepo.config.ts`, registro/instalação, 2-3 componentes para a11y/reduced-motion.
- Sites: ui.shadcn.com, reactbits.dev, getlayers.ai (e docs/MCP de cada um).

## Touch

- `16_shadcn_reactbits_layers_estudados.md` (novo)
- `03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md` (novo)
- `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` (acréscimos, no final)
- `05_terceiros/repos_ref/shadcn-ui/` (clone raso novo), outros clones só se ajudarem
- `docs/diario/execucoes/` (este MD + README da pasta)

## Do not touch

- `C:\dev\K2CON\**` — fora do escopo; só citar como estudo de caso.
- Docs 01-15 e tópicos 01-33 — registro histórico; não reescrever.
- `04_recursos/starter_kit/` — kits testados; não mexer.

## Fora de escopo

- Instalar shadcn/React Bits num projeto real; configurar MCP no K2CON (só documentar como).
- Polish dos guias antigos; READMEs por pasta para `03_conhecimento/topicos/`, `05_terceiros/repos_ref/`, `04_recursos/starter_kit/` (anotar como follow-up).

## Tópicos

### T1 — Ler formato da base e rituais
Estado: feito
Log:
- 2026-10-23 — README, índice 30, guia 27, docs 08/15 (trechos) e rituais v2 (00, 07, 14) lidos.

### T2 — Pesquisar shadcn/ui (site, CLI, MCP, registry, skills)
Estado: em andamento
Log:
- 2026-10-23 — `llms.txt` baixado (scratchpad); clone sparse `05_terceiros/repos_ref/shadcn-ui` @ 3d98900 (2026-10-22), CLI `shadcn` 4.22.1, licença MIT. MCP lido: 7 tools (`get_project_registries`, `list_items_in_registries`, `search_items_in_registries`, `view_items_in_registries`, `get_item_examples_from_registries`, `get_add_command_for_items`, `get_audit_checklist`); o MCP **não grava arquivos**: devolve o comando `shadcn add` para o agente rodar. CLI v4: `init|create`, `add`, `apply`, `preset`, `view`, `search|list`, `build`, `docs`, `info`, `eject`, `migrate`, `registry`.
- 2026-10-23 — Fechado. Lidos: theming (tokens semânticos par `x`/`x-foreground`, oklch, `@theme inline`, `--radius` derivado), components-json, skills (`npx skills add shadcn/ui`, roda `shadcn info --json`), directory, changelog 2026 (CLI v4 2026-03-06: presets/`--dry-run`/`--diff`/`--view`; Base UI default 2026-07-02, Radix segue, React Aria 2026-07-17; estilos Luma/Sera/Rhea + Vega/Nova/Maia/Lyra/Mira; `eject`; `migrate cn`; GitHub registries), registry (`registry:base` = design system inteiro, `registry:font` só Google), chart (Recharts v3, `accessibilityLayer`), data-table (TanStack Table v9 por features), blocks (dashboard-01, sidebar-*, login-*). Diretório `r/registries.json` baixado no scratchpad: 493 registries; `@react-bits` 1274 itens saúde 99; `@magicui` 250; `@aceternity` 300 (degraded); Layers **não** está no diretório.
Estado: feito

### T3 — Pesquisar React Bits e Layers
Estado: em andamento
Log:
- 2026-10-23 — React Bits: clone atualizado para e12c221 (2026-10-19). Licença **MIT + Commons Clause** (pode usar em produto comercial; não pode vender/redistribuir os componentes). 218 componentes × 4 variantes (JS/TS × CSS/TW); registry `@react-bits` gerado por jsrepo + `@jsrepo/shadcn`. Medido por grep: 201/218 checam reduced-motion, 134 usam IO/useInView, 84 pausam em `visibilitychange`; 31/33 TextAnimations com aria (SplitText usa GSAP SplitText; FallingText sem). Deps: gsap 18, motion 28, ogl 10, three 6, matter-js 2; 154 sem lib externa. **DotGrid reescrito** (WebGL próprio, DPR ≤ 2, IO + visibilitychange, reduced-motion) → errata dos guias 10/27 e doc 08 §4. MCP = MCP do shadcn + `"@react-bits": "https://reactbits.dev/r/{name}.json"` em components.json; Pro é registry separado e pago. Código lido: o MCP do shadcn, com `registries` omitido, busca só os registries de components.json e exclui `@shadcn` (tem de ser passado explicitamente).
- 2026-10-23 — Layers = **GetLayers** (getlayers.ai, Textura agency; termos sob lei polonesa, atualizados 2026-09-30): biblioteca de *prompts* para sites "cinematográficos" (templates, cenas 3D, gradientes, seções, fundos, ferramentas), saída padrão = 1 HTML autocontido; Full Stack = fonte Next.js. MCP remoto `https://mcp.getlayers.ai/mcp` (OAuth no navegador, **só no plano Full Stack US$169 vitalício**), plugin Claude Code `textura-agency/getlayers-plugin`, 17 tools. Planos US$99/129/169 vitalícios. Licença comercial sem atribuição; proibido redistribuir prompts/biblioteca. Docs não falam de a11y/reduced-motion. Repos públicos: `textura-agency/next16-claude-starter`, `textura-agency/ai-design-vault`.
- 2026-10-23 — Fechado. Clones `05_terceiros/repos_ref/getlayers-next16-claude-starter` @4ce3ade (Unlicense; Next 16.3.7, React 19.3.0, Tailwind 4.3.3, react-spring, Lenis, zustand; harness `.claude/` com hooks/agents/rules/skills; tokens em 3 camadas; `useMotionOff` contra o "freeze" de loops sob `skipAnimation`), `getlayers-ai-design-vault` @f0cdc2b (Unlicense, agnóstico, `/adapt`), `getlayers-getlayers-plugin` @a5224e2 (plugin Claude Code que só registra o MCP HTTP + 1 skill). GSAP: licença "Standard No Charge" (Webflow, 2025-04-30), grátis comercial com plugins, não é OSI. shadcn `tailwind.css`: reduced-motion só no `shimmer`; animações de overlay vêm de `tw-animate-css` (tratamento de reduce [NÃO CONFIRMADO]). React Bits: 218/218 com `'use client'`.
- 2026-10-23 — Leitura extra (fora da lista Ler, justificada para o estudo de caso): `C:\dev\K2CON\.mcp.json` já registra `shadcn` (`npx -y shadcn@latest mcp`), mas não existe `components.json` até profundidade 3 (apps `portal` e `parceiros`, Next 16.4.2 + React 19.3.0 + Tailwind ^4). Código do shadcn: registries também são lidos da chave `"registries"` do `package.json` (mesclada com components.json).
- 2026-10-23 — Teste de instalação disparado em segundo plano no scratchpad (`install-test/`): `shadcn@4.22.1 init -d`, `add` de 10 componentes, `add @react-bits/SplitText-TS-TW --dry-run`, `info --json`.

- 2026-10-23 — T3 fechado (estado acima não atualizado na hora: considerar **feito**).

### T4 — Escrever doc 16
Estado: feito
Log:
- 2026-10-23 — `16_shadcn_reactbits_layers_estudados.md` criado (§0-§7, erratas §6, fontes §7). §5 preenchido com o teste: `init -d` → Next 16.4.2 + React 19.3.0 + Tailwind 4 + Base UI; `shadcn` vira dependência do app; `add @react-bits/...` funciona sem declarar o registry.

### T5 — Escrever tópico 34
Estado: pendente (**não iniciado: limite de uso atingido**)
Aceite deste tópico: `03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md` no template dos guias (resumo 3 linhas, quando usar/não usar, princípio, receita, parâmetros, a11y/reduced-motion, performance, armadilhas, como medir, checklist, estudos de caso, fontes).
Conteúdo a escrever (tudo já apurado no doc 16; **não reler repositórios**):
1. Receita do design system: tokens em 3 camadas (`--raw-*` → semânticos do shadcn `--primary`… → `@theme inline`; doc 16 §1.3 e §3.3) → `components.json` (Base UI, `cssVariables:true`, CLI fixo `shadcn@4.22.1`) → componentes `add` → `registry:base` da marca num repositório GitHub (`npx shadcn add org/repo/item`, privado via `gh`/`GH_TOKEN`) → vitrine (`/design-system` com todos os componentes e estados em claro e escuro).
2. Área logada: `dashboard-01`/`sidebar-*`, Data Table (TanStack v9, features, Server Component busca, cliente renderiza), filtros na URL, `Field`+RHF/Server Actions, estados `Empty`/`Skeleton`/`Spinner`/`Alert`/`Sonner`, chart com `accessibilityLayer` e `--chart-1..5`.
3. Movimento com parcimônia: tabela onde usar o React Bits (máx. 2-3 por página pública, lazy, nunca em tabela/form), os 17 componentes sem reduced-motion, regra global de reduce (guia 15), lição do `useMotionOff`.
4. MCP/CLI no Claude Code: `.mcp.json` com `shadcn@4.22.1 mcp`; registries `@react-bits` + o da marca no `components.json` **e** na chave `"registries"` do `package.json` da raiz do monorepo; passar `@shadcn` explicitamente na busca; `--dry-run/--diff` antes de gravar; `npx skills add shadcn/ui`; GetLayers só com Full Stack (plugin ou `.mcp.json` HTTP).
5. Estudo de caso K2CON (só leitura): `.mcp.json` já tem `shadcn`, mas não há `components.json` → as tools do MCP respondem "No components.json found"; recomendação: `packages/ui` com `components.json` (`init --monorepo` ou `-c packages/ui`) consumido por `apps/portal` e `apps/parceiros`.

### T6 — Atualizar README e índice 30 (no final)
Estado: pendente
Aceite: README ganha a linha do doc 16 na tabela + "34 guias" + link do tópico 34 + linha do `docs/diario/execucoes/`; índice 30 ganha a linha 34 na tabela §1, entradas no mapa §2 ("design system/área logada/MCP") e na tabela §4 de confiança, e uma linha de errata apontando o doc 16 §6. Opcional: uma linha "Corrigido em 2026-10-23: ver doc 16 §6" nos guias 07, 10 e 27.

## Sessões

### Sessão 2026-10-23

Tipo: E
Feito: T1, T2, T3, T4 (doc 16 completo, com teste de instalação).
Não feito: T5 (tópico 34), T6 (README + índice 30). Motivo: limite de uso atingido.
Bloqueios para o humano: nenhum.
Teste rodado? sim: `shadcn@4.22.1 init -d`, `add` de 10 componentes, `add @react-bits/SplitText-TS-TW --dry-run`, `info --json` no scratchpad; todos com exit 0.
Próximo ato (um): escrever `03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md` a partir do doc 16 e da lista do T5, sem reler os repositórios.

### Sessão 2026-10-23 (retomada após o limite de uso, a pedido da sessão-mãe)

Tipo: E
Feito: T5 — `03_conhecimento/topicos/34-design-system-shadcn-movimento-layers.md` criado (9 passos: projeto, tokens em 3 camadas, componentes, registry da marca, vitrine, área logada com tabela/filtros/forms/estados, movimento, Layers, MCP/CLI; parâmetros, a11y, performance, armadilhas, validação, checklist, estudos de caso incluindo K2CON). T6 — `README.md` (erratas de 2026-10-23, 34 guias, linha do doc 16, clones novos, seção "Histórico de execução") e `03_conhecimento/topicos/30-...` (linha 34, erratas, doc 16, 4 linhas no mapa §2, 6 linhas na tabela de confiança §4, fontes) atualizados só por acréscimo. Erratas de uma linha "Corrigido em 2026-10-23" nos guias 07, 10 e 27 (acrescentados ao Touch). Nenhum repositório relido: escrito a partir do doc 16 e deste MD.
Não feito: nada do aceite. Fora de escopo e pendente como follow-up: MDs por pasta em `03_conhecimento/topicos/`, `05_terceiros/repos_ref/`, `04_recursos/starter_kit/`; `next build` + peso de JS e contraste dos tokens no app de teste; configurar o K2CON (só documentado).
Bloqueios para o humano: nenhum.
Teste rodado? não nesta sessão (só texto; o teste de instalação está na sessão anterior). Os snippets do tópico 34 não foram compilados.
Próximo ato (um): nenhum nesta frente; aplicar no K2CON numa frente própria (criar `packages/ui` com `components.json`, tokens do brandbook, `.mcp.json` com versão fixa).

### Sessão 2026-10-23 (3ª — pedido direto do humano: "instale e aplique")
Tipo: E
Feito: aplicação no K2CON executada na frente própria `feat/design-system-k2con` (worktree `C:\dev\K2CON\.claude\worktrees\feat-design-system-k2con`, registro completo no MD de execução de lá). Nesta base: tópico 34 ganhou 5 armadilhas aprendidas na prática e o estudo de caso K2CON foi atualizado com os resultados medidos.
Não feito: nada nesta base.
Bloqueios para o humano: nenhum.
Teste rodado? sim, no K2CON (build, typecheck, lint, e2e 6/6, axe, check-motion, WebKit).
Próximo ato (um): nenhum.

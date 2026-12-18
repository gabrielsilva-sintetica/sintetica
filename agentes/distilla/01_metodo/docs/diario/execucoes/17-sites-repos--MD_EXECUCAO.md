# MD de execução — `17-sites-repos`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      17-sites-repos (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão filha de local_0a661db4-3973-4b69-b121-b1469d79ed3b)
Packet:      pedido da sessão-mãe (10 sites + 10 repositórios semelhantes a shadcn/ui, React Bits e GetLayers)
Ref_commit:  n/a (sem Git); clones em 05_terceiros/repos_ref/ trazem o próprio commit
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); sem Git, nada a mesclar
```

## Aceite

- [ ] `17_sites_e_repos_similares_estudados.md` na raiz, no formato do doc 16: 10 sites + 10 repositórios; para cada um o que é, licença, como chega ao projeto, compatibilidade Next 16 + React 19.3 + Tailwind 4, a11y (teclado, foco, contraste, reduced-motion), peso, suporte a agentes (MCP, `llms.txt`, presença e nota no `registries.json`), preço, fortes, riscos, quando usar/não usar.
- [ ] Marcas [LIDO]/[MEDIDO]/[ESTIMADO]/[NÃO CONFIRMADO]; tabela-resumo; fontes com data; erratas se algo contradisser docs anteriores.
- [ ] Seção final "Aplicações para a K2CON": recomendações priorizadas para o Portal de Parceiros (sem JS, CSP sem `style`, marca) e registries para `packages/ui/components.json`.
- [ ] Nada alterado em `C:\dev\K2CON` (só leitura de 3 arquivos); nenhum arquivo existente da base editado; nada instalado globalmente; temporários no scratchpad.
- [ ] Relatório final ≤ 250 palavras, começando pelo estado do Git.

## Ler (e só isto)

- `16_shadcn_reactbits_layers_estudados.md` (modelo de formato) e `docs/diario/execucoes/16-shadcn-reactbits-layers--MD_EXECUCAO.md` (modelo deste MD) — lidos.
- `C:\dev\K2CON\docs\arquitetura\DESIGN_SYSTEM.md`, `packages/ui/README.md`, `apps/parceiros/README.md` — lidos (só leitura).
- Sites e docs oficiais dos 20 itens; `https://ui.shadcn.com/r/registries.json`; `llms.txt` de cada site.
- Clones rasos em `05_terceiros/repos_ref/<nome>` quando ler código ajudar (grep → [MEDIDO]).

## Touch

- `17_sites_e_repos_similares_estudados.md` (novo)
- `docs/diario/execucoes/17-sites-repos--MD_EXECUCAO.md` (este, novo)
- `05_terceiros/repos_ref/<nome>/` (clones rasos novos)

## Do not touch

- `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` e qualquer arquivo existente da base (a sessão-mãe integra no índice).
- `C:\dev\K2CON\**` (só leitura dos 3 arquivos acima).
- Docs 01–16, tópicos, `04_recursos/starter_kit/`.

## Fora de escopo

- Instalar qualquer biblioteca num projeto real; configurar registries no K2CON (só recomendar).
- Atualizar README/índice da base (sessão-mãe).

## Tópicos

### T1 — Ler modelo, contexto K2CON e criar este MD
Estado: feito
Log:
- 2026-10-23 — Doc 16 e MD 16 lidos (formato); DESIGN_SYSTEM.md, `packages/ui/README.md`, `apps/parceiros/README.md` lidos. Restrições K2CON anotadas: sem JS em navegação/formulários, CSP sem `style`, foco sem transparência, `components.json` já com `@react-bits`, componentes próprios para tabela/paginação por links, filtros na URL, `loading.tsx` proibido.

### T2 — Diretório shadcn e `llms.txt` dos sites
Estado: feito
Log:
- 2026-10-23 — `registries.json` baixado no scratchpad: 493 registries (404 healthy, 45 degraded, 42 unavailable, 2 observing). Candidatos: `@animate-ui` 99,0 (790 itens), `@react-aria` 98,9 (159), `@motion-primitives` 98,7 (33), `@reui` 98,4 (82), `@coss` 96,5 (606), `@kibo-ui` 96,2 (41), `@shadcn-studio` 94,0, `@cult-ui` 89,7 (disponibilidade 30d 0,757), `@diceui` 88,8 degraded (dry-run falhou 2×), `@aceternity` 83,7 degraded, `@tailark` 74,1 degraded, `@shadcnblocks` 72,9 degraded (4675 itens). **Ausentes**: HeroUI, Tremor, 21st.dev, Untitled UI, Tailwind Plus, Park/Ark (há `@ark-cn` de terceiros), Base UI (é primitiva, não registry).
- 2026-10-23 — `llms.txt` (HTTP 200 text/plain): Aceternity 80 KB, Cult UI 30 KB, 21st.dev 12 KB, Untitled UI React 47 KB, Lovable 4,7 KB, shadcn/studio 57 KB, Base UI 12 KB, React Aria 40 KB, Ark UI 25 KB (markdown), HeroUI 82 KB, coss 8 KB, Animate UI 21,5 KB, ReUI 43 KB. **404**: Tailark, shadcnblocks, Tailwind Plus, Catalyst, Park UI, Tremor, Kibo UI, Motion Primitives, Radix. v0.app e bolt.new devolvem HTML (SPA), não `llms.txt`.

### T3 — 10 sites
Estado: feito
Log:
- 2026-10-23 — Escolhidos: Aceternity UI, Tailark, Cult UI, shadcnblocks, shadcn/studio, 21st.dev, Tailwind Plus (Catalyst), Untitled UI React, v0, Lovable + Bolt. Fontes: `llms.txt`/`llms-full.txt`, páginas `.md`, índices `r/registry.json`, WebFetch de preços (scratchpad `dl/`).
- 2026-10-23 — Amostra de itens de registry (script `scratchpad/scripts/amostra.mjs`): Aceternity 40 itens `registry:ui` grátis → 33 importam motion, 2 checam reduced-motion, 23 com `style={`; Tailark 40 → 0 reduced-motion (quase nada anima); Cult UI 30 → 1 reduced-motion, 8 motion; Motion Primitives 33/33 motion, 0 reduced-motion. **"degraded" de Aceternity/Tailark/shadcnblocks = itens pagos devolvem HTTP 401** (14/14 blocks Aceternity, 19/24 Tailark, 21/24 shadcnblocks na amostra) — nuance ao doc 16 §1.11.
- 2026-10-23 — Preços/licenças: Aceternity grátis + US$169 (1 ano)/199 vitalício/1590 time; Tailark 0/249/299/499 únicos; shadcnblocks 149/299/399 únicos; shadcn/studio 0/99/199/449/849 únicos (promo); 21st grátis (2 cópias/dia) ou US$6–8/mês; Tailwind Plus US$299 pessoal / 979 time, Catalyst avulso 149; Untitled UI React PRO a partir de US$349; ReUI 0/249/499 + OEM; v0 0/20/30/100 por mês (opt-out de treino só no Business+); Lovable: dados de Free/Pro usados para treino desde 2026-09-09 (opt-out por conta).

### T4 — 10 repositórios (clone raso + grep)
Estado: feito
Log:
- 2026-10-23 — Clones rasos em `05_terceiros/repos_ref/`: `base-ui` c1294ab (sparse), `react-spectrum` 338cf2e (sparse RAC + starter Tailwind), `ark-ui` c7af88a (sparse), `park-ui` 102769c, `heroui` 2f03bfb (sparse, branch v3), `tremor` ca4d588 (**último commit 2025-10-10**), `coss-ui` 3d8ca28 (ex-Origin UI), `kibo-ui` 3d63cdb (repo movido para `shadcnblocks/kibo`, último commit 2026-05-04), `animate-ui` c281636 (sparse), `motion-primitives` 120f64f, `reui` 067aa0d (sparse), `diceui` 061d7b6 (sparse), `untitledui-react` 1d410cb.
- 2026-10-23 — Licenças lidas: coss = **AGPL-3.0 no repo, MIT só em `apps/ui` e `apps/origin`** (LICENSING.md; registry vem de `apps/ui`); Animate UI = **MIT + Commons Clause**; HeroUI, Tremor, React Spectrum = Apache-2.0; demais MIT.
- 2026-10-23 — Medido por script (`scratchpad/scripts/medir.mjs`): reduced-motion, `'use client'`, `style={`, libs importadas por arquivo. Base UI: `CSPProvider` (`nonce`, `disableStyleElements`); 13 arquivos usam `visuallyHidden` (input escondido com `style`) — Checkbox, Radio, Switch, Select, Slider, NumberField, Progress, Meter, OTP, Combobox, Toast, FocusGuard. Dice UI `use-data-table` guarda página/ordem/filtros na URL com `nuqs`.
- 2026-10-23 — Fechado. shadcn (clone do doc 16): `input-group`, `button-group`, `item`, `kbd`, `empty`, `native-select` da base Base UI com 0 `style={`; só `input-group` tem `onClick` (foco por conveniência). coss: 56 ui + 529 "particles" (28 de input-group). Itens via curl: ReUI `data-grid` 11 548 linhas/12 arquivos/24 `style={`; ReUI `filters` 10 165 linhas; Dice UI `data-table` 4 864 linhas (nuqs + zod); Kibo `gantt` 1 470 linhas/19 `style={`. Tremor: BarList/ProgressBar/CategoryBar usam `style={{width}}`; React 18.3 + Recharts 2. HeroUI v3.2.6: React Aria + Tailwind 4, 53/94 CSS tratam reduced-motion. Animate UI v2 virou pacote de runtime `@animate-ui/react` (88/174 arquivos de primitivas citam reduced-motion). React Aria: MCP `npx @react-aria/mcp`, skill `npx skills add https://react-aria.adobe.com`. Dice UI estudado como comparação (11º clone), fora da contagem.
Estado: feito

### T5 — Escrever doc 17 (tabela, seções, erratas, fontes)
Estado: feito
Log:
- 2026-10-23 — `17_sites_e_repos_similares_estudados.md` criado (332 linhas): tabela de clones, §0 resumo (sites, repositórios, diretório), §1 dez sites, §2 dez repositórios + Dice UI como comparação, §3 padrões transversais, §4 erratas (nuance do "degraded" = 401 de paywall; confirmação do doc 15 §1.8 sobre Aceternity; link do doc 05 sob `@deleted_reactbits`; Kibo movido/parado; Origin UI MIT só em subpastas), §5 fontes, §6 aplicações. Contagens conferidas de novo após a escrita (Base UI 47 pastas, Dice UI 75 componentes, starter RAC 56).

### T6 — Aplicações para a K2CON
Estado: feito
Log:
- 2026-10-23 — §6 do doc 17: P1 `input-group`/`button-group`/`item`/`kbd` do `@shadcn` (0 `style`, sem JS obrigatório); P2 filtros no celular com `<details>` + chips-link; P3 contrato de URL das tabelas (nomes do Dice UI/nuqs); P4 dashboards em SVG/`<meter>` com padrões do Tremor, sem instalar Tremor; P5 `CSPProvider` + checagem de ` style="` no HTML; P6 registries `@coss` e `@reui` (JSON pronto) e lista do que não declarar; P7 estados vazios por motivo; P8–P10 regras (movimento, geradores, licenças).

## Sessões

### Sessão 2026-10-23
Tipo: E
Feito: T1–T6. Doc 17 criado; 13 clones rasos novos em `05_terceiros/repos_ref/` (base-ui, react-spectrum, ark-ui, park-ui, heroui, tremor, coss-ui, kibo-ui, animate-ui, motion-primitives, reui, diceui, untitledui-react).
Não feito: nada do aceite. Fora de escopo e pendente para a sessão-mãe: linha do doc 17 no `README.md`, no `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` (tabela de docs, erratas do §4, mapa §2, confiança §4) e no README de `docs/diario/execucoes/`; os 13 clones novos na lista de `repos_ref` do README.
Bloqueios para o humano: nenhum.
Teste rodado? sim, só medições: grep por script nos clones (`scratchpad/scripts/medir.mjs`), amostras de registry por HTTP (`scratchpad/scripts/amostra.mjs`), curl de itens/`llms.txt`. Nenhuma instalação; nada compilado; nada alterado em `C:\dev\K2CON`.
Próximo ato (um): sessão-mãe integra o doc 17 no índice; na K2CON, P1 (`shadcn@4.22.1 add input-group button-group item kbd -c packages/ui -p src/components --dry-run`).
